import Button from '@mui/material/Button';
import BaseModal from './BaseModal';

const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  autoClose = true,
  loading = false,
  maxWidth,
}) => {
  const handleConfirm = () => {
    onConfirm();
    if (autoClose) onClose();
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth={maxWidth}
      actions={
        <>
          <Button
            className="button-close"
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            className="button-save"
            onClick={handleConfirm}
            disabled={loading}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      {message}
    </BaseModal>
  );
};

export default ConfirmModal;
