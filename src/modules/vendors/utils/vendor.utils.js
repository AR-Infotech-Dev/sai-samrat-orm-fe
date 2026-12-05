import { vendorModuleSchema, vendorFields } from "../data/module.schema";
export const getVendorIdentifier = (record) =>
  record?.[vendorModuleSchema.primaryKey];
export const normalizeVendorRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    vendorFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getVendorIdentifier(record),
});
export function normalizeVendorData(record = {}) {
  return Object.fromEntries(
    vendorFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          vendorModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
}
