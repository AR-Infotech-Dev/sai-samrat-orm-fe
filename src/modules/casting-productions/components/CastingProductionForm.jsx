import { X } from 'lucide-react';
import FlyoutPanel from '@components/ui/FlyoutPanel';
import ActionButton from '@components/ui/ActionButton';
import Spinner from '@components/ui/Spinner';
import DynamicModuleForm from '@components/ui/DynamicModuleForm';
import { castingProductionModuleSchema } from '../data/module.schema';
import { useCastingProductionForm } from '../hooks/useCastingProductionForm';
import useModuleMenuDetails from '@/modules/shared/hooks/useModuleMenuDetails';

function CastingProductionForm ({
  isOpen,
  onClose,
  selectedCastingProduction,
  onAfterSave,
  menu_id
}) {
  const { form_label } = useModuleMenuDetails({ menuId: menu_id });
  const {
    loading,
    loadFailed,
    fetchingCastingProduction,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave
  } = useCastingProductionForm({
    isOpen,
    onClose,
    selectedCastingProduction,
    onAfterSave
  });

  if (!isOpen) {
    return null;
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      panelClassName='!w-[540px] max-w-full'
      onClose={handleClose}
      title={`${selectedCastingProduction ? 'Edit' : 'Create '} ${form_label}`}
      closeButton={
        <button
          className='flyout-close'
          onClick={handleClose}
          aria-label='Close panel'
        >
          <X size={18} />
        </button>
      }
      footer={
        <div className='flex w-full items-center justify-end gap-3'>
          <ActionButton
            disabled={loading || fetchingCastingProduction}
            variant='flyoutSecondary'
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          <ActionButton
            className={loading ? 'bg-purple-200 cursor-not-allowed' : ''}
            disabled={loading || fetchingCastingProduction || loadFailed}
            variant='flyoutPrimary'
            onClick={handleSave}
          >
            {loading || fetchingCastingProduction ? <Spinner /> : null} Save
          </ActionButton>
        </div>
      }
    >
      <div className='flyout-form-shell'>
        <div className='ws-main-container'>
          {fetchingCastingProduction ? (
            <div className='p-5 text-center'>
              <Spinner />
            </div>
          ) : (
            <div className='rounded-xl bg-white px-4 py-3'>
              <DynamicModuleForm
                sections={castingProductionModuleSchema.form.sections.map(
                  section => ({
                    ...section,
                    fields: section.fields.map(field => ({
                      ...field,
                      disabled: field.disabled || field.name === 'casting_type',
                      readOnly:
                        Boolean(selectedCastingProduction) &&
                        field.name === castingProductionModuleSchema.primaryKey
                    }))
                  })
                )}
                values={formData}
                onChange={handleChange}
                errors={errors}
                menuId={menu_id}
              />
            </div>
          )}
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default CastingProductionForm;
