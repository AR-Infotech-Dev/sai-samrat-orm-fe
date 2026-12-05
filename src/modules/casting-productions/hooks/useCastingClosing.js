import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { closingInitialValues } from "../data/castingClosing.config";
import {
  fetchCastingClosing,
  clearCastingClosing,
  saveCastingClosing,
} from "../data/castingClosing.slice";
import {
  buildClosingPayload,
  buildDecisionPayload,
  closingAvailability,
} from "../utils/castingClosing.utils";

export function useCastingClosing({ batchId, mode, onClose, onAfterSave }) {
  const dispatch = useAppDispatch();
  const state = useAppSelector((store) => store.castingClosing);
  const [formData, setFormData] = useState({ ...closingInitialValues });
  const [errors, setErrors] = useState({});
  const [selectedReading, setSelectedReading] = useState(null);
  const busy = useRef(false);
  const context =
    String(state.batchId) === String(batchId) ? state.context : null;
  const canSubmit = Boolean(closingAvailability(context, mode));
  useEffect(() => {
    setFormData({ ...closingInitialValues });
    setErrors({});
    setSelectedReading(null);
    if (batchId) dispatch(fetchCastingClosing(batchId));
    return () => {
      dispatch(clearCastingClosing());
    };
  }, [batchId, dispatch]);
  const handleSave = async (decision) => {
    if (busy.current || !canSubmit || state.loading) return;
    if (
      mode === "qc" &&
      decision === "approved" &&
      !context.summary.can_approve
    )
      return;
    const result =
      mode === "close"
        ? buildClosingPayload(formData)
        : buildDecisionPayload(formData, decision);
    setErrors(result.errors);
    if (Object.keys(result.errors).length) return;
    busy.current = true;
    try {
      const action = await dispatch(
        saveCastingClosing({ batchId, mode, payload: result.payload }),
      );
      if (saveCastingClosing.rejected.match(action)) {
        setErrors(action.payload?.errors || {});
        toast.error(action.payload?.message || action.error.message);
        await dispatch(fetchCastingClosing(batchId));
        return;
      }
      toast.success(
        mode === "close"
          ? "Batch closed. Awaiting QC approval."
          : "QC decision recorded",
      );
      onAfterSave?.();
      onClose();
    } finally {
      busy.current = false;
    }
  };
  return {
    ...state,
    context,
    formData,
    errors,
    selectedReading,
    canSubmit,
    handleSave,
    handleChange: ({ target: { name, value } }) => {
      setFormData((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
    handleView: setSelectedReading,
    handleClose: () => {
      if (!busy.current) onClose();
    },
    handleRefresh: () => dispatch(fetchCastingClosing(batchId)),
  };
}
