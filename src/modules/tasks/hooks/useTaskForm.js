import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { tasksModuleSchema } from "../data/module.schema";
import {
  getTaskDetails,
  saveTask,
  uploadTaskAttachments,
} from "../data/taskForm.service";
import {
  buildTaskSavePayload,
  getTaskIdentifier,
  normalizeTaskData,
} from "../utils/taskForm.utils";

export const useTaskForm = ({ isOpen, onClose, selectedTask, onAfterSave }) => {
  const [loading, setLoading] = useState(false);
  const [fetchingTask, setFetchingTask] = useState(false);
  const [formData, setFormData] = useState(tasksModuleSchema.form.initialValues);
  const [oldformData, setOldFormData] = useState(tasksModuleSchema.form.initialValues);
  const [errors, setErrors] = useState({});
  const [tab, setTab] = useState("comments");
  const [attachments, setAttachments] = useState([]);

  const mode = selectedTask ? "edit" : "create";
  const taskId = getTaskIdentifier(selectedTask);

  const resetFormState = () => {
    setFormData(tasksModuleSchema.form.initialValues);
    setOldFormData(tasksModuleSchema.form.initialValues);
    setErrors({});
    setTab("comments");
    setAttachments([]);
  };

  const fetchTaskDetails = async () => {
    if (!isOpen || !taskId) return;

    try {
      setFetchingTask(true);
      const res = await getTaskDetails(taskId);
      const taskData = res?.data || selectedTask;
      const normalizedTask = normalizeTaskData(taskData);
  
      setFormData(normalizedTask);
      setOldFormData(normalizedTask);
      setAttachments(taskData?.attachments || []);
    } catch (error) {
      toast.error("Unable to fetch task details");
      const normalizedSelectedTask = normalizeTaskData(selectedTask);
      setFormData(normalizedSelectedTask);
      setOldFormData(normalizedSelectedTask);
    } finally {
      setFetchingTask(false);
    }
  };

  useEffect(() => {
    if (mode !== "edit" && tab !== "comments") {
      setTab("comments");
    }
  }, [mode, tab]);

  useEffect(() => {
    if (selectedTask && isOpen) {
      setFormData(normalizeTaskData(selectedTask));
      setOldFormData(normalizeTaskData(selectedTask));
      setErrors({});
      fetchTaskDetails();
      return;
    }

    resetFormState();
  }, [selectedTask, isOpen, taskId]);

  const handleClose = () => {
    setFormData(tasksModuleSchema.form.initialValues);
    setErrors({});
    setTab("comments");
    onClose();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleObjectSelect = () => { };
    const handleSave = async (selectedFiles = [], setSelectedFiles) => {
    const payload = buildTaskSavePayload(formData);
    const result = tasksModuleSchema.validationSchema.safeParse(payload);

    if (!result.success) {
      const nextErrors = {};
      result.error.issues.forEach((issue) => {
        nextErrors[issue.path.join(".") || issue.path[0]] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    try {
      setErrors({});
      setLoading(true);

      const res = await saveTask({ mode, taskId, payload });
      if (res.success) {
        const savedTaskId = mode === "create" ? res.insertId : taskId;

        if (selectedFiles.length > 0 && savedTaskId) {
          const uploadRes = await uploadTaskAttachments(savedTaskId, selectedFiles);

          if (!uploadRes.success) {
            toast.error(uploadRes?.message || "Task saved, but attachments upload failed");
            return;
          }
          setSelectedFiles?.([]);
        }

        toast.success(res?.message || `Task ${mode === "create" ? "created" : "updated"} successfully`);
        setFormData(tasksModuleSchema.form.initialValues);
        onClose();
        onAfterSave?.();
        return;
      }
      toast.error(res?.msg || res?.message || "Something went wrong");
    } catch (error) {
      toast.error(error.message || "Server error");
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    fetchingTask,
    formData,
    oldformData,
    attachments,
    setAttachments,
    errors,
    tab,
    setTab,
    mode,
    taskId,
    handleClose,
    handleChange,
    handleObjectSelect,
    handleSave,
    fetchTaskDetails
  };
};
