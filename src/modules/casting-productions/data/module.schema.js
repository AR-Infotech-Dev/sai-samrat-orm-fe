import { readonly, z } from 'zod';
import { buildFallbackColumnsFromKeys } from '@utils/moduleStructure';
import { parseRecord } from '../utils/fieldValidation';

const toDateInputValue = date => date.toISOString().slice(0, 10);

export const castingProductionFields = [
  {
    name: 'batch_id',
    type: 'int',
    args: '',
    label: 'Batch Id',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: true,
    hasDefault: false,
    writable: false,
    primary: true,
    required: false,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'company_id',
    type: 'int',
    args: '',
    label: 'Company Id',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: false,
    primary: false,
    required: true,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'batch_number',
    type: 'varchar',
    args: '100',
    label: 'Batch Number',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: false,
    inputType: 'text',
    initial: ''
  },
  {
    name: 'casting_type',
    type: 'enum',
    args: "'grid', 'spine'",
    label: 'Casting Type',
    nullable: false,
    options: ['grid', 'spine'],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'select',
    initial: ''
  },
  {
    name: 'production_date',
    type: 'date',
    args: '',
    label: 'Production Date',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'date',
    initial: ''
  },
  {
    name: 'department',
    type: 'varchar',
    args: '100',
    label: 'Department',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: false,
    primary: false,
    required: false,
    inputType: 'varchar',
    initial: ''
  },
  {
    name: 'machine_id',
    type: 'int',
    args: '',
    label: 'Machine Id',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'part_id',
    type: 'int',
    args: '',
    label: 'Part Id',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'shift_id',
    type: 'int',
    args: '',
    label: 'Shift Id',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'operator_id',
    type: 'int',
    args: '',
    label: 'Operator Id',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'material_id',
    type: 'int',
    args: '',
    label: 'Material Id',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'vendor_id',
    type: 'int',
    args: '',
    label: 'Vendor Id',
    nullable: true,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: null,
    writable: true,
    primary: false,
    required: false,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'target_quantity',
    type: 'decimal',
    args: '15,3',
    label: 'Target Quantity',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'start_time',
    type: 'varchar',
    args: '100',
    label: 'Start Time',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: false,
    writable: true,
    primary: false,
    required: true,
    inputType: 'text',
    initial: ''
  },
  {
    name: 'end_time',
    type: 'varchar',
    args: '100',
    label: 'End Time',
    nullable: true,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: null,
    writable: true,
    primary: false,
    required: false,
    inputType: 'text',
    initial: ''
  },
  {
    name: 'production_status',
    type: 'enum',
    args: "'running', 'paused', 'completed', 'cancelled'",
    label: 'Production Status',
    nullable: false,
    options: ['running', 'paused', 'completed', 'cancelled'],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: 'running',
    writable: true,
    primary: false,
    required: false,
    inputType: 'select',
    initial: 'running'
  },
  {
    name: 'parameter_standards',
    type: 'json',
    args: '',
    label: 'Parameter Standards',
    nullable: true,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: null,
    writable: true,
    primary: false,
    required: false,
    inputType: 'textarea',
    initial: ''
  },
  {
    name: 'remarks',
    type: 'text',
    args: '',
    label: 'Remarks',
    nullable: true,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: null,
    writable: true,
    primary: false,
    required: false,
    inputType: 'textarea',
    initial: ''
  },
  {
    name: 'created_by',
    type: 'int',
    args: '',
    label: 'Created By',
    nullable: true,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: null,
    writable: false,
    primary: false,
    required: false,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'created_date',
    type: 'datetime',
    args: '',
    label: 'Created Date',
    nullable: false,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    writable: false,
    primary: false,
    required: false,
    inputType: 'datetime-local',
    initial: ''
  },
  {
    name: 'modified_by',
    type: 'int',
    args: '',
    label: 'Modified By',
    nullable: true,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: null,
    writable: false,
    primary: false,
    required: false,
    inputType: 'number',
    initial: ''
  },
  {
    name: 'modified_date',
    type: 'datetime',
    args: '',
    label: 'Modified Date',
    nullable: true,
    options: [],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    writable: false,
    primary: false,
    required: false,
    inputType: 'datetime-local',
    initial: ''
  },
  {
    name: 'status',
    type: 'enum',
    args: "'active', 'inactive', 'delete'",
    label: 'Status',
    nullable: false,
    options: ['active', 'inactive'],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: 'active',
    writable: true,
    primary: false,
    softDelete: true,
    required: false,
    inputType: 'select',
    initial: 'active'
  },
  {
    name: 'qc_status',
    type: 'enum',
    args: "'passed', 'failed','none'",
    label: 'Qc Status',
    nullable: false,
    options: ['passed', 'failed', 'none'],
    unsigned: false,
    generated: false,
    auto: false,
    hasDefault: true,
    default: 'none',
    writable: true,
    primary: false,
    required: false,
    inputType: 'select',
    initial: 'none'
  }
];
export const castingProductionModuleSchema = {
  title: 'Casting Production',
  description: 'Create and manage casting production.',
  menu_id: null,
  primaryKey: 'batch_id',
  api: {
    list: '/casting-productions',
    create: '/casting-productions/create',
    edit: '/casting-productions',
    delete: '/casting-productions/delete'
  },
  defaultColumns: [
    'batch_number',
    'production_date',
    'machine_id',
    'part_id',
    'shift_id',
    'casting_type',
    'status'
  ],
  skipFields: [
    'batch_id',
    'company_id',
    'remarks',
    'department_id',
    'start_time',
    'end_time',
    'created_by',
    'created_date',
    'modified_by',
    'modified_date'
  ],
  columnMappings: [
    { batch_number: 'Batch Number' },
    { department_id: 'Department' },
    { machine_id: 'Machine' },
    { part_id: 'Part' },
    { shift_id: 'Shift' },
    { operator_id: 'Operator' },
    { material_id: 'Material' },
    { vendor_id: 'Vendor' }
  ],
  tableCellConfig: [
    { key: 'batch_number', type: 'text' },
    { key: 'production_date', type: 'text' },
    { key: 'machine_id', type: 'badge' },
    { key: 'part_id', type: 'text' },
    { key: 'shift_id', type: 'text' },
    { key: 'operator_id', type: 'person' },
    { key: 'material_id', type: 'text' },
    { key: 'vendor_id', type: 'person' },
    { key: 'target_quantity', type: 'text' },
    { key: 'production_status', type: 'status' },
    { key: 'status', type: 'status' },
    { key: 'qc_status', type: 'status' }
  ],
  kanban: {
    enabled: true,
    staticColumns: [
      { id: 'running', title: 'Running', color: '#2563eb' },
      { id: 'paused', title: 'Paused', color: '#f59e0b' },
      { id: 'completed', title: 'Completed', color: '#16a34a' },
      { id: 'cancelled', title: 'Cancelled', color: '#dc2626' }
    ],
    statusField: 'production_status',
    idField: 'batch_id',
    titleField: 'batch_number',
    updateApi: '/casting-productions',
    appendIdToUpdateApi: true,
    updateMethod: 'POST',
    buildUpdateBody: (row, targetColumnId) => ({
      production_status: targetColumnId
    }),
    cardFields: [
      { key: 'casting_type', label: 'Casting Type', type: 'tag' },
      { key: 'production_date', label: 'Production Date' },
      { key: 'machine_id', label: 'Machine' },
      { key: 'part_id', label: 'Part' },
      { key: 'target_quantity', label: 'Target Quantity' },
      { key: 'qc_status', label: 'QC', type: 'badge' }
    ]
  },
  filterFieldOptions: {
    material_id: {
      type: 'select',
      optionsSource: {
        apiUrl: '/system/searchList',
        body: {
          tableName: 'materials',
          list: 'material_id,material_name',
          wherec: 'material_name'
          // status: "true",
        },
        rowsPath: ['data'],
        valueKey: 'material_id',
        labelKey: 'material_name'
      }
    },
    shift_id: {
      type: 'select',
      optionsSource: {
        apiUrl: '/system/searchList',
        body: {
          tableName: 'shifts',
          list: 'shift_id,shift_name',
          wherec: 'shift_name'
          // status: "true",
        },
        rowsPath: ['data'],
        valueKey: 'shift_id',
        labelKey: 'shift_name'
      }
    },
    vendor_id: {
      type: 'select',
      optionsSource: {
        apiUrl: '/system/searchList',
        body: {
          tableName: 'vendors',
          list: 'vendor_id,vendor_name',
          wherec: 'vendor_name'
          // status: "true",
        },
        rowsPath: ['data'],
        valueKey: 'vendor_id',
        labelKey: 'vendor_name'
      }
    },
    part_id: {
      type: 'select',
      optionsSource: {
        apiUrl: '/system/searchList',
        body: {
          tableName: 'manufacturing_parts',
          list: 'part_id,part_name',
          wherec: 'part_name'
          // status: "true",
        },
        rowsPath: ['data'],
        valueKey: 'part_id',
        labelKey: 'part_name'
      }
    },
    machine_id: {
      type: 'select',
      optionsSource: {
        apiUrl: '/system/searchList',
        body: {
          tableName: 'machines',
          list: 'machine_id,machine_name',
          wherec: 'machine_name'
          // status: "true",
        },
        rowsPath: ['data'],
        valueKey: 'machine_id',
        labelKey: 'machine_name'
      }
    },
    operator_id: {
      type: 'select',
      optionsSource: {
        apiUrl: '/system/searchList',
        body: {
          tableName: 'admin',
          list: 'adminID,name',
          wherec: 'name',
          roleSlug: 'operator'
          // status: "true",
        },
        rowsPath: ['data'],
        valueKey: 'adminID',
        labelKey: 'name'
      }
    }
  },
  filterFields: [
    {
      value: 'batch_id',
      label: 'Batch Id',
      type: 'number'
    },
    {
      value: 'batch_number',
      label: 'Batch Number',
      type: 'text'
    },
    {
      value: 'casting_type',
      label: 'Casting Type',
      type: 'enum',
      options: [
        {
          value: 'grid',
          label: 'grid'
        },
        {
          value: 'spine',
          label: 'spine'
        }
      ]
    },
    {
      value: 'department_id',
      label: 'Department Id',
      type: 'number'
    },
    {
      value: 'machine_id',
      label: 'Machine Id',
      type: 'number'
    },
    {
      value: 'part_id',
      label: 'Part Id',
      type: 'number'
    },
    {
      value: 'shift_id',
      label: 'Shift Id',
      type: 'number'
    },
    {
      value: 'operator_id',
      label: 'Operator Id',
      type: 'number'
    },
    
    {
      value: 'vendor_id',
      label: 'Vendor Id',
      type: 'number'
    },
    {
      value: 'target_quantity',
      label: 'Target Quantity',
      type: 'number'
    },
    {
      value: 'start_time',
      label: 'Start Time',
      type: 'text'
    },
    {
      value: 'end_time',
      label: 'End Time',
      type: 'text'
    },
    {
      value: 'production_status',
      label: 'Production Status',
      type: 'enum',
      options: [
        {
          value: 'running',
          label: 'running'
        },
        {
          value: 'paused',
          label: 'paused'
        },
        {
          value: 'completed',
          label: 'completed'
        },
        {
          value: 'cancelled',
          label: 'cancelled'
        }
      ]
    },
    {
      value: 'remarks',
      label: 'Remarks',
      type: 'text'
    },
    {
      value: 'status',
      label: 'Status',
      type: 'enum',
      options: [
        {
          value: 'active',
          label: 'active'
        },
        {
          value: 'inactive',
          label: 'inactive'
        }
      ]
    },
    {
      value: 'qc_status',
      label: 'Qc Status',
      type: 'enum',
      options: [
        {
          value: 'passed',
          label: 'passed'
        },
        {
          value: 'failed',
          label: 'failed'
        },
        {
          value: 'none',
          label: 'none'
        }
      ]
    }
  ],
  definitions: [
    {
      Field: 'batch_id',
      Type: 'int',
      Null: 'NO'
    },
    {
      Field: 'company_id',
      Type: 'int',
      Null: 'NO'
    },
    {
      Field: 'batch_number',
      Type: 'varchar(100)',
      Null: 'NO'
    },
    {
      Field: 'casting_type',
      Type: "enum('grid', 'spine')",
      Null: 'NO'
    },
    {
      Field: 'production_date',
      Type: 'date',
      Null: 'NO'
    },
    {
      Field: 'department',
      Type: 'varchar(100)',
      Null: 'NO'
    },
    {
      Field: 'machine_id',
      Type: 'int',
      Null: 'NO'
    },
    {
      Field: 'part_id',
      Type: 'int',
      Null: 'NO'
    },
    {
      Field: 'shift_id',
      Type: 'int',
      Null: 'NO'
    },
    {
      Field: 'operator_id',
      Type: 'int',
      Null: 'NO'
    },
    {
      Field: 'material_id',
      Type: 'int',
      Null: 'NO'
    },
    {
      Field: 'vendor_id',
      Type: 'int',
      Null: 'YES'
    },
    {
      Field: 'target_quantity',
      Type: 'decimal(15,3)',
      Null: 'NO'
    },
    {
      Field: 'start_time',
      Type: 'varchar(100)',
      Null: 'NO'
    },
    {
      Field: 'end_time',
      Type: 'varchar(100)',
      Null: 'YES'
    },
    {
      Field: 'production_status',
      Type: "enum('running', 'paused', 'completed', 'cancelled')",
      Null: 'NO'
    },
    {
      Field: 'parameter_standards',
      Type: 'json',
      Null: 'YES'
    },
    {
      Field: 'remarks',
      Type: 'text',
      Null: 'YES'
    },
    {
      Field: 'created_by',
      Type: 'int',
      Null: 'YES'
    },
    {
      Field: 'created_date',
      Type: 'datetime',
      Null: 'NO'
    },
    {
      Field: 'modified_by',
      Type: 'int',
      Null: 'YES'
    },
    {
      Field: 'modified_date',
      Type: 'datetime',
      Null: 'YES'
    },
    {
      Field: 'status',
      Type: "enum('active', 'inactive', 'delete')",
      Null: 'NO'
    },
    {
      Field: 'qc_status',
      Type: "enum('passed', 'failed','none')",
      Null: 'NO'
    }
  ],
  savedFilters: [],
  form: {
    initialValues: {
      batch_number: '',
      casting_type: 'grid',
      production_date: toDateInputValue(new Date()),
      department: '',
      machine_id: '',
      part_id: '',
      shift_id: '',
      operator_id: '',
      material_id: '',
      vendor_id: '',
      target_quantity: '',
      start_time: '',
      end_time: '',
      production_status: 'running',
      parameter_standards: '',
      remarks: '',
      status: 'active',
      qc_status: 'none'
    },
    sections: [
      {
        key: 'details',
        title: 'Production Setup',
        columns: 2,
        fields: [
          {
            readonly: true,
            name: 'casting_type',
            label: 'Casting Type',
            type: 'radio',
            required: true,
            gridSpan: 6,
            options: [
              {
                value: 'grid',
                label: 'Grid'
              },
              {
                value: 'spine',
                label: 'Spine'
              }
            ]
          },
          {
            name: 'department',
            label: 'Department',
            type: 'text',
            readonly: true,
            required: true,
            placeholder: 'Select Department',
            gridSpan: 6
          }
        ]
      },
      {
        fields: [
          {
            placeholder: 'Select Machine',
            name: 'machine_id',
            label: 'Machine',
            type: 'smartSelectInput',
            required: true,
            gridSpan: 6,
            config: {
              type: 'machines',
              source: 'machines',
              list: 'machine_id, machine_name, machine_code , production_capacity',
              placeholder: 'Select Machine ',
              allowAddNew: true,
              multi: false,
              // RowTemp: CustomerRowTemplate,
              getValue: item => item.machine_id,
              getLabel: item => item.machine_code
            }
          },
          {
            name: 'part_id',
            label: 'Part',
            placeholder: 'Select Part',
            type: 'smartSelectInput',
            required: true,
            gridSpan: 6,
            config: {
              type: 'machines',
              source: 'manufacturing_parts',
              list: 'part_id, part_name, part_code',
              placeholder: 'Select Part ',
              // allowAddNew: true,
              multi: false,
              getValue: item => item.part_id,
              getLabel: item => item.part_code
            }
          }
        ]
      },
      {
        title: 'Shift and Operator',
        fields: [
          {
            name: 'production_date',
            label: 'Production Date',
            type: 'date',
            required: true,
            gridSpan: 6
          },
          {
            name: 'shift_id',
            label: 'Shift',
            placeholder: 'Select Shift',
            type: 'smartSelectInput',
            required: true,
            gridSpan: 6,
            config: {
              type: 'shifts',
              source: 'shifts',
              list: 'shift_id, shift_name',
              placeholder: 'Select shift ',
              multi: false,
              getValue: item => item.shift_id,
              getLabel: item => item.shift_name
            }
          }
        ]
      },
      {
        fields: [
          {
            name: 'operator_id',
            label: 'Operator',
            placeholder: 'Select Operator',
            type: 'smartSelectInput',
            required: true,
            gridSpan: 6,
            config: {
              type: 'operator',
              source: 'admin',
              list: 'adminID, name',
              placeholder: 'Select operator ',
              customParameter: {
                roleSlug: 'operator'
              },
              multi: false,
              getValue: item => item.adminID,
              getLabel: item => item.name
            }
          },
          {
            name: 'start_time',
            label: 'Start Time',
            type: 'time',
            placeholder: 'Select start time',
            required: true,
            gridSpan: 6
          }
        ]
      },
      {
        title: 'Material and Target',
        fields: [
          {
            name: 'material_id',
            label: 'Material / Alloy',
            type: 'smartSelectInput',
            placeholder: 'Select material',
            required: true,
            gridSpan: 6,
            config: {
              type: 'material',
              source: 'materials',
              list: 'material_id,material_name',
              placeholder: 'Select material ',
              multi: false,
              getValue: item => item.material_id,
              getLabel: item => item.material_name
            }
          },
          {
            name: 'vendor_id',
            label: 'Vendor',
            type: 'smartSelectInput',
            placeholder: 'Select vendor',
            required: false,
            gridSpan: 6,
            config: {
              type: 'vendor',
              source: 'vendors',
              list: 'vendor_id,vendor_name',
              placeholder: 'Select vendor ',
              multi: false,
              getValue: item => item.vendor_id,
              getLabel: item => item.vendor_name
            }
          }
        ]
      },
      {
        fields: [
          {
            name: 'target_quantity',
            label: 'Target Quantity',
            type: 'number',
            placeholder: 'Enter target quantity',
            required: true,
            gridSpan: 6
          }
        ]
      },
      {
        fields: [
          {
            name: 'remarks',
            label: 'Remarks',
            placeholder: 'Enter remarks',
            type: 'textarea',
            required: false,
            gridSpan: 12
          }
        ]
      }
    ]
  },
  validationSchema: z
    .record(z.string(), z.unknown())
    .superRefine((values, ctx) => {
      const { errors } = parseRecord(values, castingProductionFields);
      Object.entries(errors).forEach(([key, message]) =>
        ctx.addIssue({ code: 'custom', path: [key], message })
      );
    })
    .transform(values => parseRecord(values, castingProductionFields).data)
};
export const castingProductionFallbackColumns = [
  {
    key: 'select',
    className: 'check-col',
    checkbox: true,
    width: 42,
    minWidth: 42,
    resizable: false
  },
  ...buildFallbackColumnsFromKeys(
    castingProductionModuleSchema.defaultColumns,
    castingProductionModuleSchema
  )
];
