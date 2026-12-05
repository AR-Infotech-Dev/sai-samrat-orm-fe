import {
  departmentModuleSchema,
  departmentFields,
} from "../data/module.schema";
export const getDepartmentIdentifier = (record) =>
  record?.[departmentModuleSchema.primaryKey];
export const normalizeDepartmentRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    departmentFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getDepartmentIdentifier(record),
});
export function normalizeDepartmentData(record = {}) {
  return Object.fromEntries(
    departmentFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          departmentModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
}
