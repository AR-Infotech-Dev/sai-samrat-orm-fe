import { closingFields } from "../data/castingClosing.config.js";

export function buildClosingPayload(formData) {
  const payload = {};
  const errors = {};
  closingFields.forEach((field) => {
    const raw = formData[field.name];
    if (!field.required && (raw == null || raw === "")) {
      payload[field.name] = null;
      return;
    }
    if (
      !/^\d{1,12}(?:\.\d{1,3})?$/.test(String(raw ?? "").trim()) ||
      !Number.isFinite(Number(raw))
    ) {
      errors[field.name] = "Enter a non-negative number (up to 3 decimals)";
    } else payload[field.name] = Number(raw);
  });
  if (payload.scrap_quantity > payload.produced_quantity)
    errors.scrap_quantity = "Scrap cannot exceed total production";
  payload.remarks = String(formData.remarks || "").trim();
  if (payload.remarks.length > 2000) errors.remarks = "Maximum 2000 characters";
  return { payload, errors };
}

export function buildDecisionPayload(formData, decision) {
  const payload = { decision, remarks: String(formData.remarks || "").trim() };
  const errors = {};
  if (!["approved", "rejected"].includes(decision))
    errors.decision = "Select a decision";
  if (decision === "rejected" && !payload.remarks)
    errors.remarks = "Rejection reason is required";
  if (payload.remarks.length > 2000) errors.remarks = "Maximum 2000 characters";
  return { payload, errors };
}

export function closingAvailability(context, mode) {
  if (!context) return false;
  if (mode === "close")
    return (
      context.permissions?.can_close &&
      !context.closing &&
      ["running", "paused"].includes(context.batch.production_status)
    );
  return (
    context.permissions?.can_decide &&
    context.closing &&
    context.batch.production_status === "completed" &&
    !context.decisions?.length
  );
}
