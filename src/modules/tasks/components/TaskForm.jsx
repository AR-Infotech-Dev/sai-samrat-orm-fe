import { useState } from "react";
import { History, MessageSquareText, X, } from "lucide-react";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import ActionButton from "@components/ui/ActionButton";
import Spinner from "@components/ui/Spinner";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import { tasksModuleSchema } from "../data/module.schema";
import { useTaskForm } from "../hooks/useTaskForm";
import TaskAttachments from "./TaskAttachments";
import Comments from "./Comments";
import TaskHistory from "./TaskHistory";

const TAB_ITEMS = [
  ["comments", "Comments", MessageSquareText],
  ["history", "Task History", History],
];

function InitialCommentDraft({ value = "", onChange }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <textarea
        name="initial_comment"
        value={value}
        onChange={onChange}
        rows={7}
        maxLength={5000}
        placeholder="Write the first comment for this task..."
        className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
      />
      <div className="mt-1 text-right text-[11px] text-slate-400">{String(value).length}/5000</div>
    </div>
  );
}

function TaskForm({ isOpen, onClose, selectedTask, onAfterSave, menu_id }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const {
    loading,
    fetchingTask,
    formData,
    oldformData,
    errors,
    tab,
    setTab,
    mode,
    taskId,
    handleClose,
    handleChange,
    handleObjectSelect,
    handleSave,
    attachments,
    setAttachments,
    fetchTaskDetails
  } = useTaskForm({ isOpen, onClose, selectedTask, onAfterSave });

  const visibleTabs =
    mode === "edit"
      ? TAB_ITEMS.filter(([key]) => {
        if (key === "visits") {
          return formData.visit_required === "y";
        }
        return true;
      })
      : TAB_ITEMS.filter(([key]) => key === "comments");

  return (
    <>
      <FlyoutPanel
        isOpen={isOpen}
        loading={fetchingTask}
        onClose={handleClose}
        title={selectedTask ? "Edit Task" : "Create Task"}
        subtitle={
          <div className="flex gap-1.5">
            {formData.task_no && <span className="block w-full text-end text-[14px] text-slate-500"><span className="bg-gray-50 p-1">#{formData.task_no}</span></span>}
          </div>
        }
        closeButton={
          <button className="flyout-close" onClick={handleClose} aria-label="Close panel">
            <X size={18} />
          </button>
        }
        footer={
          <div className="flex w-full items-center justify-end gap-3">
            <ActionButton
              disabled={loading || fetchingTask}
              variant="flyoutSecondary"
              onClick={handleClose}
            >
              Cancel
            </ActionButton>
            <ActionButton
              className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
              disabled={loading || fetchingTask}
              variant="flyoutSecondary"
              onClick={() => handleSave(selectedFiles, setSelectedFiles)}
            >
              {loading || fetchingTask ? <Spinner /> : null} Save
            </ActionButton>
          </div>
        }
      >
        <div className="flyout-form-shell task-form-shell">
          <div className="ws-main-container">
            <div className="task-drawer-layout grid grid-cols-12 overflow-hidden rounded-xl bg-white">
              <div className="task-scroll-pane col-span-12 min-w-0 overflow-y-auto border-r border-slate-200 px-4 py-2 lg:col-span-6 xl:col-span-7">
                <DynamicModuleForm
                  sections={tasksModuleSchema.form.sections}
                  values={formData}
                  onChange={handleChange}
                  onObjectSelect={handleObjectSelect}
                  errors={errors}
                  mode={mode}
                  oldValues={oldformData}
                  menuId={menu_id}
                />

                <div className="-mt-2">
                  <TaskAttachments
                    selectedFiles={selectedFiles}
                    setSelectedFiles={setSelectedFiles}
                    attachments={attachments}
                    setAttachments={setAttachments}
                  />
                </div>
              </div>
              <div className="col-span-12 flex min-h-60 min-w-0 flex-col overflow-hidden bg-slate-50 lg:col-span-6 xl:col-span-5">
                <div className="border-b border-slate-200 bg-white px-4 py-2">
                  <div className="flex items-center gap-4 overflow-visible">
                    {visibleTabs.map(([key, label, Icon]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setTab(key)}
                        className={`task-tab-icon-button ${tab === key ? "active" : ""}`}
                        aria-label={label}
                        data-tooltip={label}
                      >
                        <Icon size={17} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className={`min-h-0 flex-1 min-w-0 ${tab === "client" ? "overflow-hidden" : "task-scroll-pane overflow-y-auto p-2"}`}>
                  {tab === "comments" && mode === "create" && (
                    <InitialCommentDraft value={formData.initial_comment || ""} onChange={handleChange} />
                  )}
                  {tab === "comments" && mode === "edit" && <Comments module="tasks" module_id={taskId} />}
                  {tab === "history" && mode === "edit" && <TaskHistory task_id={taskId} />}
                  {tab === "visits" && mode === "edit" && formData.visit_required === "y" && <Visits task={formData} task_id={taskId} />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </FlyoutPanel >
    </>
  );
}

export default TaskForm;
