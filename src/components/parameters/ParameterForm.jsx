import { Plus, Trash2, ArrowRightLeft } from "lucide-react";
import ActionButton from "@components/ui/ActionButton";
import Input from "@formInputs/Input";
import Select from "@formInputs/Select";
import SmartSelectInput from "@formInputs/smartSelectInput";
import "./ParameterForm.css";

const DEFAULT_SELECT_CONFIG = {
  type: "api",
  source: "manufacturing_parameters",
  check: "parameter_name",
  list: "parameter_id,parameter_name,input_type,unit,status",
  valueKey: "parameter_id",
  labelKey: "parameter_name",
  allowAddNew: false,
  dropdownPortal: true,
  remoteSearch: true,
  placeholder: "Search parameter…",
};
const FieldError = ({ error }) =>
  error ? (
    <p className="parameter-grid-error" role="alert">
      {error}
    </p>
  ) : null;

function ParameterForm({
  title,
  checkType = "production",
  rows = [],
  rowIndexes = [],
  loading = false,
  loadError = "",
  errors = {},
  errorPath = "process_parameters",
  disabled = false,
  selectConfig = {},
  maxRows = 100,
  onAdd,
  onChange,
  onRemove,
  onMove,
  onRetry,
}) {
  const isQC = checkType === "qc";
  const heading = title || (isQC ? "QC Parameters" : "Process Parameters");
  const numericCount = rows.filter((row) => row.input_type === "number").length;
  const resultCount = rows.filter(
    (row) => row.input_type === "ok_not_ok",
  ).length;
  return (
    <section className="parameter-editor" aria-label={heading}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">
          {heading}{" "}
          <span className="text-xs font-normal text-slate-500">
            ({rows.length})
          </span>
        </h3>
      </div>
      {loading && (
        <p className="mb-3 text-xs text-slate-500">Loading parameters…</p>
      )}
      {loadError && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-red-600">
          <span>{loadError}</span>
          {onRetry && (
            <button type="button" className="underline" onClick={onRetry}>
              Retry
            </button>
          )}
        </div>
      )}
      {errors[errorPath] && (
        <p className="mb-3 text-xs text-red-500" role="alert">
          {errors[errorPath]}
        </p>
      )}
      <div className="parameter-grid-shell">
        <table className="parameter-grid rounded-md!" aria-label={heading}>
          <colgroup>
            <col className="parameter-grid-name" />
            <col className="parameter-grid-bound" />
            <col className="parameter-grid-bound" />
            <col className="parameter-grid-required" />
            <col className="parameter-grid-actions" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="text-[10px]! rounded-tl-md!">
                Parameter
              </th>
              <th scope="col" className="text-[10px]!">
                Minimum
              </th>
              <th scope="col" className="text-[10px]!">
                Maximum{" "}
              </th>
              <th scope="col" className="parameter-grid-center text-[10px]!">
                Required
              </th>
              <th scope="col" className="rounded-tr-md!">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {!rows.length && (
              <tr>
                <td colSpan={5} className="parameter-grid-empty">
                  {loading
                    ? "Loading parameters…"
                    : `No ${
                        isQC ? "QC" : "process"
                      } parameters added. Add the checks that apply to this part.`}
                </td>
              </tr>
            )}
            {rows.map((row, index) => {
              const error = (key) =>
                errors[`${errorPath}.${rowIndexes[index] ?? index}.${key}`];
              const fieldName = `${errorPath}-${checkType}-${index}`;
              const selectedOption = row.parameter_id
                ? {
                    value: row.parameter_id,
                    label:
                      row.parameter_name || `Parameter #${row.parameter_id}`,
                    original: row,
                  }
                : null;
              const label = `${isQC ? "QC" : "Process"} parameter ${index + 1}`;
              return (
                <tr key={`${fieldName}-${rowIndexes[index] ?? index}`}>
                  <td
                    data-label="Parameter"
                    className="parameter-grid-parameter"
                  >
                    <label
                      htmlFor={`${fieldName}-parameter`}
                      className="sr-only"
                    >
                      {label}
                    </label>
                    <div className="parameter-grid-name-content">
                      <div
                        className={`parameter-grid-control ${
                          error("parameter_id") ? "is-invalid" : ""
                        }`}
                      >
                        <SmartSelectInput
                          id={`${fieldName}-parameter`}
                          field={{ name: `${fieldName}-parameter`, disabled }}
                          value={row.parameter_id}
                          onObjectSelect={(option) =>
                            onChange(
                              index,
                              "parameter_id",
                              option?.value ?? "",
                              option?.original || null,
                            )
                          }
                          config={{
                            ...DEFAULT_SELECT_CONFIG,
                            ...selectConfig,
                            selectedOption,
                          }}
                        />
                      </div>
                      {row.unit && (
                        <span className="parameter-grid-unit" title={row.unit}>
                          {row.unit}
                        </span>
                      )}
                    </div>
                    <FieldError error={error("parameter_id")} />
                  </td>
                  {row.input_type === "ok_not_ok" ? (
                    <td
                      colSpan={2}
                      data-label="Expected Result"
                      className="parameter-grid-result"
                    >
                      <div
                        className={`parameter-grid-control ${
                          error("expected_result") ? "is-invalid" : ""
                        }`}
                      >
                        <Select
                          field={{
                            name: `${fieldName}-result`,
                            disabled,
                            options: [
                              { value: "ok", label: "OK" },
                              { value: "not_ok", label: "Not OK" },
                            ],
                          }}
                          aria-label={`${label} expected result`}
                          value={row.expected_result}
                          onChange={(event) =>
                            onChange(
                              index,
                              "expected_result",
                              event.target.value,
                            )
                          }
                        />
                      </div>
                      <FieldError error={error("expected_result")} />
                    </td>
                  ) : (
                    <>
                      <td data-label="Minimum">
                        <div
                          className={`parameter-grid-control ${
                            error("min_value") ? "is-invalid" : ""
                          }`}
                        >
                          <Input
                            field={{
                              name: `${fieldName}-minimum`,
                              type: "number",
                              placeholder: "—",
                              disabled: disabled || row.input_type !== "number",
                            }}
                            aria-label={`${label} minimum`}
                            step="any"
                            value={row.min_value ?? ""}
                            onChange={(event) =>
                              onChange(index, "min_value", event.target.value)
                            }
                          />
                        </div>
                        <FieldError error={error("min_value")} />
                      </td>
                      <td data-label="Maximum">
                        <div
                          className={`parameter-grid-control ${
                            error("max_value") ? "is-invalid" : ""
                          }`}
                        >
                          <Input
                            field={{
                              name: `${fieldName}-maximum`,
                              type: "number",
                              placeholder: "—",
                              disabled: disabled || row.input_type !== "number",
                            }}
                            aria-label={`${label} maximum`}
                            step="any"
                            value={row.max_value ?? ""}
                            onChange={(event) =>
                              onChange(index, "max_value", event.target.value)
                            }
                          />
                        </div>
                        <FieldError error={error("max_value")} />
                      </td>
                    </>
                  )}
                  <td data-label="Required" className="parameter-grid-center">
                    <input
                      type="checkbox"
                      checked={Boolean(row.is_required)}
                      aria-label={`${label} required`}
                      disabled={disabled}
                      onChange={(event) =>
                        onChange(index, "is_required", event.target.checked)
                      }
                    />
                    <FieldError error={error("is_required")} />
                  </td>
                  <td className="parameter-grid-row-actions">
                    {/* {onMove && (
                      <button
                        type='button'
                        className='parameter-grid-action'
                        aria-label={`Move parameter ${index + 1} to ${
                          isQC ? 'Process' : 'QC'
                        }`}
                        title={`Move to ${isQC ? 'Process' : 'QC'}`}
                        disabled={disabled}
                        onClick={() => onMove(index)}
                      >
                        <ArrowRightLeft size={13} />
                      </button>
                    )} */}
                    <button
                      type="button"
                      className="parameter-grid-action parameter-grid-delete"
                      aria-label={`Remove ${
                        isQC ? "QC" : "process"
                      } parameter ${index + 1}`}
                      title="Remove parameter"
                      disabled={disabled}
                      onClick={() => onRemove(index)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
            <tr>
              <td className="rounded-b-md!" colSpan={6}>
                <div className="flex w-full justify-center py-2">
                  <ActionButton
                    type="button"
                    variant="primary"
                    className="bg-gray-400! border border-white!"
                    onClick={onAdd}
                    disabled={
                      disabled ||
                      loading ||
                      Boolean(loadError) ||
                      rows.length >= maxRows
                    }
                  >
                    <Plus size={14} /> Add {isQC ? "QC" : "Process"} Parameter
                  </ActionButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      {rows.length > 0 && (
        <p className="mt-2 text-xs text-slate-500">
          {rows.length} parameters · {numericCount} numeric · {resultCount} OK /
          Not OK
        </p>
      )}

      <div className={`flex justify-end mt-2`}></div>
    </section>
  );
}
export default ParameterForm;
