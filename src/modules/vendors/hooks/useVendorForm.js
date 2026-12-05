import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { vendorModuleSchema } from "../data/module.schema";
import { getVendorDetails, saveVendor } from "../data/vendors.service";
import {
  getVendorIdentifier,
  normalizeVendorData,
} from "../utils/vendor.utils";
export const useVendorForm = ({
  isOpen,
  onClose,
  selectedVendor,
  onAfterSave,
}) => {
  const [formData, setFormData] = useState(
    vendorModuleSchema.form.initialValues,
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchingVendor, setFetchingVendor] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const saving = useRef(false);
  const vendorId = getVendorIdentifier(selectedVendor);
  const mode = selectedVendor ? "edit" : "create";
  useEffect(() => {
    let active = true;
    setErrors({});
    setLoadFailed(false);
    setFetchingVendor(false);
    setFormData({ ...vendorModuleSchema.form.initialValues });
    if (isOpen && selectedVendor) {
      setFetchingVendor(true);
      getVendorDetails(vendorId)
        .then((res) => {
          if (!res.success)
            throw new Error(res.message || "Unable to load record");
          if (active)
            setFormData(
              normalizeVendorData(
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
          if (active) setFetchingVendor(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedVendor, vendorId]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({ ...vendorModuleSchema.form.initialValues });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === "edit" && name === vendorModuleSchema.primaryKey) return;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingVendor || loadFailed) return;
    const result = vendorModuleSchema.validationSchema.safeParse(formData);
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
      if (mode === "edit") delete payload[vendorModuleSchema.primaryKey];
      const res = await saveVendor({ mode, vendorId, payload });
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
    fetchingVendor,
    loadFailed,
    handleClose,
    handleChange,
    handleSave,
  };
};
