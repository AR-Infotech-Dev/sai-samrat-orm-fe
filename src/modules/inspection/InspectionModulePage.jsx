import { useLocation } from 'react-router-dom';
import BreadCrumb from '@components/ui/BreadCrumb';
import ModulePageLayout from '../shared/ModulePageLayout';
import CastingReadingsFlyout from '../casting-productions/components/CastingReadingsFlyout';
import InspectionFilters from './components/InspectionFilters';
import InspectionResults from './components/InspectionResults';
import { useInspection } from './hooks/useInspection';
import { inspectionConfig } from './data/inspection.config';

export default function InspectionModulePage ({ menu_id }) {
  const { pathname } = useLocation();
  const inspection = useInspection();
  return (
    <>
      <ModulePageLayout
        menu_id={menu_id}
        title={inspectionConfig.title}
        description={inspectionConfig.description}
        breadCrumb={<BreadCrumb menuName={pathname} />}
        controls={
          <InspectionFilters
            filters={inspection.filters}
            ready={inspection.ready}
            loading={inspection.loading}
            onChange={inspection.handleChange}
            onShiftObject={inspection.handleShiftObject}
            onRefresh={inspection.handleRefresh}
          />
        }
      >
        <InspectionResults
          ready={inspection.ready}
          loading={inspection.loading}
          error={inspection.error}
          rows={inspection.rows}
          onReadings={inspection.handleReadings}
        />
      </ModulePageLayout>
      <CastingReadingsFlyout
        isOpen={Boolean(inspection.batch)}
        batch={inspection.batch}
        onClose={inspection.handleClose}
      />
    </>
  );
}
