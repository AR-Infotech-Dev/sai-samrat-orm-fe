import { ClipboardCheck } from 'lucide-react';
import Input from '@formInputs/Input';
import TimePicker from '@formInputs/TimePicker';
import TextArea from '@formInputs/TextArea';
import ReadingValuesTable from './ReadingValuesTable';
import { READING_LABELS } from '../data/castingReadings.config';

export default function CastingReadingForm ({
  context,
  formData,
  parameters,
  errors,
  onChange,
  onValueChange,
  onTypeChange,
  disabled
}) {
  return (
    <div className='space-y-3'>
      <div>
        <h3 className='flex items-center gap-2 text-sm font-semibold text-slate-800'>
          <span className='grid place-items-center rounded-lg text-slate-500'>
            <ClipboardCheck size={14} />
          </span>
          {READING_LABELS[formData.check_type]} Reading
        </h3>
        <p className='mt-1 text-xs text-slate-500'>
          Parameters and limits from saved batch standards
        </p>
      </div>
      {context.allowed_reading_types.length > 1 && (
        <div className='flex gap-2'>
          {context.allowed_reading_types.map(type => (
            <button
              type='button'
              key={type}
              disabled={disabled}
              onClick={() => onTypeChange(type)}
              className={`rounded border px-3 py-1 text-xs ${
                formData.check_type === type
                  ? 'border-orange-300 bg-orange-50 text-orange-700'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              {READING_LABELS[type]}
            </button>
          ))}
        </div>
      )}
      {errors.reading_at && (
        <p role='alert' className='text-xs text-red-600'>
          {errors.reading_at}
        </p>
      )}
      {parameters.length ? (
        <ReadingValuesTable
          parameters={parameters}
          values={formData.values}
          errors={errors}
          onChange={onValueChange}
          disabled={disabled}
        />
      ) : (
        <p className='rounded border border-slate-200 p-4 text-sm text-slate-500'>
          No {READING_LABELS[formData.check_type]} parameters are configured in
          this batch's saved standards.
        </p>
      )}
      {errors.values && (
        <p role='alert' className='text-xs text-red-600'>
          {errors.values}
        </p>
      )}
      <TextArea
        field={{
          name: 'remarks',
          label: 'Remarks',
          placeholder: 'Enter remarks (optional)',
          disabled
        }}
        value={formData.remarks}
        onChange={onChange}
        error={errors.remarks}
      />

      <div className='grid min-w-0 grid-cols-1 gap-2.5 rounded-sm border border-slate-200 bg-slate-50/60 p-2.5 sm:grid-cols-3'>
        <Input
          field={{
            name: 'date',
            label: 'Reading Date',
            type: 'date',
            required: true,
            disabled
          }}
          value={formData.date}
          onChange={onChange}
        />
        <TimePicker
          field={{
            name: 'time',
            label: 'Reading Time',
            required: true,
            hourFormat: 12,
            allowFormatSwitch: false,
            disabled
          }}
          value={formData.time}
          onChange={onChange}
        />
        <Input
          field={{
            name: 'recorded_by',
            label: 'Recorded By',
            type: 'text',
            readOnly: true
          }}
          value={context.viewer?.name || '—'}
        />
      </div>
      <p className='text-[11px] text-slate-400'>
        Tab: next value · Previous readings are available in the history tab.
      </p>
    </div>
  );
}
