import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import {
  clearCastingReadings,
  fetchCastingReadings,
  saveCastingReading
} from '../data/castingReadings.slice';
import {
  initialReading,
  parametersForType,
  buildReadingPayload
} from '../utils/castingReadings.utils';

export function useCastingReadings ({ isOpen, batchId, onClose }) {
  const dispatch = useAppDispatch();
  const state = useAppSelector(store => store.castingReadings);
  const context = String(state.batchId) === String(batchId) ? state.context : null;
  const [formData, setFormData] = useState(() => initialReading('', []));
  const [errors, setErrors] = useState({});
  const [tab, setTab] = useState('history');
  const [selectedReading, setSelectedReading] = useState(null);
  const initialized = useRef(null);
  const saving = useRef(false);
  useEffect(() => {
    initialized.current = null;
    setSelectedReading(null);
    setErrors({});
    if (isOpen && batchId) dispatch(fetchCastingReadings({ batchId, page: 1 }));
    else dispatch(clearCastingReadings());
  }, [isOpen, batchId, dispatch]);
  useEffect(() => {
    if (!context || !isOpen) return;
    const key = `${context.batch.batch_id}:${context.allowed_reading_types.join(
      ','
    )}`;
    if (initialized.current === key) return;
    initialized.current = key;
    const type = context.allowed_reading_types[0] || '';
    setFormData(initialReading(type, context.standards));
    setTab(type ? 'add' : 'history');
  }, [context, isOpen]);
  const parameters = parametersForType(context?.standards, formData.check_type);
  const handleChange = ({ target: { name, value } }) => {
    setFormData(current => ({ ...current, [name]: value }));
    setErrors(current => ({
      ...current,
      [name]: undefined,
      reading_at: undefined
    }));
  };
  const handleValueChange = (id, value) => {
    setFormData(current => ({
      ...current,
      values: { ...current.values, [id]: value }
    }));
    setErrors(current => ({
      ...current,
      [`values.${id}`]: undefined,
      values: undefined
    }));
  };
  const handleTypeChange = type => {
    if (!context?.allowed_reading_types.includes(type)) return;
    setFormData(initialReading(type, context.standards));
    setErrors({});
  };
  const handleSave = async () => {
    if (
      saving.current ||
      !context ||
      !parameters.length ||
      !context.allowed_reading_types.includes(formData.check_type)
    )
      return;
    const result = buildReadingPayload(formData, parameters);
    setErrors(result.errors);
    if (Object.keys(result.errors).length) return;
    saving.current = true;
    try {
      const action = await dispatch(
        saveCastingReading({ batchId, payload: result.payload })
      );
      if (saveCastingReading.rejected.match(action)) {
        setErrors(action.payload?.errors || {});
        toast.error(action.payload?.message || action.error.message);
        return;
      }
      toast.success('Reading saved successfully');
      setFormData(initialReading(formData.check_type, context.standards));
      setSelectedReading(null);
      setTab('history');
      await dispatch(fetchCastingReadings({ batchId, page: 1 }));
    } finally {
      saving.current = false;
    }
  };
  return {
    context,
    loading: state.loading,
    saving: state.saving,
    error: state.error,
    formData,
    errors,
    parameters,
    tab,
    selectedReading,
    handleChange,
    handleValueChange,
    handleTypeChange,
    handleSave,
    handleTabChange: next => {
      setTab(next);
      setSelectedReading(null);
    },
    handleView: setSelectedReading,
    handleClose: () => {
      if (!saving.current) onClose();
    },
    handleRefresh: () => dispatch(fetchCastingReadings({ batchId, page: 1 })),
    handleLoadMore: () =>
      dispatch(
        fetchCastingReadings({
          batchId,
          page: (context?.pagination.page || 1) + 1
        })
      )
  };
}
