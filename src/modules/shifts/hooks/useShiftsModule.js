import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearShiftsSelection,
  deleteShiftItems,
  fetchShifts,
  selectShiftsDeleting,
  selectShiftsLoading,
  selectShiftsPage,
  selectShiftsPagination,
  selectShiftsRows,
  selectShiftsSelectedRowIds,
  setShiftsPage,
  setShiftsSelection,
} from "../data/shifts.slice";

export const useShiftsModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const shiftList = useAppSelector(selectShiftsRows);
  const pagination = useAppSelector(selectShiftsPagination);
  const page = useAppSelector(selectShiftsPage);
  const loading = useAppSelector(selectShiftsLoading);
  const deleting = useAppSelector(selectShiftsDeleting);
  const selectedRowIds = useAppSelector(selectShiftsSelectedRowIds);

  const getShiftList = async () => {
    const action = await dispatch(fetchShifts({ filterState, page }));

    if (fetchShifts.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching shifts");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setShiftsPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setShiftsSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearShiftsSelection());
      return;
    }

    dispatch(
      setShiftsSelection(shiftList.map((row) => row?.shift_id).filter(Boolean)),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one shift.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(deleteShiftItems(selectedRowIds));

    if (deleteShiftItems.fulfilled.match(action)) {
      toast.success(action.payload?.message || "Shifts deleted successfully.");
      await getShiftList();
      return;
    }

    toast.error(action.payload || "Error while deleting shifts");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.shift_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("Shift id not found.");
      return;
    }

    if (!(await confirmAction("Delete this shift?"))) return;

    const action = await dispatch(deleteShiftItems([rowId]));

    if (deleteShiftItems.fulfilled.match(action)) {
      toast.success(action.payload?.message || "Shift deleted successfully.");
      await getShiftList();
      return;
    }

    toast.error(action.payload || "Error while deleting shift");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getShiftList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
