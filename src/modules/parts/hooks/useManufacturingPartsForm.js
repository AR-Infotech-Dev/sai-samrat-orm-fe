import { getPartParameterOptions } from "../data/parts.service";
import {
  groupPartParameters,
  getPartErrorTab,
  emptyPartParameter,
  validatePartParameters,
} from "../utils/partParameters";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { manufacturingPartsModuleSchema } from "../data/module.schema";
import {
  getManufacturingPartsDetails,
  saveManufacturingParts,
} from "../data/parts.service";
import {
  getManufacturingPartsIdentifier,
  normalizeManufacturingPartsData,
} from "../utils/manufacturingParts.utils";
export const useManufacturingPartsForm = ({
  isOpen,
  onClose,
  selectedManufacturingParts,
  onAfterSave,
}) => {
  const [formData, setFormData] = useState(
    manufacturingPartsModuleSchema.form.initialValues,
  );
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("details");
  const [loading, setLoading] = useState(false);
  const [fetchingManufacturingParts, setFetchingManufacturingParts] =
    useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [parameterOptions, setParameterOptions] = useState([]);
  const [parametersLoading, setParametersLoading] = useState(false);
  const [parametersError, setParametersError] = useState("");
  const [parameterReload, setParameterReload] = useState(0);
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setParametersLoading(true);
    setParametersError("");
    getPartParameterOptions()
      .then((res) => {
        if (!res.success)
          throw new Error(res.message || "Unable to load parameters");
        if (active) setParameterOptions(res.data || []);
      })
      .catch((error) => {
        if (active) {
          setParameterOptions([]);
          setParametersError(error.message || "Unable to load parameters");
        }
      })
      .finally(() => {
        if (active) setParametersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, parameterReload]);
  const clearParameterErrors = () =>
    setErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(
          ([key]) => !key.startsWith("process_parameters"),
        ),
      ),
    );
  const handleAddParameter = (checkType = "production") => {
    clearParameterErrors();
    setFormData((current) => ({
      ...current,
      process_parameters: [
        ...(current.process_parameters || []),
        { ...emptyPartParameter(), check_type: checkType },
      ],
    }));
  };
  const handleRemoveParameter = (index) => {
    clearParameterErrors();
    setFormData((current) => ({
      ...current,
      process_parameters: current.process_parameters.filter(
        (_, i) => i !== index,
      ),
    }));
  };
  const handleParameterChange = (
    index,
    key,
    value,
    selectedParameter = null,
  ) => {
    if (selectedParameter?.parameter_id)
      setParameterOptions((current) => [
        ...current.filter(
          (item) =>
            String(item.parameter_id) !==
            String(selectedParameter.parameter_id),
        ),
        selectedParameter,
      ]);
    clearParameterErrors();
    setFormData((current) => ({
      ...current,
      process_parameters: current.process_parameters.map((row, i) => {
        if (i !== index) return row;
        if (key === "parameter_id") {
          const option =
            selectedParameter ||
            parameterOptions.find(
              (parameter) => String(parameter.parameter_id) === String(value),
            );
          return {
            ...row,
            parameter_id: value,
            parameter_name: option?.parameter_name || "",
            input_type: option?.input_type || "",
            unit: option?.unit || "",
            min_value: "",
            max_value: "",
            expected_result: "ok",
          };
        }
        return { ...row, [key]: value };
      }),
    }));
  };
  const parameterGroups = groupPartParameters(
    formData.process_parameters || [],
  );
  const handleMoveParameter = (index, target) => {
    const rows = formData.process_parameters || [];
    if (
      rows.some(
        (row, i) =>
          i !== index &&
          row.check_type === target &&
          String(row.parameter_id) === String(rows[index]?.parameter_id),
      )
    ) {
      toast.error("This parameter already exists in the destination section");
      return;
    }
    handleParameterChange(index, "check_type", target);
    setActiveTab(target);
  };
  const handleRetryParameters = () =>
    setParameterReload((current) => current + 1);
  const saving = useRef(false);
  const manufacturingPartsId = getManufacturingPartsIdentifier(
    selectedManufacturingParts,
  );
  const mode = selectedManufacturingParts ? "edit" : "create";
  useEffect(() => {
    let active = true;
    setErrors({});
    setLoadFailed(false);
    setFetchingManufacturingParts(false);
    setFormData({ ...manufacturingPartsModuleSchema.form.initialValues });
    setActiveTab("details");
    if (isOpen && selectedManufacturingParts) {
      setFetchingManufacturingParts(true);
      getManufacturingPartsDetails(manufacturingPartsId)
        .then((res) => {
          if (!res.success)
            throw new Error(res.message || "Unable to load record");
          if (active)
            setFormData(
              normalizeManufacturingPartsData(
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
          if (active) setFetchingManufacturingParts(false);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, selectedManufacturingParts, manufacturingPartsId]);
  const handleClose = () => {
    if (saving.current) return;
    setFormData({ ...manufacturingPartsModuleSchema.form.initialValues });
    setErrors({});
    onClose();
  };
  const handleChange = ({ target: { name, value } }) => {
    if (mode === "edit" && name === manufacturingPartsModuleSchema.primaryKey)
      return;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const handleSave = async () => {
    if (saving.current || fetchingManufacturingParts || loadFailed) return;
    const rows = formData.process_parameters || [];
    if (rows.length && (parametersLoading || parametersError)) {
      setErrors({
        process_parameters:
          parametersError || "Please wait for parameter definitions",
      });
      return;
    }
    const checks = validatePartParameters(rows, parameterOptions);
    if (Object.keys(checks.errors).length) {
      setErrors(checks.errors);
      setActiveTab(getPartErrorTab(checks.errors, rows));
      return;
    }
    const result = manufacturingPartsModuleSchema.validationSchema.safeParse({
      ...formData,
      process_parameters: checks.value,
    });
    if (!result.success) {
      setActiveTab(
        getPartErrorTab(
          Object.fromEntries(
            result.error.issues.map((issue) => [
              issue.path.join("."),
              issue.message,
            ]),
          ),
          rows,
        ),
      );
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [
            issue.path.join("."),
            issue.message,
          ]),
        ),
      );
      return;
    }
    saving.current = true;
    setLoading(true);
    setErrors({});
    try {
      const payload = { ...result.data };
      if (mode === "edit")
        delete payload[manufacturingPartsModuleSchema.primaryKey];
      const res = await saveManufacturingParts({
        mode,
        manufacturingPartsId,
        payload,
      });
      if (!res.success) {
        setErrors(res.errors || {});
        if (res.errors && Object.keys(res.errors).length)
          setActiveTab(getPartErrorTab(res.errors, rows));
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
    activeTab,
    setActiveTab,
    parameterGroups,
    handleMoveParameter,
    parameterOptions,
    parametersLoading,
    parametersError,
    handleAddParameter,
    handleRemoveParameter,
    handleParameterChange,
    handleRetryParameters,
    formData,
    errors,
    loading,
    fetchingManufacturingParts,
    loadFailed,
    handleClose,
    handleChange,
    handleSave,
  };
};
