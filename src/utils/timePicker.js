// Convert form values to SQL TIME-of-day without using dates or time zones.
export function normalizeTimeValue(value) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  const twelveHour = text.match(
    /^(0?[1-9]|1[0-2])[:.]([0-5]\d)(?::([0-5]\d))?\s*(AM|PM)$/i,
  );
  if (twelveHour) {
    const hour =
      (Number(twelveHour[1]) % 12) +
      (twelveHour[4].toUpperCase() === "PM" ? 12 : 0);
    return `${String(hour).padStart(2, "0")}:${twelveHour[2]}:${twelveHour[3] || "00"}`;
  }
  const match = text.match(/^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/);
  if (!match || Number(match[1]) > 23) return "";
  return `${match[1].padStart(2, "0")}:${match[2]}:${match[3] || "00"}`;
}

export function formatTimeValue(
  value,
  hourFormat = 24,
  { showSeconds = false } = {},
) {
  const canonical = normalizeTimeValue(value);
  if (!canonical || Number(hourFormat) !== 12) return canonical;
  const [hours, minutes, seconds] = canonical.split(":");
  const hour = Number(hours);
  // Switching formats must not discard seconds already present in a saved value.
  const suffix = showSeconds || seconds !== "00" ? `:${seconds}` : "";
  return `${String(hour % 12 || 12).padStart(2, "0")}:${minutes}${suffix} ${hour < 12 ? "AM" : "PM"}`;
}
