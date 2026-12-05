import {
  X,
  Layers3,
  Factory,
  FlaskConical,
  Building2,
  ClipboardCheck,
  History
} from 'lucide-react';
import FlyoutPanel from '@components/ui/FlyoutPanel';
import ActionButton from '@components/ui/ActionButton';
import CastingReadingForm from './CastingReadingForm';
import CastingReadingHistory from './CastingReadingHistory';
import { useCastingReadings } from '../hooks/useCastingReadings';
import { READING_LABELS } from '../data/castingReadings.config';
import { BatchReadingDetails } from './BatchReadingDetails';

const detailIcons = {
  'Batch Details': Layers3,
  'Machine Details': Factory,
  'Material Details': FlaskConical,
  'Vendor Details': Building2
};

export function DetailIcon ({ title }) {
  const Icon = detailIcons[title] || Layers3;
  return <Icon size={14} strokeWidth={1.7} />;
}
export default function CastingReadingsFlyout ({ isOpen, batch, onClose }) {
  const readings = useCastingReadings({
    isOpen,
    batchId: batch?.batch_id,
    onClose
  });
  const { context, loading, saving, error, tab } = readings;
  const canAdd = Boolean(context?.allowed_reading_types.length);
  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={readings.handleClose}
      title='Batch Readings'
      subtitle={batch?.batch_number || ''}
      panelClassName='!w-[940px] max-w-full'
      loading={loading && !context}
      closeButton={
        <button
          type='button'
          className='flyout-close'
          aria-label='Close readings'
          disabled={saving}
          onClick={readings.handleClose}
        >
          <X size={18} />
        </button>
      }
      footer={
        <div className='flex w-full flex-wrap items-center justify-end gap-2'>
          <ActionButton
            type='button'
            variant='flyoutSecondary'
            disabled={saving}
            onClick={readings.handleClose}
          >
            Close
          </ActionButton>
          {canAdd && tab === 'add' && (
            <ActionButton
              type='button'
              variant='flyoutPrimary'
              disabled={saving || loading || !readings.parameters.length}
              onClick={readings.handleSave}
            >
              {saving
                ? 'Saving…'
                : `Save ${
                    READING_LABELS[readings.formData.check_type]
                  } Reading`}
            </ActionButton>
          )}
        </div>
      }
    >
      {error && (
        <div
          role='alert'
          className='m-4 rounded border border-red-200 bg-red-50 p-3 text-xs text-red-700'
        >
          {error}
          <ActionButton
            type='button'
            onClick={readings.handleRefresh}
            disabled={loading}
          >
            Retry
          </ActionButton>
        </div>
      )}
      {context && (
        <div className='grid min-w-0 grid-cols-1 lg:grid-cols-3'>
          <aside className='hidden min-w-0 border-r border-slate-200 bg-slate-50 p-3 lg:block'>
            <BatchReadingDetails context={context} />
          </aside>
          <details className='min-w-0 border-b border-slate-200 bg-slate-50 p-4 lg:hidden'>
            <summary className='mb-4 cursor-pointer text-sm font-semibold lg:hidden'>
              Batch, Machine, Material & Vendor Details
            </summary>
            <BatchReadingDetails context={context} />
          </details>
          <div className='min-w-0 p-3 lg:col-span-2 lg:p-3'>
            {canAdd && (
              <div
                className='mb-3 inline-flex max-w-full flex-wrap gap-1 rounded-lg pb-2'
                role='tablist'
                aria-label='Batch readings'
              >
                <button
                  type='button'
                  role='tab'
                  aria-selected={tab === 'add'}
                  disabled={saving}
                  className={`inline-flex items-center gap-1.5 h-[30px] text-[13px]! rounded-sm px-1 py-1 font-medium transition-colors ${
                    tab === 'add'
                      ? 'bg-orange-400 text-white shadow-sm'
                      : 'text-slate-500 hover:bg-white/70 hover:text-slate-700'
                  }`}
                  onClick={() => readings.handleTabChange('add')}
                >
                  <ClipboardCheck size={13} />
                  Add Reading
                </button>
                <button
                  type='button'
                  role='tab'
                  aria-selected={tab === 'history'}
                  disabled={saving}
                  className={`inline-flex items-center gap-1.5 h-[30px] text-[13px]! rounded-sm px-2.5 py-1.5 font-medium transition-colors ${
                    tab === 'history'
                      ? 'bg-orange-400 text-white shadow-sm'
                      : 'text-slate-500 hover:bg-white/70 hover:text-slate-700'
                  }`}
                  onClick={() => readings.handleTabChange('history')}
                >
                  <History size={13} /> Previous Readings (
                  {context.pagination.total})
                </button>
              </div>
            )}
            {canAdd && tab === 'add' ? (
              <CastingReadingForm
                context={context}
                formData={readings.formData}
                parameters={readings.parameters}
                errors={readings.errors}
                onChange={readings.handleChange}
                onValueChange={readings.handleValueChange}
                onTypeChange={readings.handleTypeChange}
                disabled={saving || loading}
              />
            ) : (
              <CastingReadingHistory
                canAdd = {canAdd}
                history={context.history}
                pagination={context.pagination}
                selectedReading={readings.selectedReading}
                onView={readings.handleView}
                onLoadMore={readings.handleLoadMore}
                loading={loading}
              />
            )}
          </div>
        </div>
      )}
    </FlyoutPanel>
  );
}
