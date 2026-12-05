import { ClipboardCheck, Search, AlertCircle, Factory } from 'lucide-react';
import InspectionBatchCard from './InspectionBatchCard';

export default function InspectionResults ({
  ready,
  loading,
  error,
  rows,
  onReadings
}) {
  return (
    <section className='mx-1 mb-3 mt-3 space-y-2.5 h-full bg-[#f8fafc]'>
      {error && (
        <div
          role='alert'
          className='flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700'
        >
          <AlertCircle size={16} className='mt-0.5 shrink-0' />
          {error}
        </div>
      )}
      {ready && !loading && rows.length > 0 && (
        <div className='flex items-center justify-between gap-2'>
          <div className='flex items-center gap-2'>
            <ClipboardCheck size={16} className='text-slate-500' />
            <h3 className='text-[13px] font-semibold text-slate-800'>
              Active Batches
            </h3>
            <span className='rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] tabular-nums text-slate-500'>
              {rows.length}
            </span>
          </div>
          <p className='hidden text-xs text-slate-400 sm:block'>
            Choose a batch to record or review readings
          </p>
        </div>
      )}
      {!ready ? (
        <div className='flex flex-col items-center rounded-md border border-dashed border-slate-200 bg-white px-3 py-6 text-center'>
          <span className='mb-2 grid h-8 w-8 place-items-center rounded-lg border border-slate-100 bg-slate-50 text-slate-400'>
            <ClipboardCheck size={18} strokeWidth={1.5} />
          </span>
          <h3 className='text-sm font-semibold text-slate-700'>
            Find your production batch
          </h3>
          <p className='mt-2 max-w-md text-xs leading-relaxed text-slate-500'>
            Select Date, Shift, Department and Machine to find production
            batches.
          </p>
          <div className='mt-3 flex flex-wrap justify-center gap-2'>
            {['Date', 'Shift', 'Department', 'Machine'].map((label, index) => (
              <span
                key={label}
                className='inline-flex items-center gap-1.5 rounded-md bg-slate-50 px-2 py-1 text-[11px] text-slate-500'
              >
                <span className='grid h-4 w-4 place-items-center rounded border border-slate-200 bg-white text-[9px]'>
                  {index + 1}
                </span>
                {label}
              </span>
            ))}
          </div>
        </div>
      ) : loading ? (
        <div
          className='grid grid-cols-1 gap-2.5 xl:grid-cols-3'
          aria-live='polite'
        >
          <span className='sr-only'>Finding production batches…</span>
          {[0, 1].map(index => (
            <div
              key={index}
              className='animate-pulse rounded-md border border-slate-200 bg-white p-3'
            >
              <div className='h-4 w-2/3 rounded bg-slate-100' />
              <div className='my-3 h-8 rounded bg-slate-50' />
              <div className='h-6 w-24 rounded bg-slate-100' />
            </div>
          ))}
        </div>
      ) : !rows.length && !error ? (
        <div className='flex flex-col items-center rounded-md border border-slate-200 bg-white px-3 py-6 text-center'>
          <Search size={18} strokeWidth={1.5} className='mb-4 text-slate-400' />
          <h3 className='text-sm font-semibold text-slate-700'>
            No active production batch matches this selection.
          </h3>
          <p className='mt-2 text-xs text-slate-500'>
            Check the production date, shift and machine selection.
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-2.5 xl:grid-cols-3'>
          {rows.map(batch => (
            <InspectionBatchCard
              key={batch.batch_id}
              batch={batch}
              onReadings={onReadings}
            />
          ))}
        </div>
      )}
    </section>
  );
}
