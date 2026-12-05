import { useEffect, useState } from "react";
import ReactTimePicker from "react-time-picker";
import { Clock3, X } from "lucide-react";
import DefaultLabel from "./DefaultLabel";
import ValidationError from "./ValidationError";
import { getFormInputClass } from "./formInput.styles";
import { normalizeTimeValue, formatTimeValue } from "@utils/timePicker";
import "react-time-picker/dist/TimePicker.css";
import "react-clock/dist/Clock.css";
import "./TimePicker.css";

function TimePicker({
  field,
  value,
  onChange,
  error,
  disabled = false,
  className = "",
}) {
  // The form hook owns the value; this local state selects its display/output format.
  const defaultHourFormat = Number(field.hourFormat) === 24 ? 24 : 12;
  const [hourFormat, setHourFormat] = useState(defaultHourFormat);
  useEffect(() => {
    setHourFormat(defaultHourFormat);
  }, [field.name, defaultHourFormat]);

  const isDisabled = Boolean(disabled || field.disabled);
  const isReadOnly = Boolean(field.readOnly);
  const isLocked = isDisabled || isReadOnly;
  const showSeconds = Boolean(field.showSeconds);
  const format = `${hourFormat === 12 ? "hh" : "HH"}:mm${
    showSeconds ? ":ss" : ""
  }${hourFormat === 12 ? " a" : ""}`;
  const label = field.label || field.name || "Time";

  useEffect(() => {
    if (isLocked || !normalizeTimeValue(value)) return;
    const nextValue = formatTimeValue(value, hourFormat, { showSeconds });
    if (nextValue !== value) {
      onChange?.({ target: { name: field.name, value: nextValue } });
    }
  }, [value, hourFormat, showSeconds, isLocked, field.name, onChange]);

  const handleChange = (nextValue) => {
    if (isLocked) return;
    onChange?.({
      target: {
        name: field.name,
        value: formatTimeValue(nextValue, hourFormat, { showSeconds }),
      },
    });
  };

  return (
    <div className="module-time-field relative flex min-w-0 flex-col gap-1">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <DefaultLabel label={field.label} required={field.required} />
        {field.allowFormatSwitch !== false && (
          <div
            className="module-time-format"
            role="group"
            aria-label={`${label} display format`}
          >
            {[12, 24].map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={hourFormat === option}
                aria-label={`${label}: ${option}-hour format`}
                disabled={isDisabled}
                onClick={() => setHourFormat(option)}
              >
                {option}h
              </button>
            ))}
          </div>
        )}
      </div>
      <ReactTimePicker
        name={field.name}
        id={field.id || field.name}
        value={normalizeTimeValue(value) || null}
        onChange={handleChange}
        format={format}
        locale={field.locale || "en-US"}
        maxDetail={showSeconds ? "second" : "minute"}
        required={Boolean(field.required)}
        disabled={isLocked}
        minTime={field.minTime}
        maxTime={field.maxTime}
        disableClock={Boolean(field.disableClock)}
        openClockOnFocus={false}
        clearIcon={
          isLocked || field.clearable === false ? null : <X size={14} />
        }
        clockIcon={<Clock3 size={16} />}
        nativeInputAriaLabel={label}
        hourAriaLabel={`${label} hours`}
        minuteAriaLabel={`${label} minutes`}
        secondAriaLabel={`${label} seconds`}
        amPmAriaLabel={`${label} AM/PM`}
        clearAriaLabel={`Clear ${label}`}
        clockAriaLabel={`Open ${label} clock`}
        className={getFormInputClass(
          error,
          [
            "module-time-picker",
            error ? "module-time-picker--error" : "",
            isDisabled ? "module-time-picker--disabled" : "",
            isReadOnly ? "module-time-picker--readonly" : "",
            className,
          ]
            .filter(Boolean)
            .join(" "),
        )}
      />
      {error && <ValidationError error={error} />}
    </div>
  );
}

export default TimePicker;
