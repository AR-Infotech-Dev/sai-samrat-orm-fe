export const inspectionConfig = {
  title: 'Inspection',
  description:
    'Select production date, shift, department and machine to inspect active batches.',
  api: '/inspection/batches'
};
export const inspectionSelectConfig = (entity, departmentId) => ({
  type: 'api',
  source: entity,
  apiUrl: '/inspection/options',
  check:
    entity === 'shifts'
      ? 'shift_name'
      : entity === 'departments'
      ? 'department_name'
      : 'machine_name',
  valueKey:
    entity === 'shifts'
      ? 'shift_id'
      : entity === 'departments'
      ? 'department_id'
      : 'machine_id',
  labelKey:
    entity === 'shifts'
      ? 'shift_name'
      : entity === 'departments'
      ? 'department_name'
      : 'machine_code',
  preload: true,
  allowAddNew: false,
  dropdownPortal: true,
  customParameter: {
    entity,
    ...(entity === 'machines' ? { department_id: departmentId } : {})
  }
});
