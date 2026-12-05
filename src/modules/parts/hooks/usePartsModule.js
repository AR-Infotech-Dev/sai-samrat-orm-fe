import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearPartsSelection,
  deleteManufacturingPartsItems,
  fetchParts,
  selectPartsDeleting,
  selectPartsLoading,
  selectPartsPage,
  selectPartsPagination,
  selectPartsRows,
  selectPartsSelectedRowIds,
  setPartsPage,
  setPartsSelection,
} from "../data/parts.slice";

export const usePartsModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const manufacturingPartsList = useAppSelector(selectPartsRows);
  const pagination = useAppSelector(selectPartsPagination);
  const page = useAppSelector(selectPartsPage);
  const loading = useAppSelector(selectPartsLoading);
  const deleting = useAppSelector(selectPartsDeleting);
  const selectedRowIds = useAppSelector(selectPartsSelectedRowIds);

  const getManufacturingPartsList = async () => {
    const action = await dispatch(fetchParts({ filterState, page }));

    if (fetchParts.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching parts");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setPartsPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setPartsSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearPartsSelection());
      return;
    }

    dispatch(
      setPartsSelection(
        manufacturingPartsList.map((row) => row?.part_id).filter(Boolean),
      ),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one manufacturingParts.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(
      deleteManufacturingPartsItems(selectedRowIds),
    );

    if (deleteManufacturingPartsItems.fulfilled.match(action)) {
      toast.success(action.payload?.message || "Parts deleted successfully.");
      await getManufacturingPartsList();
      return;
    }

    toast.error(action.payload || "Error while deleting parts");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.part_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("ManufacturingParts id not found.");
      return;
    }

    if (!(await confirmAction("Delete this manufacturingParts?"))) return;

    const action = await dispatch(deleteManufacturingPartsItems([rowId]));

    if (deleteManufacturingPartsItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "ManufacturingParts deleted successfully.",
      );
      await getManufacturingPartsList();
      return;
    }

    toast.error(action.payload || "Error while deleting manufacturingParts");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getManufacturingPartsList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
