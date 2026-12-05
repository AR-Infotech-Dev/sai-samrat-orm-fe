import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearCastingProductionsSelection,
  deleteCastingProductionItems,
  fetchCastingProductions,
  selectCastingProductionsDeleting,
  selectCastingProductionsLoading,
  selectCastingProductionsPage,
  selectCastingProductionsPagination,
  selectCastingProductionsRows,
  selectCastingProductionsSelectedRowIds,
  setCastingProductionsPage,
  setCastingProductionsSelection,
} from "../data/castingProductions.slice";

export const useCastingProductionsModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const castingProductionList = useAppSelector(selectCastingProductionsRows);
  const pagination = useAppSelector(selectCastingProductionsPagination);
  const page = useAppSelector(selectCastingProductionsPage);
  const loading = useAppSelector(selectCastingProductionsLoading);
  const deleting = useAppSelector(selectCastingProductionsDeleting);
  const selectedRowIds = useAppSelector(selectCastingProductionsSelectedRowIds);

  const getCastingProductionList = async () => {
    const action = await dispatch(
      fetchCastingProductions({ filterState, page }),
    );

    if (fetchCastingProductions.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching castingProductions");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setCastingProductionsPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setCastingProductionsSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearCastingProductionsSelection());
      return;
    }

    dispatch(
      setCastingProductionsSelection(
        castingProductionList.map((row) => row?.batch_id).filter(Boolean),
      ),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one castingProduction.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(deleteCastingProductionItems(selectedRowIds));

    if (deleteCastingProductionItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "CastingProductions deleted successfully.",
      );
      await getCastingProductionList();
      return;
    }

    toast.error(action.payload || "Error while deleting castingProductions");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.batch_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("CastingProduction id not found.");
      return;
    }

    if (!(await confirmAction("Delete this castingProduction?"))) return;

    const action = await dispatch(deleteCastingProductionItems([rowId]));

    if (deleteCastingProductionItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "CastingProduction deleted successfully.",
      );
      await getCastingProductionList();
      return;
    }

    toast.error(action.payload || "Error while deleting castingProduction");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getCastingProductionList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
