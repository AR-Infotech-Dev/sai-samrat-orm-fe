import { RefreshCw, CheckCircle2, Clock3 } from 'lucide-react';
import Input from '@formInputs/Input';
import SmartSelectInput from '@formInputs/smartSelectInput';
import ActionButton from '@components/ui/ActionButton';
import { inspectionSelectConfig } from '../data/inspection.config';

export default function InspectionFilters ({
  filters,
  ready,
  loading,
  onChange,
  onShiftObject,
  onRefresh
}) {
  const selected = Object.values(filters).filter(Boolean).length;
  return (
    <div className='border border-slate-200 bg-white'>
      <div className='grid min-w-0 grid-cols-1 items-end gap-2.5 p-2 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_auto]'>
        <Input
          field={{
            name: 'production_date',
            label: 'Production Date',
            type: 'date',
            required: true
          }}
          value={filters.production_date}
          onChange={({ target }) => onChange(target.name, target.value)}
        />
        {[
          { entity: 'shifts', name: 'shift_id', label: 'Shift' },
          { entity: 'departments', name: 'department_id', label: 'Department' },
          { entity: 'machines', name: 'machine_id', label: 'Machine' }
        ].map(field => (
          <SmartSelectInput
            key={field.name}
            field={{
              name: field.name,
              label: field.label,
              required: true,
              disabled: field.entity === 'machines' && !filters.department_id
            }}
            value={filters[field.name]}
            config={inspectionSelectConfig(field.entity, filters.department_id)}
            onSelect={value => onChange(field.name, value)}
            onObjectSelect={
              field.entity === 'shifts' ? onShiftObject : undefined
            }
          />
        ))}
        <ActionButton
          type='button'
          className='!min-h-8 !justify-center !gap-1.5 !px-2.5 !py-1 !text-xs disabled:opacity-40 sm:col-span-2 xl:col-span-1'
          disabled={!ready || loading}
          onClick={onRefresh}
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Loading…' : 'Refresh batches'}
        </ActionButton>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-2.5 py-1.5 text-[11px] text-slate-500'>
        <p className='flex items-start gap-1.5'>
          <Clock3 size={12} className='mt-0.5 shrink-0' />
          Production date is the shift's start date. Running and paused batches
          are shown.
        </p>
        <span
          className={`inline-flex items-center gap-1 whitespace-nowrap ${
            ready ? 'text-emerald-700' : 'text-slate-400'
          }`}
        >
          {ready && <CheckCircle2 size={12} />}
          {ready ? 'Ready to inspect' : `${selected} of 4 selected`}
        </span>
      </div>
    </div>
  );
}
