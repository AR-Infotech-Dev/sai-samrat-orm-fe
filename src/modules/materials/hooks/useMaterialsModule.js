import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  clearMaterialsSelection,
  deleteMaterialItems,
  fetchMaterials,
  selectMaterialsDeleting,
  selectMaterialsLoading,
  selectMaterialsPage,
  selectMaterialsPagination,
  selectMaterialsRows,
  selectMaterialsSelectedRowIds,
  setMaterialsPage,
  setMaterialsSelection,
} from "../data/materials.slice";

export const useMaterialsModule = ({ filterState }) => {
  const dispatch = useAppDispatch();

  const materialList = useAppSelector(selectMaterialsRows);
  const pagination = useAppSelector(selectMaterialsPagination);
  const page = useAppSelector(selectMaterialsPage);
  const loading = useAppSelector(selectMaterialsLoading);
  const deleting = useAppSelector(selectMaterialsDeleting);
  const selectedRowIds = useAppSelector(selectMaterialsSelectedRowIds);

  const getMaterialList = async () => {
    const action = await dispatch(fetchMaterials({ filterState, page }));

    if (fetchMaterials.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching materials");
    }
  };

  const handlePageChange = (nextPage) => {
    dispatch(setMaterialsPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds)
      ? selectedRowIds
      : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);
    dispatch(setMaterialsSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearMaterialsSelection());
      return;
    }

    dispatch(
      setMaterialsSelection(
        materialList.map((row) => row?.material_id).filter(Boolean),
      ),
    );
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one material.");
      return;
    }

    if (!(await confirmAction("Delete selected records?"))) return;
    const action = await dispatch(deleteMaterialItems(selectedRowIds));

    if (deleteMaterialItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Materials deleted successfully.",
      );
      await getMaterialList();
      return;
    }

    toast.error(action.payload || "Error while deleting materials");
  };

  const handleDeleteRow = async (row) => {
    const rowId = row?.material_id ?? row?._id ?? row?.id;
    if (!rowId) {
      toast.error("Material id not found.");
      return;
    }

    if (!(await confirmAction("Delete this material?"))) return;

    const action = await dispatch(deleteMaterialItems([rowId]));

    if (deleteMaterialItems.fulfilled.match(action)) {
      toast.success(
        action.payload?.message || "Material deleted successfully.",
      );
      await getMaterialList();
      return;
    }

    toast.error(action.payload || "Error while deleting material");
  };

  return {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getMaterialList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  };
};
import { confirmAction } from "@utils/confirmAction";
