import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearMachinesSelection,
  deleteMachinesItems,
  fetchMachines,
  selectMachinesDeleting,
  selectMachinesLoading,
  selectMachinesPage,
  selectMachinesPagination,
  selectMachinesRows,
  selectMachinesSelectedRowIds,
  setMachinesPage,
  setMachinesSelection,
} from "../data/machines.slice";

export const useMachinesModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const machinesList = useAppSelector(selectMachinesRows);
  const pagination = useAppSelector(selectMachinesPagination);
  const page = useAppSelector(selectMachinesPage);
  const loading = useAppSelector(selectMachinesLoading);
  const deleting = useAppSelector(selectMachinesDeleting);
  const selectedRowIds = useAppSelector(selectMachinesSelectedRowIds);

  const getMachinesList = async () => {
    const action = await dispatch(fetchMachines({ filterState, page }));

    if (fetchMachines.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching machines");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setMachinesPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setMachinesSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearMachinesSelection());
      return;
    }

    dispatch(
      setMachinesSelection(
        machinesList.map((row) => row?.machine_id).filter(Boolean),
      ),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one machines.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(deleteMachinesItems(selectedRowIds));

    if (deleteMachinesItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Machines deleted successfully.",
      );
      await getMachinesList();
      return;
    }

    toast.error(action.payload || "Error while deleting machines");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.machine_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("Machines id not found.");
      return;
    }

    if (!(await confirmAction("Delete this machines?"))) return;

    const action = await dispatch(deleteMachinesItems([rowId]));

    if (deleteMachinesItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Machines deleted successfully.",
      );
      await getMachinesList();
      return;
    }

    toast.error(action.payload || "Error while deleting machines");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getMachinesList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
