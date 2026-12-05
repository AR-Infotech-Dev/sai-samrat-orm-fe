import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearVendorsSelection,
  deleteVendorItems,
  fetchVendors,
  selectVendorsDeleting,
  selectVendorsLoading,
  selectVendorsPage,
  selectVendorsPagination,
  selectVendorsRows,
  selectVendorsSelectedRowIds,
  setVendorsPage,
  setVendorsSelection,
} from "../data/vendors.slice";

export const useVendorsModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const vendorList = useAppSelector(selectVendorsRows);
  const pagination = useAppSelector(selectVendorsPagination);
  const page = useAppSelector(selectVendorsPage);
  const loading = useAppSelector(selectVendorsLoading);
  const deleting = useAppSelector(selectVendorsDeleting);
  const selectedRowIds = useAppSelector(selectVendorsSelectedRowIds);

  const getVendorList = async () => {
    const action = await dispatch(fetchVendors({ filterState, page }));

    if (fetchVendors.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching vendors");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setVendorsPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setVendorsSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearVendorsSelection());
      return;
    }

    dispatch(
      setVendorsSelection(
        vendorList.map((row) => row?.vendor_id).filter(Boolean),
      ),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one vendor.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(deleteVendorItems(selectedRowIds));

    if (deleteVendorItems.fulfilled.match(action)) {
      toast.success(action.payload?.message || "Vendors deleted successfully.");
      await getVendorList();
      return;
    }

    toast.error(action.payload || "Error while deleting vendors");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.vendor_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("Vendor id not found.");
      return;
    }

    if (!(await confirmAction("Delete this vendor?"))) return;

    const action = await dispatch(deleteVendorItems([rowId]));

    if (deleteVendorItems.fulfilled.match(action)) {
      toast.success(action.payload?.message || "Vendor deleted successfully.");
      await getVendorList();
      return;
    }

    toast.error(action.payload || "Error while deleting vendor");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getVendorList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
