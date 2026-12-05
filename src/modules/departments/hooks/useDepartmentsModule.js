import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearDepartmentsSelection,
  deleteDepartmentItems,
  fetchDepartments,
  selectDepartmentsDeleting,
  selectDepartmentsLoading,
  selectDepartmentsPage,
  selectDepartmentsPagination,
  selectDepartmentsRows,
  selectDepartmentsSelectedRowIds,
  setDepartmentsPage,
  setDepartmentsSelection,
} from "../data/departments.slice";

export const useDepartmentsModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const departmentList = useAppSelector(selectDepartmentsRows);
  const pagination = useAppSelector(selectDepartmentsPagination);
  const page = useAppSelector(selectDepartmentsPage);
  const loading = useAppSelector(selectDepartmentsLoading);
  const deleting = useAppSelector(selectDepartmentsDeleting);
  const selectedRowIds = useAppSelector(selectDepartmentsSelectedRowIds);

  const getDepartmentList = async () => {
    const action = await dispatch(fetchDepartments({ filterState, page }));

    if (fetchDepartments.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching departments");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setDepartmentsPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setDepartmentsSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearDepartmentsSelection());
      return;
    }

    dispatch(
      setDepartmentsSelection(
        departmentList.map((row) => row?.department_id).filter(Boolean),
      ),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one department.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(deleteDepartmentItems(selectedRowIds));

    if (deleteDepartmentItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Departments deleted successfully.",
      );
      await getDepartmentList();
      return;
    }

    toast.error(action.payload || "Error while deleting departments");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.department_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("Department id not found.");
      return;
    }

    if (!(await confirmAction("Delete this department?"))) return;

    const action = await dispatch(deleteDepartmentItems([rowId]));

    if (deleteDepartmentItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Department deleted successfully.",
      );
      await getDepartmentList();
      return;
    }

    toast.error(action.payload || "Error while deleting department");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getDepartmentList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
