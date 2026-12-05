import { parsePartParameters } from "./partParameters";
import {
  manufacturingPartsModuleSchema,
  manufacturingPartsFields,
} from "../data/module.schema";
export const getManufacturingPartsIdentifier = (record) =>
  record?.[manufacturingPartsModuleSchema.primaryKey];
export const normalizeManufacturingPartsRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    manufacturingPartsFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getManufacturingPartsIdentifier(record),
});
export function normalizeManufacturingPartsData(record = {}) {
  return Object.fromEntries(
    manufacturingPartsFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          manufacturingPartsModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.name === "process_parameters")
          return [field.name, parsePartParameters(value)];
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
}
