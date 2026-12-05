import {
  parametersModuleSchema,
  parametersFields,
} from "../data/module.schema";
export const getParametersIdentifier = (record) =>
  record?.[parametersModuleSchema.primaryKey];
export const normalizeParametersRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    parametersFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getParametersIdentifier(record),
});
export function normalizeParametersData(record = {}) {
  return Object.fromEntries(
    parametersFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          parametersModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
}
