import { readonly, z } from "zod";
import { buildFallbackColumnsFromKeys } from "../../../utils/moduleStructure";
import AssigneeRowTemplate from "../components/AssigneeRowTemplate";
const FIXED_TABLE_COLUMNS = [
  { key: "select", className: "check-col", checkbox: true, width: 42, minWidth: 42, resizable: false },
];
const ASSIGNEE = window.localStorage.getItem('_auth_id');

export const tasksModuleSchema = {
  title: "Tasks",
  description: "Manage Tasks, priorities, assignments, and project tracking from one place.",
  menu_id: null, // set once menu record exists in DB
  primaryKey: "task_id",
  api: {
    list: "/tasks",
    delete: "/tasks/delete",
    create: "/tasks/create",
    edit: "/tasks",
    definitions: "/system/getDefinations",
    definitionsFallback: "/system/getstructure",
  },
  definitionRequest: {
    menuIDField: "menu_id",
    modelNameField: "model_name",
    modelName: "Task",
  },
  staticJoined: [],
  tableCellConfig: [
    { column_name: "task_status", type: "badge", color_field: "status_color" },
    { column_name: "task_priority", type: "tag", color_field: "priority_color" },
    { column_name: "assignee", type: "person" }
  ],
  kanban: {
    enabled: true,
    categoryParentSlug: "task-status",
    categoryTableName: "categories",
    categorySelectFields: "category_id,categoryName,cat_color",
    categorySearchField: "categoryName",
    categoryValueKey: "category_id",
    categoryLabelKey: "categoryName",
    categoryColorKey: "cat_color",
    statusField: "task_status",
    idField: "task_id",
    titleField: "task_no",
    updateApi: "/tasks/update-status",
    appendIdToUpdateApi: true,
    updateMethod: "POST",
    buildUpdateBody: (row, targetColumnId) => ({
      task_status: targetColumnId,
    }),
    cardFields: [
      { key: "assignee", label: "Assignee", type: "person" },
      { key: "due_date", label: "Due", type: "date" },
      { key: "title", label: "Title", type: "badge", colorField: "title_color" },
      { key: "task_priority", label: "Priority", type: "tag", colorField: "priority_color" },
    ],
  },
  defaultColumns: ["title", "task_status", "assignee", "task_priority", "start_date", "due_date"],
  skipFields: [],
  columnMappings: [

    { "company_id": "Company Name" }
  ],
  filterFieldOptions: {
    task_status: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchSlugList",
        body: { slug: "task-status", status: "active" },
        rowsPath: ["data", 0, "sublist"],
        valueKey: "category_id",
        labelKey: "categoryName",
      },
    },
    task_priority: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchSlugList",
        body: { slug: "task-priority", status: "active" },
        rowsPath: ["data", 0, "sublist"],
        valueKey: "category_id",
        labelKey: "categoryName",
      },
    },
    assignee: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchList",
        body: {
          tableName: "admin",
          list: "adminID,name",
          wherec: "name",
        },
        rowsPath: ["data"],
        valueKey: "adminID",
        labelKey: "name",
      },
    },
    created_by: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchList",
        body: {
          tableName: "admin",
          list: "adminID,name",
          wherec: "name",
          status: "true",
        },
        rowsPath: ["data"],
        valueKey: "adminID",
        labelKey: "name",
      },
    },
    company_id: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchList",
        body: {
          tableName: "company_master",
          list: "company_id,company_name",
          wherec: "company_name",
        },
        rowsPath: ["data"],
        valueKey: "company_id",
        labelKey: "company_name",
      },
    },
    modified_by: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchList",
        body: {
          tableName: "admin",
          list: "adminID,name",
          wherec: "name",
          status: "true",
        },
        rowsPath: ["data"],
        valueKey: "adminID",
        labelKey: "name",
      },
    },
  },
  defaultFilters: [
    { field: "assignee" },
    { field: "due_date", },
    { field: "created_date", }
  ],
  savedFilters: [],
  form: {
    initialValues: {
      task_id: null,
      title: "",
      description: null,
      initial_comment: "",
      task_status: "205",
      task_priority: null,
      assignee: ASSIGNEE || null,
      start_date: new Date().toISOString().split("T")[0],
      due_date: null,
      company_id: null,
      created_by: null,
      modified_by: null,
      status: "active",
    },
    // Two-column layout matching the screenshot
    sections: [
      {
        columns: 1,
        fields: [
          { name: "title", label: "Task Title", type: "text", required: true, placeholder: "Enter Task Title", gridSpan: 12 },
        ],
      },
      {
        columns: 2,
        fields: [
          {
            name: "task_priority",
            label: "Priority",
            type: "smartSelectInput",
            id: "task_priority",
            gridSpan: 6,
            config: {
              apiUrl: "/system/searchSlugList",
              type: "category",
              source: "task_priority",
              list: "category_id,categoryName",
              check: "categoryName",
              labelKey: "categoryName",
              slug: 'task-priority',
              isCompanyWise: true,
              status: 'active',
              valueKey: "category_id",
              placeholder: "Select Task Priority",
              multi: false,
            },
          },
          {
            name: "task_status",
            label: "Task Status",
            type: "smartSelectInput",
            id: "task_status",
            gridSpan: 6,
            config: {
              apiUrl: "/system/searchSlugList",
              type: "category",
              source: "task_status",
              list: "category_id,categoryName",
              check: "categoryName",
              slug: 'task-status',
              status: 'active',
              labelKey: "categoryName",
              valueKey: "category_id",
              placeholder: "Select Task Status",
              multi: false,
            },
            visibleWhen: (values) => Boolean(values.task_id),
          },
        ],
      },
      {
        columns: 2,
        fields: [
          { name: "start_date", label: "Start Date", type: "date", placeholder: "Select a date", gridSpan: 6 },
          { name: "due_date", label: "Due Date", type: "date", required: true, placeholder: "Select a date", gridSpan: 6 },
        ],
      },
      {
        columns: 1,
        fields: [
          {
            name: "assignee",
            label: "Assigned To",
            type: "smartSelectInput",
            required: true,
            id: "assignee",
            gridSpan: 12,
            config: {
              apiUrl: "/system/searchAssignee",
              type: "assignee",
              source: "admin",
              list: "adminID,name,status",
              check: "name",
              RowTemp: AssigneeRowTemplate,
              rowHeight: 45,
              getValue: (item) => item.adminID,
              getLabel: (item) => item.name || "Unnamed Assignee",
              placeholder: "Select Assignee",
              multi: false
            }
          },
        ],
      },
      {
        columns: 1,
        fields: [
          {
            name: "reason",
            label: "Reason",
            type: "text",
            placeholder: "Enter reason",
            gridSpan: 12,
            required: true,
            visibleWhen: (values, oldValues, mode) => mode === "edit" &&
              (
                String(values.assignee || "") !== String(oldValues.assignee || "") ||
                String(values.due_date || "") !== String(oldValues.due_date || "")
              ),
          },
        ],
      },
      {
        columns: 1,
        fields: [
          { name: "description", plain_text: false, required: true, label: "Description", type: "editor", placeholder: "Provide details about the task...", gridSpan: 12 },
        ]
      },
    ],
  },
  validationSchema: z.object({
    title: z.string().trim().min(1, "Task Title is Required!"),
    description: z.string().nullable().transform(v => v ?? "").pipe(z.string().trim().min(1, "Description is Required!")),
    initial_comment: z.string().trim().max(5000, "Initial comment is too long").optional().default(""),
    start_date: z.coerce.date({ required_error: "Start date is Required!", invalid_type_error: "Start date is Required!", }),
    due_date: z.coerce.date({ required_error: "Due date is Required!", invalid_type_error: "Due date is Required!", }),
    task_status: z.coerce.number().min(1, "Task status is Required!"),
    task_priority: z.coerce.number().min(1, "Task priority is Required!"),
    status: z.string().nullable().default("active"),
  }).superRefine((data, ctx) => {
    if (!data.start_date || !data.due_date) return true; // avoid crash
    if (data.due_date < data.start_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Due date must be after Start date",
        path: ["due_date"],
      });
    }
  })
};

export const tasksFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(tasksModuleSchema.defaultColumns, {
    columnMappings: tasksModuleSchema.columnMappings,
    tableCellConfig: tasksModuleSchema.tableCellConfig
  }),
];
