import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import {
  fetchInspectionBatches,
  clearInspectionBatches
} from '../data/inspection.slice';
import {
  localProductionDate,
  productionDateForShift,
  completeInspectionFilters
} from '../utils/inspection.utils';
export function useInspection () {
  const dispatch = useAppDispatch();
  const state = useAppSelector(store => store.inspection);
  const [filters, setFilters] = useState(() => ({
    production_date: localProductionDate(),
    shift_id: '',
    department_id: '',
    machine_id: ''
  }));
  const [batch, setBatch] = useState(null);
  const manualDate = useRef(false);
  const ready = completeInspectionFilters(filters);
  useEffect(() => {
    dispatch(clearInspectionBatches());
    if (ready) dispatch(fetchInspectionBatches(filters));
  }, [
    filters.production_date,
    filters.shift_id,
    filters.department_id,
    filters.machine_id,
    ready,
    dispatch
  ]);

  useEffect(() => {    
    if (ready) dispatch(fetchInspectionBatches(filters));
  }, [filters]);

  const handleChange = (name, value) => {
    if (name === 'production_date') manualDate.current = true;
    setBatch(null);
    setFilters(current => ({
      ...current,
      [name]: value,
      ...(name === 'department_id' ? { machine_id: '' } : {})
    }));
  };
  const handleShiftObject = option => {
    const shift = option?.original;
    if (!manualDate.current && shift)
      setFilters(current => ({
        ...current,
        production_date: productionDateForShift(shift)
      }));
  };
  return {
    ...state,
    filters,
    ready,
    batch,
    handleChange,
    handleShiftObject,
    handleReadings: setBatch,
    handleClose: () => setBatch(null),
    handleRefresh: () => {
      if (ready) dispatch(fetchInspectionBatches(filters));
    }
  };
}
