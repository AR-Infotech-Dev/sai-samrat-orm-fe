import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { castingProductionModuleSchema } from '../data/module.schema';
import {
  getCastingProductionDetails,
  saveCastingProduction
} from '../data/castingProductions.service';
import {
  getCastingTypeByMenu,
  getCastingProductionIdentifier,
  normalizeCastingProductionData
} from '../utils/castingProduction.utils';
import { useLocation } from 'react-router-dom';
export const useCastingProductionForm = ({
  isOpen,
  onClose,
  selectedCastingProduction,
  onAfterSave
}) => {
  const { pathname } = useLocation();
  const castingType = getCastingTypeByMenu(pathname);
  const saving = useRef(false);
  const [formData, setFormData] = useState(
    castingProductionModuleSchema.form.initialValues
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingCastingProduction, setFetchingCastingProduction] =
    useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const castingProductionId = getCastingProductionIdentifier(
    selectedCastingProduction
  );
  const mode = selectedCastingProduction ? 'edit' : 'create';

  useEffect(() => {
    let active = true;
    setErrors({});  
    setLoadFailed(false);
    setFetchingCastingProduction(false);

    setFormData({
      ...castingProductionModuleSchema.form.initialValues,
      casting_type: castingType,
      department:
        {
          grid: 'Grid Casting',
          spine: 'Spine Casting'
        }[castingType] ?? ''
    });

    if (isOpen && selectedCastingProduction) {
      setFetchingCastingProduction(true);
      getCastingProductionDetails(castingProductionId)
        .then(res => {
          if (!res.success)
            throw new Error(res.message || 'Unable to load record');
          if (active)
            setFormData(
              normalizeCastingProductionData(
                Array.isArray(res.data) ? res.data[0] : res.data
              )
            );
        })
        .catch(error => {
          if (active) {
            setLoadFailed(true);
            toast.error(error.message);
          }
        })
        .finally(() => {
          if (active) setFetchingCastingProduction(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedCastingProduction, castingProductionId, castingType]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({
      ...castingProductionModuleSchema.form.initialValues,
      casting_type: castingType,
      department:
        {
          grid: 'Grid Casting',
          spine: 'Spine Casting'
        }[castingType] ?? ''
    });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === 'edit' && name === castingProductionModuleSchema.primaryKey)
      return;
    if (name === 'casting_type' && castingType) return;
    setFormData(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingCastingProduction || loadFailed) return;
    const result = castingProductionModuleSchema.validationSchema.safeParse(formData);
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map(issue => [issue.path[0], issue.message])
        )
      );
      return;
    }
    saving.current = true;
    setLoading(true);
    setErrors({});
    try {
      const payload = { ...result.data,'department': formData.department };
      if (mode === 'edit')
        delete payload[castingProductionModuleSchema.primaryKey];
      const res = await saveCastingProduction({
        mode,
        castingProductionId,
        payload
      });
      if (!res.success) {
        setErrors(res.errors || {});
        toast.error(res.message || 'Unable to save record');
        return;
      }
      toast.success(res.message || 'Saved successfully');
      onClose();
      onAfterSave?.();
    } catch (error) {
      toast.error(error.message || 'Unable to save record');
    } finally {
      saving.current = false;
      setLoading(false);
    }
  };
  return {
    formData,
    errors,
    loading,
    fetchingCastingProduction,
    loadFailed,
    handleClose,
    handleChange,
    handleSave
  };
};
