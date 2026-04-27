import ConfirmModal from '@/components/Modal/ConfirmModal';

const ConfirmationDialog = ({ open, onClose, onConfirm, message }) => (
  <ConfirmModal
    open={open}
    onClose={onClose}
    onConfirm={onConfirm}
    title="¿Eliminar el registro?"
    message={message}
    confirmText="Sí, eliminar"
    cancelText="No, cancelar"
  />
);

export default ConfirmationDialog;
