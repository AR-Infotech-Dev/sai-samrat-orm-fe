import { useAuth } from '@/auth/components/AuthProvider';

const STATUS = {
  running: {
    label: 'Running',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    strip: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    pulse: true
  },
  paused: {
    label: 'Paused',
    chip: 'border-slate-300 bg-slate-100 text-slate-700',
    strip: 'bg-slate-400',
    dot: 'bg-slate-500'
  }
};

const QC = {
  pending: {
    label: 'Awaiting approval',
    cls: 'border-blue-200 bg-blue-50 text-blue-700'
  },
  approved: {
    label: 'Approved',
    cls: 'border-emerald-700 bg-emerald-700 text-white'
  },
  rejected: { label: 'Rejected', cls: 'border-red-700 bg-red-700 text-white' }
};

const formatGrids = v => {
  const n = Number(v);
  return Number.isFinite(n) ? new Intl.NumberFormat('en-IN').format(n) : '–';
};
// const formatShift = (s = '') =>
//   s.replace(/\b0(\d:)/g, '$1').replace(' - ', ' – ');

function Chip ({ className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 ${className}`}
    >
      {children}
    </span>
  );
}

function ReadingRail ({ readings = [], expected }) {
  const fails = readings.filter(r => r === 'fail').length;
  const upcoming = Math.max(0, (expected ?? 0) - readings.length);
  const summary = readings.length
    ? `${readings.length} reading${
        readings.length > 1 ? 's' : ''
      } · ${fails} with deviations`
    : 'No readings yet';

  return (
    <div className='mt-3'>
      <div
        role='img'
        aria-label={`${summary}${upcoming ? `, ${upcoming} upcoming` : ''}`}
        className='flex flex-wrap items-center gap-1.5'
      >
        {readings.map((r, i) => (
          <span
            key={i}
            className={`size-2.5 rounded-full ${
              r === 'fail' ? 'bg-red-600' : 'bg-emerald-500'
            }`}
          />
        ))}
        {Array.from({ length: upcoming }).map((_, i) => (
          <span
            key={`u${i}`}
            className='size-2.5 rounded-full border border-dashed border-slate-400'
          />
        ))}
      </div>
      <p
        className={`mt-1 text-xs ${
          fails ? 'font-medium text-red-700' : 'text-slate-600'
        }`}
      >
        {summary}
      </p>
    </div>
  );
}

// Keeps a button click from opening the card or starting a drag.
const stop = e => e.stopPropagation();

function BatchCard ({
  row,
  onOpen,
  dragHandleProps = {},
  style,
  isDragging = false,
  readings,
  expectedReadings,
  onEnterReading,
  onStartDowntime,
  onCloseBatch,
  onQcApproval,
  variant = 'full'
}) {
  const { authSession } = useAuth() || {};
  const user = authSession?.user || null
  const key = (row.production_status || '').toLowerCase();
  const status = STATUS[key] ?? {
    label: key || 'Unknown',
    chip: 'border-slate-300 bg-slate-100 text-slate-700',
    strip: 'bg-slate-400',
    dot: 'bg-slate-500'
  };
  const qcKey =
    { none: 'pending', passed: 'approved', failed: 'rejected' }[
      row.qc_status
    ] || row.qc_status;
  const qc = key === 'completed' ? QC[qcKey] : null;
  const isRunning = key === 'running';
  // const draggable = Object.keys(dragHandleProps).length > 0;
  const { onKeyDown: onDragKeyDown, ...cardDragProps } = dragHandleProps;
  const handleCardKeyDown = event => {
    onDragKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (!onOpen || event.target !== event.currentTarget) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen?.();
    }
  };
  const date = row.production_date
    ? new Date(row.production_date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : '';

  const base = `relative overflow-hidden rounded-xl border bg-white transition-shadow ${
    isDragging
      ? 'border-orange-300 shadow-lg ring-2 ring-orange-200'
      : 'border-slate-200'
  } ${onOpen ? 'cursor-pointer' : ''}`;

  /* ---------- compact ---------- */
  if (variant === 'compact') {
    return (
      <article
        style={style}
        aria-label={`Batch ${row.batch_number}`}
        className={`${base} px-3 py-2.5`}
        onClick={onOpen}
        {...dragHandleProps}
      >
        <h3 className='font-[family-name:var(--font-display)] text-base font-bold text-slate-800'>
          {row.batch_number}
        </h3>
        <div className='mt-1.5 flex flex-wrap gap-1.5'>
          <Chip className='border-transparent bg-blue-50 text-blue-700'>
            {row.machine_id}
          </Chip>
          <Chip className='border-transparent bg-orange-50 text-orange-700'>
            {row.part_id}
          </Chip>
        </div>
        <p className='mt-1 text-xs text-slate-600'>
          {date} · {row.shift_id}
        </p>
      </article>
    );
  }

  return (
    <article
      style={style}
      aria-label={`Batch ${row.batch_number}`}
      className={`border bg-white border-slate-200 p-3 rounded-sm border-solid`}
      onClick={onOpen}
      onKeyDown={handleCardKeyDown}
      {...dragHandleProps}
      {...cardDragProps}
    >
      <div className='flex items-center justify-between gap-2'>
        <h3 className='text-slate-800 text-[12px] font-bold'>
          {' '}
          {row.batch_number}{' '}
        </h3>
        <Chip className={`${status.chip} capitalize`}>
          <span
            aria-hidden
            className={`size-2 ${status.dot} ${
              status.pulse ? 'animate-pulse motion-reduce:animate-none' : ''
            }`}
          />
          {status.label}
        </Chip>
      </div>

      <div className='mt-2 flex flex-wrap gap-1.5'>
        <Chip className='border-transparent bg-blue-50 text-blue-700'>
          {row.machine_id}
        </Chip>
        <Chip className='border-transparent bg-orange-50 text-orange-700'>
          {row.part_id}
        </Chip>
        {qc && <Chip className={qc.cls}>QC: {qc.label}</Chip>}
      </div>

      <p className='mt-2 text-xs text-slate-600'>
        <span className='font-medium'>{row.shift_id} · Target </span>
        <b className='font-semibold text-slate-800'>
          {formatGrids(row.target_quantity)}
        </b>{' '}
        {row.casting_type}s
      </p>

      {readings !== undefined && (
        <ReadingRail readings={readings} expected={expectedReadings} />
      )}

      <div
        className='mt-3 flex flex-wrap gap-2'
        onClick={stop}
        onPointerDown={stop}
        onKeyDown={stop}
      >
        <button
          type='button'
          onClick={onEnterReading}
          disabled={!onEnterReading}
          className='h-6 text-white flex-1 rounded-sm bg-orange-400 px-2 text-sm font-semibold text-slate-900 hover:bg-orange-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 md:h-6'
        >
          {(key === 'completed') || (['super_admin', 'admin'].includes(user.role_slug) )  ? 'Readings' : 'Enter reading'}
        </button>
        {onStartDowntime && isRunning && (
          <button
            type='button'
            onClick={onStartDowntime}
            className='ml-2 h-6 rounded-sm bg-slate-300! text-slate-700! px-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 md:h-6'
          >
            Start downtime
          </button>
        )}
        {onCloseBatch && ['running', 'paused'].includes(key) && (
          <button
            type='button'
            onClick={onCloseBatch}
            className='h-6 rounded-sm border border-orange-200 bg-orange-50 px-2 text-xs font-medium text-orange-700'
          >
            Close batch
          </button>
        )}
        {onQcApproval && key === 'completed' && (
          <button
            type='button'
            onClick={onQcApproval}
            className='h-6 rounded-sm border border-emerald-200 bg-emerald-50 px-2 text-xs font-medium text-emerald-700'
          >
            QC {qcKey === 'pending' ? 'approval' : 'decision'}
          </button>
        )}
      </div>
    </article>
  );
}

export default BatchCard;
