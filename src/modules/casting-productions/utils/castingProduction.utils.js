import {
  castingProductionModuleSchema,
  castingProductionFields,
} from "../data/module.schema";
export const getCastingProductionIdentifier = (record) =>
  record?.[castingProductionModuleSchema.primaryKey];
export const normalizeCastingProductionRow = (record) => ({
  ...record,
  ...Object.fromEntries(
    castingProductionFields
      .filter((field) => field.type === "json")
      .map((field) => [
        field.name,
        typeof record[field.name] === "object" && record[field.name] !== null
          ? JSON.stringify(record[field.name])
          : record[field.name],
      ]),
  ),
  __moduleRowId: getCastingProductionIdentifier(record),
});
export function normalizeCastingProductionData(record = {}) {
  const data = Object.fromEntries(
    castingProductionFields
      .filter((field) => field.writable)
      .map((field) => {
        let value =
          record[field.name] ??
          castingProductionModuleSchema.form.initialValues[field.name] ??
          "";
        if (field.type === "json" && typeof value !== "string")
          value = JSON.stringify(value, null, 2);
        if (field.inputType === "datetime-local")
          value = String(value).replace(" ", "T").slice(0, 19);
        return [field.name, value];
      }),
  );
  return {
    ...data,
    department: record.department ?? castingProductionModuleSchema.form.initialValues.department ?? "",
  };
}

export function getCastingTypeByMenu(pathname = "") {
  const path = String(pathname).replace(/\/+$/, "").toLowerCase();
  return (
    {
      "/grid-casting": "grid",
      "/grid_casting": "grid",
      "/spine-casting": "spine",
      "/spine_casting": "spine",
    }[path] ?? ""
  );
}
