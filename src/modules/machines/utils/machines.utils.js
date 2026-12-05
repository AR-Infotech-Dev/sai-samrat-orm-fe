import { machinesModuleSchema, machinesFields } from "../data/module.schema";
export const getMachinesIdentifier = (record) =>
  record?.[machinesModuleSchema.primaryKey];
export const normalizeMachinesRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    machinesFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getMachinesIdentifier(record),
});
export function normalizeMachinesData(record = {}) {
  return Object.fromEntries(
    machinesFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          machinesModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
}
