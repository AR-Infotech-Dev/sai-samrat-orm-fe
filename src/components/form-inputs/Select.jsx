import React from 'react'
import DefaultLabel from './DefaultLabel'
import ValidationError from './ValidationError'

const Select = ({ field, value, onChange, error, className = '', ...rest }) => {
  const isLocked = Boolean(field.disabled || field.readOnly)
  const options = Array.isArray(field.options) ? field.options : []
  const isMulti = Boolean(field.multi || field.multiple)
  const selectValue = isMulti
    ? Array.isArray(value)
      ? value.map(String)
      : []
    : value ?? ''

  const handleChange = event => {
    if (!isMulti) {
      onChange?.(event)
      return
    }

    onChange?.({
      target: {
        name: field.name,
        value: Array.from(event.target.selectedOptions).map(
          option => option.value
        )
      }
    })
  }

  return (
    <div className='flex flex-col gap-1'>
      <DefaultLabel label={field.label} required={field.required} />
      <select
        name={field.name}
        value={selectValue}
        onChange={handleChange}
        disabled={isLocked}
        multiple={isMulti}
        size={isMulti ? Math.min(Math.max(options.length, 2), 5) : undefined}
        className={`border border-gray-300 text-gray-700 bg-white px-3 py-1.5 rounded text-sm focus:outline-none focus:ring-2 focus:ring-purple-100 disabled:cursor-not-allowed disabled:opacity-70 ${className}`}
        {...rest}
      >
        {!isMulti && (
          <option value=''>
            {field.placeholder || `Select ${field.label}`}
          </option>
        )}
        {options.map((opt, index) => (
          <option
            key={opt.key || `${field.name}-${opt.value}-${index}`}
            value={opt.value}
          >
            {opt.label}
          </option>
        ))}
      </select>
      {error && <ValidationError error={error} />}
    </div>
  )
}

export default Select
