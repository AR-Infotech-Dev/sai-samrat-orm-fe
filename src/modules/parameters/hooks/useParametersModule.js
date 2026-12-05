import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearParametersSelection,
  deleteParametersItems,
  fetchParameters,
  selectParametersDeleting,
  selectParametersLoading,
  selectParametersPage,
  selectParametersPagination,
  selectParametersRows,
  selectParametersSelectedRowIds,
  setParametersPage,
  setParametersSelection,
} from "../data/parameters.slice";

export const useParametersModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const parametersList = useAppSelector(selectParametersRows);
  const pagination = useAppSelector(selectParametersPagination);
  const page = useAppSelector(selectParametersPage);
  const loading = useAppSelector(selectParametersLoading);
  const deleting = useAppSelector(selectParametersDeleting);
  const selectedRowIds = useAppSelector(selectParametersSelectedRowIds);

  const getParametersList = async () => {
    const action = await dispatch(fetchParameters({ filterState, page }));

    if (fetchParameters.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching parameters");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setParametersPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setParametersSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearParametersSelection());
      return;
    }

    dispatch(
      setParametersSelection(
        parametersList.map((row) => row?.parameter_id).filter(Boolean),
      ),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one parameters.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(deleteParametersItems(selectedRowIds));

    if (deleteParametersItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Parameters deleted successfully.",
      );
      await getParametersList();
      return;
    }

    toast.error(action.payload || "Error while deleting parameters");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.parameter_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("Parameters id not found.");
      return;
    }

    if (!(await confirmAction("Delete this parameters?"))) return;

    const action = await dispatch(deleteParametersItems([rowId]));

    if (deleteParametersItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Parameters deleted successfully.",
      );
      await getParametersList();
      return;
    }

    toast.error(action.payload || "Error while deleting parameters");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getParametersList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
