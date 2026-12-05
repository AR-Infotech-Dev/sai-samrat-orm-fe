import { materialModuleSchema, materialFields } from "../data/module.schema";
export const getMaterialIdentifier = (record) =>
  record?.[materialModuleSchema.primaryKey];
export const normalizeMaterialRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    materialFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getMaterialIdentifier(record),
});
export function normalizeMaterialData(record = {}) {
  return Object.fromEntries(
    materialFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          materialModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
}
