import { shiftModuleSchema, shiftFields } from "../data/module.schema";
export const getShiftIdentifier = (record) =>
  record?.[shiftModuleSchema.primaryKey];
export const normalizeShiftRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    shiftFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getShiftIdentifier(record),
});
export function normalizeShiftData(record = {}) {
  return Object.fromEntries(
    shiftFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          shiftModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
}
