import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { shiftModuleSchema } from "../data/module.schema";
import { getShiftDetails, saveShift } from "../data/shifts.service";
import { getShiftIdentifier, normalizeShiftData } from "../utils/shift.utils";
export const useShiftForm = ({
  isOpen,
  onClose,
  selectedShift,
  onAfterSave,
}) => {
  const [formData, setFormData] = useState(
    shiftModuleSchema.form.initialValues,
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingShift, setFetchingShift] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const saving = useRef(false);
  const shiftId = getShiftIdentifier(selectedShift);
  const mode = selectedShift ? "edit" : "create";
  useEffect(() => {
    let active = true;
    setErrors({});
    setLoadFailed(false);
    setFetchingShift(false);
    setFormData({ ...shiftModuleSchema.form.initialValues });
    if (isOpen && selectedShift) {
      setFetchingShift(true);
      getShiftDetails(shiftId)
        .then((res) => {
          if (!res.success)
            throw new Error(res.message || "Unable to load record");
          if (active)
            setFormData(
              normalizeShiftData(
                Array.isArray(res.data) ? res.data[0] : res.data,
              ),
            );
        })
        .catch((error) => {
          if (active) {
            setLoadFailed(true);
            toast.error(error.message);
          }
        })
        .finally(() => {
          if (active) setFetchingShift(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedShift, shiftId]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({ ...shiftModuleSchema.form.initialValues });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === "edit" && name === shiftModuleSchema.primaryKey) return;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingShift || loadFailed) return;
    const result = shiftModuleSchema.validationSchema.safeParse(formData);
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [issue.path[0], issue.message]),
        ),
      );
      return;
    }
    saving.current = true;
    setLoading(true);
    setErrors({});
    try {
      const payload = { ...formData };
      if (mode === "edit") delete payload[shiftModuleSchema.primaryKey];
      const res = await saveShift({ mode, shiftId, payload });
      if (!res.success) {
        setErrors(res.errors || {});
        toast.error(res.message || "Unable to save record");
        return;
      }
      toast.success(res.message || "Saved successfully");
      onClose();
      onAfterSave?.();
    } catch (error) {
      toast.error(error.message || "Unable to save record");
    } finally {
      saving.current = false;
      setLoading(false);
    }
  };
  return {
    formData,
    errors,
    loading,
    fetchingShift,
    loadFailed,
    handleClose,
    handleChange,
    handleSave,
  };
};
