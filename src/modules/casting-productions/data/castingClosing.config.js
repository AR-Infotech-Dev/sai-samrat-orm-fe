export const closingInitialValues = {
  produced_quantity: "",
  scrap_quantity: "",
  dross_weight: "",
  alloy_remaining: "",
  remarks: "",
};
export const closingFields = [
  {
    name: "produced_quantity",
    label: "Total grids produced (pcs)",
    type: "number",
    required: true,
  },
  {
    name: "scrap_quantity",
    label: "Rejected / scrap grids (pcs)",
    type: "number",
    required: true,
  },
  {
    name: "dross_weight",
    label: "Dross collected (kg)",
    type: "number",
    required: true,
  },
  {
    name: "alloy_remaining",
    label: "Alloy remaining (kg)",
    type: "number",
    required: false,
  },
];
export const closingRemarksField = {
  name: "remarks",
  label: "Handover remarks",
  rows: 3,
};
export const qcRemarksField = {
  name: "remarks",
  label: "QC decision remarks (required for rejection)",
  rows: 3,
};
