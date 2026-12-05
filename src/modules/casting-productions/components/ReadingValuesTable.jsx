import {
  parameterStandard,
  readingResult,
} from "../utils/castingReadings.utils";

export default function ReadingValuesTable({
  parameters,
  values = {},
  errors = {},
  onChange,
  disabled = false,
  readOnly = false,
}) {
  return (
    <table className="!table !w-full !min-w-0 !table-fixed !border-collapse !bg-white !text-[13px]">
      <colgroup className="hidden sm:table-column-group">
        <col className="w-[38%]" />
        <col className="w-[21%]" />
        <col className="w-[23%]" />
        <col className="w-[18%]" />
      </colgroup>
      <thead className="!static !hidden sm:!table-header-group">
        <tr className="!table-row !w-auto">
          {["Parameter", "Standard", "Actual", "Check"].map((label) => (
            <th
              key={label}
              className="!static !h-8 !bg-slate-50 !px-2 !text-left !text-[11px] !font-semibold !text-slate-500"
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="!block !max-h-none !overflow-visible sm:!table-row-group">
        {parameters.map((parameter) => {
          const value = readOnly
            ? parameter.actual_value
            : (values[parameter.parameter_id] ?? "");
          const result = readingResult(parameter, value);
          const error = errors[`values.${parameter.parameter_id}`];
          const deviation = ["high", "low", "deviation", "invalid"].includes(
            result.key,
          );
          return (
            <tr
              key={parameter.parameter_id}
              className="!grid !w-full grid-cols-2 border-b border-slate-200 last:border-b-0 hover:bg-slate-50/50 sm:!table-row"
            >
              <td className="!static !col-span-2 !block !h-auto !px-2 !py-2 !text-[13px] sm:!table-cell">
                <span className="font-medium">{parameter.parameter_name}</span>
                {parameter.unit && (
                  <span className="ml-1 text-xs text-slate-500">
                    ({parameter.unit})
                  </span>
                )}
                {parameter.is_required !== false && !readOnly && (
                  <span className="ml-1 text-red-500">*</span>
                )}
              </td>
              <td className="!static !block !h-auto !px-2 !py-2 !text-[12px] !text-slate-600 sm:!table-cell">
                <span className="mr-1 text-[11px] text-slate-400 sm:hidden">
                  Standard:
                </span>
                {parameterStandard(parameter)}
              </td>
              <td className="!static !block !h-auto !px-2 !py-1 sm:!table-cell">
                {readOnly ? (
                  <span className="block text-right text-[13px] tabular-nums">
                    {value == null
                      ? "—"
                      : parameter.input_type === "ok_not_ok"
                        ? value === "ok"
                          ? "OK"
                          : "Not OK"
                        : value}
                  </span>
                ) : parameter.input_type === "ok_not_ok" ? (
                  <select
                    aria-label={parameter.parameter_name}
                    value={value}
                    onChange={(event) =>
                      onChange(parameter.parameter_id, event.target.value)
                    }
                    disabled={disabled}
                    className={`h-8 w-full min-w-0 rounded border bg-white px-2 text-[13px] ${error ? "border-red-400" : "border-slate-300"}`}
                  >
                    <option value="">Select</option>
                    <option value="ok">OK</option>
                    <option value="not_ok">Not OK</option>
                  </select>
                ) : (
                  <input
                    aria-label={parameter.parameter_name}
                    aria-invalid={Boolean(error)}
                    type="number"
                    step="any"
                    value={value}
                    onChange={(event) =>
                      onChange(parameter.parameter_id, event.target.value)
                    }
                    disabled={disabled}
                    className={`h-8 w-full min-w-0 rounded border bg-white px-2 text-right text-[13px] tabular-nums outline-none focus:ring-2 focus:ring-orange-100 ${error || deviation ? "border-red-400" : "border-slate-200"}`}
                  />
                )}
                {error && (
                  <span className="block text-[11px] text-red-600">
                    {error}
                  </span>
                )}
              </td>
              <td
                className={`!static !col-span-2 !block !h-auto !px-2 !py-1 !text-[11px] sm:!table-cell ${deviation ? "!text-red-600" : result.key === "within_limits" ? "!text-emerald-700" : "!text-slate-400"}`}
              >
                {result.label}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
