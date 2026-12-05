import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { departmentModuleSchema } from "../data/module.schema";
import {
  getDepartmentDetails,
  saveDepartment,
} from "../data/departments.service";
import {
  getDepartmentIdentifier,
  normalizeDepartmentData,
} from "../utils/department.utils";
export const useDepartmentForm = ({
  isOpen,
  onClose,
  selectedDepartment,
  onAfterSave,
}) => {
  const [formData, setFormData] = useState(
    departmentModuleSchema.form.initialValues,
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingDepartment, setFetchingDepartment] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const saving = useRef(false);
  const departmentId = getDepartmentIdentifier(selectedDepartment);
  const mode = selectedDepartment ? "edit" : "create";
  useEffect(() => {
    let active = true;
    setErrors({});
    setLoadFailed(false);
    setFetchingDepartment(false);
    setFormData({ ...departmentModuleSchema.form.initialValues });
    if (isOpen && selectedDepartment) {
      setFetchingDepartment(true);
      getDepartmentDetails(departmentId)
        .then((res) => {
          if (!res.success)
            throw new Error(res.message || "Unable to load record");
          if (active)
            setFormData(
              normalizeDepartmentData(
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
          if (active) setFetchingDepartment(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedDepartment, departmentId]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({ ...departmentModuleSchema.form.initialValues });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === "edit" && name === departmentModuleSchema.primaryKey) return;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingDepartment || loadFailed) return;
    const result = departmentModuleSchema.validationSchema.safeParse(formData);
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
      if (mode === "edit") delete payload[departmentModuleSchema.primaryKey];
      const res = await saveDepartment({ mode, departmentId, payload });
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
    fetchingDepartment,
    loadFailed,
    handleClose,
    handleChange,
    handleSave,
  };
};
