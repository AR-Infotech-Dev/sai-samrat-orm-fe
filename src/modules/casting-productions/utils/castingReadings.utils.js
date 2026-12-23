import { normalizeTimeValue } from '@utils/timePicker';

export const parametersForType = (standards, type) =>
  (standards || []).filter(row => row.check_type === type);

export function initialReading (type, standards, now = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  // console.log('type : ',type);
  return {
    check_type: type,
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}:00`,
    remarks: '',
    values: Object.fromEntries(
      parametersForType(standards, type).map(row => [row.parameter_id, ''])
    )
  };
}
export function readingResult (parameter, value) {
  if (value == null || String(value).trim() === '')
    return { key: 'not_recorded', label: 'Not entered' };
  if (parameter.input_type === 'ok_not_ok')
    return value === parameter.expected_result
      ? { key: 'within_limits', label: 'Within limit' }
      : { key: 'deviation', label: 'Deviation' };
  if (
    !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(value).trim()) ||
    !Number.isFinite(Number(value))
  )
    return { key: 'invalid', label: 'Invalid number' };
  if (
    parameter.min_value != null &&
    Number(value) < Number(parameter.min_value)
  )
    return { key: 'low', label: 'Low' };
  if (
    parameter.max_value != null &&
    Number(value) > Number(parameter.max_value)
  )
    return { key: 'high', label: 'High' };
  return { key: 'within_limits', label: 'Within limit' };
}
export const parameterStandard = parameter =>
  parameter.input_type === 'ok_not_ok'
    ? parameter.expected_result === 'not_ok'
      ? 'Not OK'
      : 'OK'
    : `${parameter.min_value ?? '—'} – ${parameter.max_value ?? '—'}`;
export function buildReadingPayload (formData, parameters) {
  const errors = {};
  const time = normalizeTimeValue(formData.time);
  if (!formData.date || !time)
    errors.reading_at = 'Enter a reading date and time';
  let entered = 0;
  parameters.forEach(parameter => {
    const value = formData.values[parameter.parameter_id];
    const result = readingResult(parameter, value);
    if (result.key !== 'not_recorded') entered++;
    if (result.key === 'not_recorded' && parameter.is_required !== false)
      errors[`values.${parameter.parameter_id}`] = 'Required';
    if (
      result.key === 'invalid' ||
      (parameter.input_type === 'ok_not_ok' &&
        result.key !== 'not_recorded' &&
        !['ok', 'not_ok'].includes(value))
    )
      errors[`values.${parameter.parameter_id}`] = 'Enter a valid value';
  });
  if (!entered) errors.values = 'Enter at least one reading';
  return {
    errors,
    payload: {
      check_type: formData.check_type,
      reading_at: `${formData.date} ${time}`,
      remarks: formData.remarks,
      values: parameters.map(parameter => ({
        parameter_id: parameter.parameter_id,
        value: formData.values[parameter.parameter_id] ?? ''
      }))
    }
  };
}
export const displayReadingDate = value =>
  value
    ? new Date(String(value).replace(' ', 'T')).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    : '—';
