import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";
import { getViewMode, saveViewMode } from "@auth/utils/authStorage";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { tasksModuleSchema } from "../data/module.schema";
import { getTaskKanbanColumnPage } from "../data/tasks.service";
import {
  clearTasksSelection,
  deleteTaskItems,
  fetchTasks,
  resetTasksTableState,
  selectTasksDeleting,
  selectTasksLoading,
  selectTasksPage,
  selectTasksPagination,
  selectTasksRows,
  selectTasksSelectedRowIds,
  selectTasksViewAll,
  setTasksPage,
  setTasksSelection,
  setTasksDefualtFilters,
  selectTasksDefaultFilters,
} from "../data/tasks.slice";
import {
  getTaskIdentifier,
  getTaskQuickFilters,
  mergeTaskFilters,
  normalizeTaskVisibility,
} from "../utils/tasks.utils";
import { TASK_QUICK_FILTERS } from "../utils/tasks.utils";


export const useTasksModule = ({ resolvedMenuID, filterState }) => {
  const location = useLocation();
  const dispatch = useAppDispatch();

  const taskList = useAppSelector(selectTasksRows);
  const pagination = useAppSelector(selectTasksPagination);
  const page = useAppSelector(selectTasksPage);
  const viewAll = useAppSelector(selectTasksViewAll);
  const loading = useAppSelector(selectTasksLoading);
  const deleting = useAppSelector(selectTasksDeleting);
  const selectedRowIds = useAppSelector(selectTasksSelectedRowIds);
  const defaultFiltersArr = tasksModuleSchema.defaultFilters;

  const [selectedTask, setSelectedTask] = useState(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);
  const [viewMode, setViewMode] = useState(getViewMode(resolvedMenuID) || "table");
  const [quickFilter, setQuickFilter] = useState("");
  const [quickFilterList, setQuickFilterList] = useState(TASK_QUICK_FILTERS);
  const [kanbanReloadVersion, setKanbanReloadVersion] = useState(0);
  const isKanbanView = viewMode === "kanban";

  const activeQuickFilters = useMemo(() => getTaskQuickFilters(quickFilter), [quickFilter]);
  const combinedFilters = useMemo(
    () => mergeTaskFilters({ filterState, quickFilter }),
    [filterState.filters, activeQuickFilters]
  );

  useEffect(() => {
    const task = location.state?.openTask;
    if (task?.task_id) {
      setSelectedTask(task);
      setIsFlyoutOpen(true);
    }
  }, [location.state]);

  useEffect(() => {
    saveViewMode(resolvedMenuID, viewMode);
    if (viewMode === 'kanban') {
      dispatch(
        setTasksDefualtFilters(
          defaultFiltersArr.filter(
            item => !["task_status"].includes(item.field)
          )
        )
      );
      const removeValues = ["closed", "pending", "open", "in_progress"];
      setQuickFilterList((prev) =>
        prev.filter((item) => !removeValues.includes(item.value))
      );
    } else {
      dispatch(setTasksDefualtFilters(defaultFiltersArr));
      setQuickFilterList(TASK_QUICK_FILTERS);
    }
  }, [resolvedMenuID, viewMode]);

  const getTaskList = async () => {
    const action = await dispatch(fetchTasks({
      filterState,
      filters: combinedFilters,
      page,
      viewAll,
    }));

    if (fetchTasks.rejected.match(action)) {
      toast.error(action.payload || "Error while fetching tasks");
    }
  };

  const getKanbanColumnPage = useCallback(
    async ({ columnId, page: columnPage }) => {
      const kanbanFilters = (filterState.filters || []).filter(
        (filter) => filter?.field !== tasksModuleSchema.kanban.statusField
      );
      const quickKanbanFilters = activeQuickFilters.filter(
        (filter) => filter?.field !== tasksModuleSchema.kanban.statusField
      );

      const res = await getTaskKanbanColumnPage({
        columnId,
        columnPage,
        filterState,
        filters: [...kanbanFilters, ...quickKanbanFilters],
        viewAll,
      });

      if (!res.success) {
        throw new Error(res?.message || "Error while fetching kanban tasks");
      }

      return {
        rows: (res.data || []).map(normalizeTaskVisibility),
        pagination: res.pagination || {},
      };
    },
    [
      filterState.searchText,
      filterState.order,
      filterState.order_by,
      JSON.stringify(filterState.filters),
      JSON.stringify(activeQuickFilters),
      viewAll,
    ]
  );

  const handlePageChange = (nextPage) => {
    dispatch(setTasksPage(nextPage));
  };

  const handleToggleRow = (rowId, checked) => {
    const currentSelectedRowIds = Array.isArray(selectedRowIds) ? selectedRowIds : [];
    const nextSelectedRowIds = checked
      ? [...new Set([...currentSelectedRowIds, rowId])]
      : currentSelectedRowIds.filter((item) => item !== rowId);

    dispatch(setTasksSelection(nextSelectedRowIds));
  };

  const handleToggleAllRows = (checked) => {
    if (!checked) {
      dispatch(clearTasksSelection());
      return;
    }

    dispatch(setTasksSelection(taskList.map(getTaskIdentifier).filter(Boolean)));
  };

  const refreshCurrentView = () => {
    if (isKanbanView) {
      setKanbanReloadVersion((current) => current + 1);
      return;
    }

    getTaskList();
  };

  const handleDeleteSelected = async () => {
    if (!selectedRowIds.length) {
      toast.error("Please select at least one task.");
      return;
    }

    const action = await dispatch(deleteTaskItems(selectedRowIds));

    if (deleteTaskItems.fulfilled.match(action)) {
      toast.success(action.payload?.message || "Tasks deleted successfully.");
      refreshCurrentView();
      return;
    }

    toast.error(action.payload || "Error while deleting tasks");
  };

  const handleDeleteRow = async (row) => {
    const rowId = getTaskIdentifier(row);
    if (!rowId) {
      toast.error("Task id not found.");
      return;
    }

    const action = await dispatch(deleteTaskItems([rowId]));

    if (deleteTaskItems.fulfilled.match(action)) {
      toast.success(action.payload?.message || "Task deleted successfully.");
      refreshCurrentView();
      return;
    }

    toast.error(action.payload || "Error while deleting task");
  };

  const openCreateFlyout = () => {
    setSelectedTask(null);
    setIsFlyoutOpen(true);
  };

  const openEditFlyout = (task) => {    
    setSelectedTask(task);
    setIsFlyoutOpen(true);
  };

  const closeFlyout = () => {
    setIsFlyoutOpen(false);
    setSelectedTask(null);
  };

  const handleAfterTaskSave = () => {
    refreshCurrentView();
  };

  useEffect(() => {
    if (isKanbanView) {
      dispatch(resetTasksTableState());
      return;
    }

    getTaskList();
  }, [isKanbanView, page, filterState.searchText, filterState.order, filterState.order_by, JSON.stringify(combinedFilters), viewAll,]);

  useEffect(() => {
    if (page !== 1) {
      handlePageChange(1);
    }
  }, [
    isKanbanView,
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    quickFilter,
    JSON.stringify(filterState.filters),
  ]);

  return {
    taskList,
    selectedTask,
    isFlyoutOpen,
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    viewMode,
    setViewMode,
    viewAll,
    quickFilter,
    quickFilterList,
    setQuickFilter,
    kanbanReloadVersion,
    isKanbanView,
    handlePageChange,
    refreshCurrentView,
    getKanbanColumnPage,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
    openCreateFlyout,
    openEditFlyout,
    closeFlyout,
    handleAfterTaskSave,
    bumpKanbanReload: () => setKanbanReloadVersion((current) => current + 1),
  };
};
