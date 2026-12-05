import { normalizeTimeValue } from "@utils/timePicker";
export function localProductionDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function productionDateForShift(shift, now = new Date()) {
  const start = normalizeTimeValue(shift?.start_time),
    end = normalizeTimeValue(shift?.end_time);
  const minutes = (value) =>
    Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  const date = new Date(now);
  if (
    start &&
    end &&
    minutes(start) > minutes(end) &&
    now.getHours() * 60 + now.getMinutes() < minutes(end)
  )
    date.setDate(date.getDate() - 1);
  return localProductionDate(date);
}
export const completeInspectionFilters = (filters) =>
  Boolean(
    filters.production_date &&
    filters.shift_id &&
    filters.department_id
  );
