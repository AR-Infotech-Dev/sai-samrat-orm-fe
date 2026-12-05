import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { machinesModuleSchema } from "../data/module.schema";
import { getMachinesDetails, saveMachines } from "../data/machines.service";
import {
  getMachinesIdentifier,
  normalizeMachinesData,
} from "../utils/machines.utils";
export const useMachinesForm = ({
  isOpen,
  onClose,
  selectedMachines,
  onAfterSave,
}) => {
  const [formData, setFormData] = useState(
    machinesModuleSchema.form.initialValues,
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingMachines, setFetchingMachines] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const saving = useRef(false);
  const machinesId = getMachinesIdentifier(selectedMachines);
  const mode = selectedMachines ? "edit" : "create";
  useEffect(() => {
    let active = true;
    setErrors({});
    setLoadFailed(false);
    setFetchingMachines(false);
    setFormData({ ...machinesModuleSchema.form.initialValues });
    if (isOpen && selectedMachines) {
      setFetchingMachines(true);
      getMachinesDetails(machinesId)
        .then((res) => {
          if (!res.success)
            throw new Error(res.message || "Unable to load record");
          if (active)
            setFormData(
              normalizeMachinesData(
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
          if (active) setFetchingMachines(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedMachines, machinesId]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({ ...machinesModuleSchema.form.initialValues });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === "edit" && name === machinesModuleSchema.primaryKey) return;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingMachines || loadFailed) return;
    const result = machinesModuleSchema.validationSchema.safeParse(formData);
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
      if (mode === "edit") delete payload[machinesModuleSchema.primaryKey];
      const res = await saveMachines({ mode, machinesId, payload });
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
    fetchingMachines,
    loadFailed,
    handleClose,
    handleChange,
    handleSave,
  };
};
