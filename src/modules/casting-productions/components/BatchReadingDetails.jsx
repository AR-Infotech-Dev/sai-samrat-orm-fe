import { READING_DETAIL_GROUPS } from '../data/castingReadings.config';
import { DetailIcon } from './CastingReadingsFlyout';

export const MachineDetails = ({ details }) => {
  return (
    <>
      <section
        key={details.title}
        className='mb-1 rounded-md border border-blue-200 bg-blue-50 p-2'
      >
        {/* Machine Details */}
        <div className='flex items-start gap-2'>
          {/* Icon */}
          <span className='grid h-8 w-8 shrink-0 place-items-center rounded-md bg-blue-100 text-blue-600'>
            <DetailIcon title='Machine Details' />
          </span>

          {/* Machine Information */}
          <div className='min-w-0 flex-1'>
            <div className='flex items-center justify-between gap-2'>
              <span className='text-[10px] font-semibold uppercase leading-none text-slate-500'>
                Machine
              </span>

              {/* Status */}
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize
            ${
              details?.machine?.machine_status?.toLowerCase() === 'working'
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-slate-200 text-slate-600'
            }`}
              >
                {details?.machine?.machine_status}
              </span>
            </div>

            <h3 className='mt-0.5 truncate text-[13px] font-semibold leading-tight text-slate-900'>
              {details?.machine?.machine_name ?? '—'}
            </h3>

            <p className='text-[11px] leading-tight text-slate-500'>
              {details?.machine?.machine_code ?? '—'}
            </p>
          </div>
        </div>

        {/* Capacity */}
        <div className='mt-1.5 flex items-center gap-3 border-t border-blue-200/70 pt-1.5'>
          <span className='text-[10px] font-semibold uppercase text-slate-500'>
            Capacity
          </span>

          <span className='text-[12px] font-semibold tabular-nums text-slate-800'>
            {details?.machine?.production_capacity ?? '—'}{' '}
            {details?.machine?.capacity_unit} /{' '}
            {details?.machine?.capacity_basis_hours ?? '—'} hrs
          </span>
        </div>
      </section>
    </>
  );
};
export const BatchDetails = ({ details }) => {
  return (
    <>
      <>
        <section className='mb-1 rounded-lg border border-orange-200 border-t-2 border-t-orange-500 bg-orange-50/60 p-2'>
          {/* Batch Header */}
          <div className='flex items-start gap-2'>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-md bg-orange-100 text-orange-500'>
              <DetailIcon title='Batch Details' />
            </span>

            <div className='min-w-0 flex-1'>
              <h3 className='truncate text-[15px] font-bold leading-tight text-slate-900'>
                {details.part?.part_code ?? '—'}
              </h3>

              <p className='text-[11px] font-medium text-slate-500'>
                Batch {details.batch?.batch_number ?? '—'}
              </p>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                details.batch?.production_status === 'running'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {details.batch?.production_status ?? '—'}
            </span>
          </div>

          {/* Specifications */}
          <div className='mt-2 flex items-center gap-2 rounded-md border border-slate-200 bg-white p-2 shadow-sm'>
            {/* <span className='shrink-0 text-slate-500'>
              <ClipboardCheck size={16} />
            </span> */}

            <div className='min-w-0'>
              <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
                Specifications
              </p>

              <p className='text-[11px] font-semibold leading-tight text-slate-800'>
                {details.part?.physical_specifications ?? '—'}
              </p>
            </div>
          </div>

          {/* Production Date & Target Quantity */}
          <div className='mt-2 grid grid-cols-2 divide-x divide-orange-200/80 border-t border-orange-200/70 px-1 pt-2'>
            <div>
              <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
                Production Date
              </p>

              <p className='text-[13px] font-bold text-slate-800'>
                {details.batch?.production_date
                  ? new Date(
                      `${details.batch.production_date}T00:00:00`
                    ).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })
                  : '—'}
              </p>
            </div>

            <div className='pl-4'>
              <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
                Target Quantity
              </p>

              <p className='text-[14px] font-bold tabular-nums text-orange-500'>
                {details.batch?.target_quantity != null
                  ? Number(details.batch.target_quantity).toLocaleString(
                      'en-IN'
                    )
                  : '—'}{' '}
                pcs
              </p>
            </div>
          </div>

          {/* Shift */}
          <div className='mt-1.5 border-t border-orange-200/70 px-1 pt-1.5'>
            <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
              Shift
            </p>

            <div className='flex flex-wrap items-center gap-2'>
              <p className='text-[12px] font-bold tabular-nums text-slate-800'>
                {details.shift?.start_time ?? '—'} →{' '}
                {details.shift?.end_time ?? '—'}
              </p>

              {details.shift?.start_time?.includes('PM') &&
                details.shift?.end_time?.includes('AM') && (
                  <span className='rounded-md bg-slate-200/80 px-2 py-0.5 text-[9px] font-medium text-slate-600'>
                    Ends next day
                  </span>
                )}
            </div>
          </div>

          {/* Operator */}
          <div className='mt-1.5 border-t border-orange-200/70 px-1 pt-1.5'>
            <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
              Operator
            </p>

            <p className='text-[13px] font-bold leading-tight text-slate-800'>
              {details.operator?.name ?? '—'}
            </p>
          </div>
        </section>
      </>
    </>
  );
};
export const VendorDetails = ({ details }) => {
  return (
    <>
      <section className='mb-1 rounded-lg border border-teal-200 bg-teal-50 p-2'>
        {/* Vendor Details */}
        <div className='flex items-start gap-2'>
          {/* Icon */}
          <span className='grid h-8 w-8 shrink-0 place-items-center rounded-md bg-teal-100 text-teal-600'>
            <DetailIcon title='Vendor Details' />
          </span>

          {/* Vendor Information */}
          <div className='min-w-0 flex-1'>
            <span className='text-[10px] font-semibold uppercase leading-none text-slate-500'>
              Vendor
            </span>

            <h3 className='truncate text-[13px] font-bold leading-tight text-slate-900'>
              {details.vendor?.vendor_name ?? '—'}
            </h3>

            <p className='text-[11px] leading-tight text-slate-500'>
              Contact /{' '}
              <span className='font-medium text-slate-700'>
                {details.vendor?.contact_person ?? '—'}
              </span>
            </p>
          </div>
        </div>
      </section>
    </>
  );
};
export const MaterialDetails = ({ details }) => {
  return (
    <>
      <section className='mb-1 rounded-lg border border-violet-200 bg-violet-50 p-2'>
        {/* Material Header */}
        <div className='flex items-start gap-2'>
          <span className='grid h-8 w-8 shrink-0 place-items-center rounded-md bg-violet-100 text-violet-600'>
            <DetailIcon title='Material Details' />
          </span>

          <div className='min-w-0 flex-1'>
            <span className='text-[10px] font-semibold uppercase leading-none text-slate-500'>
              Material
            </span>

            <h3 className='truncate text-[13px] font-bold leading-tight text-slate-900'>
              {details.material?.material_name ?? '—'}
            </h3>

            <p className='text-[11px] font-medium leading-tight text-slate-500'>
              {details.material?.material_code ?? '—'}
            </p>
          </div>
        </div>

        {/* Alloy & Composition */}
        <div className='mt-1.5 grid grid-cols-2 divide-x divide-violet-200 border-t border-violet-200/70 px-1 pt-1.5'>
          <div className='pr-2'>
            <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
              Alloy
            </p>

            <p className='text-[12px] font-bold leading-tight text-slate-800'>
              {details.material?.alloy_type ?? '—'}
            </p>
          </div>

          <div className='pl-3'>
            <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
              Composition
            </p>

            <p className='text-[12px] font-bold leading-tight text-slate-800'>
              {details.material?.composition ?? '—'}
            </p>
          </div>
        </div>
        <div className='mt-1.5 grid grid-cols-2 divide-x divide-violet-200 border-t border-violet-200/70 px-1 pt-1.5'>
          <div className='pr-2'>
            <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
              Unit
            </p>

            <p className='text-[12px] font-bold leading-tight text-slate-800'>
              {details.material?.unit?.toLowerCase() ?? '—'}
            </p>
          </div>

          <div className='pl-3'>
            <p className='text-[10px] font-semibold uppercase leading-tight text-slate-500'>
              Colour Code
            </p>

            <p className='text-[12px] font-bold leading-tight flex gap-2 items-center text-slate-800'>
              {details.material?.colour_code ?? '—'}
              <span
                className={`inline-flex shrink-0 items-center h-5 w-5 gap-1 rounded-full px-2 py-0.5 bg-${details.material?.colour_code?.toLowerCase() || 'slate'}-400`}
              ></span>
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export function BatchReadingDetails ({ context }) {
  return (
    <>
      <BatchDetails details={context} />
      <MachineDetails details={context} />
      <MaterialDetails details={context} />
      <VendorDetails details={context} />
    </>
  );
}
