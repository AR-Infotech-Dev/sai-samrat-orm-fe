import { tasksModuleSchema } from "../data/module.schema";

export const getTaskIdentifier = (task = {}) => task?.task_id;

export const safeParseJson = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const normalizeTaskData = (task = {}) => ({
  ...tasksModuleSchema.form.initialValues,
  ...task,
  title: task?.title ?? "",
  description: task?.description || null,
  start_date: task?.start_date
    ? new Date(task.start_date).toISOString().split("T")[0]
    : null,
  due_date: task?.due_date
    ? new Date(task.due_date).toISOString().split("T")[0]
    : null,
  task_status: task?.task_status || null,
  task_priority: task?.task_priority || null,
  assignee: task?.assignee || null,
  status: task?.status || "active",
});

export const buildTaskSavePayload = (formData = {}) => {
  const {
    customer_products,
    customer_contacts,
    contact_persons,
    client_id,
    customer_id,
    customer_name,
    client_name,
    contact_person,
    contact_no,
    mobile_no,
    product_id,
    product_name,
    product_serial_number,
    product_add_ons,
    save_contact,
    contact_details,
    instructions,
    ...taskPayload
  } = formData;

  return {
    ...taskPayload,
    title: formData.title || "",
  };
};
