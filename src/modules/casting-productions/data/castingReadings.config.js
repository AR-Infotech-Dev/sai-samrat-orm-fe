export const READING_LABELS = { production: "Production", qc: "QC" };
export const READING_DETAIL_GROUPS = [
  {
    title: "Batch Details",
    fields: [
      ["batch", "batch_number", "Batch No"],
      ["batch", "production_date", "Production Date"],
      ["part", "part_name", "Part"],
      ["part", "physical_specifications", "Specifications"],
      ["shift", "shift_name", "Shift"],
      ["shift", "start_time", "Shift Start"],
      ["shift", "end_time", "Shift End"],
      ["operator", "name", "Operator"],
      ["batch", "target_quantity", "Target Qty"],
    ],
  },
  {
    title: "Machine Details",
    fields: [
      ["machine", "machine_name", "Machine"],
      ["machine", "machine_code", "Code"],
      ["machine", "production_capacity", "Capacity"],
      ["machine", "capacity_unit", "Unit"],
      ["machine", "capacity_basis_hours", "Basis (hours)"],
      ["machine", "machine_status", "Status"],
    ],
  },
  {
    title: "Material Details",
    fields: [
      ["material", "material_name", "Material"],
      ["material", "material_code", "Code"],
      ["material", "alloy_type", "Alloy"],
      ["material", "composition", "Composition"],
      ["material", "unit", "Unit"],
    ],
  },
  {
    title: "Vendor Details",
    fields: [
      ["vendor", "vendor_name", "Vendor"],
      ["vendor", "contact_person", "Contact"],
      ["vendor", "mobile_no", "Mobile"],
      ["vendor", "email", "Email"],
    ],
  },
];
