import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { materialModuleSchema } from "../data/module.schema";
import { getMaterialDetails, saveMaterial } from "../data/materials.service";
import {
  getMaterialIdentifier,
  normalizeMaterialData,
} from "../utils/material.utils";
export const useMaterialForm = ({
  isOpen,
  onClose,
  selectedMaterial,
  onAfterSave,
}) => {
  const [formData, setFormData] = useState(
    materialModuleSchema.form.initialValues,
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingMaterial, setFetchingMaterial] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const saving = useRef(false);
  const materialId = getMaterialIdentifier(selectedMaterial);
  const mode = selectedMaterial ? "edit" : "create";
  useEffect(() => {
    let active = true;
    setErrors({});
    setLoadFailed(false);
    setFetchingMaterial(false);
    setFormData({ ...materialModuleSchema.form.initialValues });
    if (isOpen && selectedMaterial) {
      setFetchingMaterial(true);
      getMaterialDetails(materialId)
        .then((res) => {
          if (!res.success)
            throw new Error(res.message || "Unable to load record");
          if (active)
            setFormData(
              normalizeMaterialData(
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
          if (active) setFetchingMaterial(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedMaterial, materialId]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({ ...materialModuleSchema.form.initialValues });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === "edit" && name === materialModuleSchema.primaryKey) return;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingMaterial || loadFailed) return;
    const result = materialModuleSchema.validationSchema.safeParse(formData);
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
      const payload = { ...result.data };
      if (mode === "edit") delete payload[materialModuleSchema.primaryKey];
      const res = await saveMaterial({ mode, materialId, payload });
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
    fetchingMaterial,
    loadFailed,
    handleClose,
    handleChange,
    handleSave,
  };
};
