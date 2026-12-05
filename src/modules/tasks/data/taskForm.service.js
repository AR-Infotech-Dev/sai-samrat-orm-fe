import { makeRequest } from "@/api/httpClient";
import { tasksModuleSchema } from "./module.schema";

export const getTaskDetails = async (taskId) => {
  return await makeRequest(`${tasksModuleSchema.api.edit}/${taskId}`, {
    method: "GET",
  });
};

export const saveTask = async ({ mode, taskId, payload }) => {
  const saveUrl =
    mode === "create"
      ? tasksModuleSchema.api.create
      : `${tasksModuleSchema.api.edit}/${taskId}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const uploadTaskAttachments = async (taskId, files) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  return await makeRequest(`tasks/${taskId}/attachments`, {
    method: "POST",
    body: formData,
  });
};

export const removeTaskAttachment = async (attachmentId) => {
  return await makeRequest("tasks/delete", {
    method: "POST",
    body: {
      action: "deleteattachment",
      ids: [attachmentId],
    },
  });
};
