import { Eye, History } from 'lucide-react';
import ActionButton from '@components/ui/ActionButton';
import ReadingValuesTable from './ReadingValuesTable';
import { READING_LABELS } from '../data/castingReadings.config';
import { displayReadingDate } from '../utils/castingReadings.utils';

export default function CastingReadingHistory ({
  canAdd,
  history,
  pagination,
  selectedReading,
  onView,
  onLoadMore,
  loading
}) {
  return (
    <div className='space-y-3'>
      <div>
        <h3 className='flex items-center gap-2 text-sm font-semibold text-slate-800'>
          {canAdd && <History size={14} className='text-slate-500' />}
          {canAdd && 'Previous'} Readings{' '}
          <span className='text-xs font-normal text-slate-500'>
            ({pagination.total})
          </span>
        </h3>
        <p className='mt-1 text-xs text-slate-500'>
          All Production and QC readings for this batch
        </p>
      </div>
      {selectedReading && (
        <section
          className='space-y-2 rounded border border-slate-200 p-2.5'
          aria-label='Selected reading details'
        >
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <div className='text-xs'>
              <strong>{READING_LABELS[selectedReading.check_type]}</strong> ·{' '}
              {displayReadingDate(selectedReading.reading_at)}
              <div className='mt-1 text-slate-500'>
                Recorded by {selectedReading.recorded_by_name || '—'}
              </div>
            </div>
            <ActionButton type='button' onClick={() => onView(null)}>
              Close view
            </ActionButton>
          </div>
          <ReadingValuesTable
            parameters={selectedReading.readings || []}
            readOnly
          />
          {selectedReading.remarks && (
            <p className='whitespace-pre-wrap break-words text-xs text-slate-600'>
              <strong>Remarks:</strong> {selectedReading.remarks}
            </p>
          )}
        </section>
      )}
      {!history.length ? (
        <div className='rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-6 text-center text-sm text-slate-500'>
          No readings recorded yet
        </div>
      ) : (
        <table className='!table !w-full !min-w-0 !table-fixed !border-collapse'>
          <thead className='!static !hidden sm:!table-header-group'>
            <tr className='!table-row !w-auto'>
              {['Date / Time', 'Type', 'Recorded By', 'Deviations', ''].map(
                (label, index) => (
                  <th
                    key={index}
                    className='!static !bg-slate-50 !px-2 !text-left !text-[11px] !text-slate-500'
                  >
                    {label}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className='!block !max-h-none !overflow-visible sm:!table-row-group'>
            {history.map(row => (
              <tr
                key={row.check_id}
                className='!grid !w-full grid-cols-2 border-b border-slate-200 sm:!table-row'
              >
                <td className='!static !block !h-auto !px-2 !py-2 !text-xs !whitespace-normal sm:!table-cell'>
                  {displayReadingDate(row.reading_at)}
                </td>
                <td className='!static !block !h-auto !px-2 !py-2 !text-xs !whitespace-normal sm:!table-cell'>
                  <span className='rounded bg-slate-100 px-2 py-1 text-slate-600'>
                    {READING_LABELS[row.check_type]}
                  </span>
                </td>
                <td className='!static !block !h-auto !px-2 !py-2 !text-xs !break-words !whitespace-normal sm:!table-cell'>
                  {row.recorded_by_name || '—'}
                </td>
                <td
                  className={`!static !block !h-auto !px-2 !py-2 !text-xs !whitespace-normal sm:!table-cell ${
                    row.deviations ? '!text-red-600' : '!text-emerald-700'
                  }`}
                >
                  <span className='mr-1 sm:hidden'>Deviations:</span>
                  {row.deviations}
                </td>
                <td className='!static !col-span-2 !block !h-auto !px-2 !py-1 sm:!table-cell'>
                  <ActionButton type='button' onClick={() => onView(row)}>
                    <span className='inline-flex items-center gap-1.5'>
                      <Eye size={13} /> View
                    </span>
                  </ActionButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {pagination.hasMore && (
        <ActionButton type='button' onClick={onLoadMore} disabled={loading}>
          {loading ? 'Loading…' : 'Load more readings'}
        </ActionButton>
      )}
    </div>
  );
}
