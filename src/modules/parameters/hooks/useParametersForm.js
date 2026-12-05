import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { parametersModuleSchema } from "../data/module.schema";
import {
  getParametersDetails,
  saveParameters,
} from "../data/parameters.service";
import {
  getParametersIdentifier,
  normalizeParametersData,
} from "../utils/parameters.utils";
export const useParametersForm = ({
  isOpen,
  onClose,
  selectedParameters,
  onAfterSave,
}) => {
  const [formData, setFormData] = useState(
    parametersModuleSchema.form.initialValues,
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingParameters, setFetchingParameters] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const saving = useRef(false);
  const parametersId = getParametersIdentifier(selectedParameters);
  const mode = selectedParameters ? "edit" : "create";
  useEffect(() => {
    let active = true;
    setErrors({});
    setLoadFailed(false);
    setFetchingParameters(false);
    setFormData({ ...parametersModuleSchema.form.initialValues });
    if (isOpen && selectedParameters) {
      setFetchingParameters(true);
      getParametersDetails(parametersId)
        .then((res) => {
          if (!res.success)
            throw new Error(res.message || "Unable to load record");
          if (active)
            setFormData(
              normalizeParametersData(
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
          if (active) setFetchingParameters(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedParameters, parametersId]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({ ...parametersModuleSchema.form.initialValues });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === "edit" && name === parametersModuleSchema.primaryKey) return;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingParameters || loadFailed) return;
    const result = parametersModuleSchema.validationSchema.safeParse(formData);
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
      if (mode === "edit") delete payload[parametersModuleSchema.primaryKey];
      const res = await saveParameters({ mode, parametersId, payload });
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
    fetchingParameters,
    loadFailed,
    handleClose,
    handleChange,
    handleSave,
  };
};
