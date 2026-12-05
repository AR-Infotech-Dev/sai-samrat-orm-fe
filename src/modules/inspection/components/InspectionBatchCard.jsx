import {
  ClipboardList,
  Factory,
  Package,
  Clock3,
  ArrowUpRight,
  Target
} from 'lucide-react';
import ActionButton from '@components/ui/ActionButton';

export default function InspectionBatchCard ({ batch, onReadings }) {
  return (
    <article className='group min-w-0 rounded-md border border-slate-200 bg-white transition-colors hover:border-slate-300'>
      <div className='flex items-start justify-between gap-2 px-3 pt-2.5'>
        <div className='flex min-w-0 items-center gap-2'>
          <span className='grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500'>
            <ClipboardList size={17} />
          </span>
          <div className='min-w-0'>
            <h4 className='break-words text-[13px] font-semibold tracking-tight text-slate-900'>
              {batch.batch_number || `Batch #${batch.batch_id}`}
            </h4>
            <p className='mt-0.5 flex items-center gap-1.5 text-xs text-slate-500'>
              <Factory size={12} />
              {batch.machine_code || '—'}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-1.5 py-0.5 text-[11px] font-medium capitalize ${
            batch.production_status === 'paused'
              ? 'border-amber-100 bg-amber-50 text-amber-800'
              : 'border-emerald-100 bg-emerald-50 text-emerald-700'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              batch.production_status === 'paused'
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          {batch.production_status}
        </span>
      </div>
      <div className='mx-3 my-2 flex items-start gap-1.5 rounded-md bg-slate-50 px-2 py-1.5'>
        <Package size={15} className='mt-0.5 shrink-0 text-slate-400' />
        <div className='min-w-0'>
          <p className='text-[10px] font-medium uppercase tracking-wider text-slate-400'>
            Part
          </p>
          <p className='mt-0.5 break-words text-[13px] font-medium text-slate-800'>
            {batch.part_name || '—'}
          </p>
        </div>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-3 py-2'>
        <dl className='flex min-w-0 flex-wrap gap-x-4 gap-y-1'>
          <div>
            <dt className='flex items-center gap-1 text-[10px] text-slate-400'>
              <Clock3 size={11} />
              Shift
            </dt>
            <dd className='mt-0.5 text-xs font-medium text-slate-700'>
              {batch.shift_name || '—'}
            </dd>
          </div>
          <div>
            <dt className='flex items-center gap-1 text-[10px] text-slate-400'>
              <Target size={11} />
              Target Qty
            </dt>
            <dd className='mt-0.5 text-[13px] font-semibold tabular-nums text-slate-800'>
              {batch.target_quantity ?? '—'}
            </dd>
          </div>
        </dl>
        <ActionButton
          type='button'
          variant='primary'
          className='!gap-1.5 !rounded-md !px-2.5 !py-1.5 !text-xs'
          onClick={() => onReadings(batch)}
        >
          Readings
          <ArrowUpRight size={14} />
        </ActionButton>
      </div>
    </article>
  );
}
