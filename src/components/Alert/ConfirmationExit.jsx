import ConfirmModal from '@/components/Modal/ConfirmModal';

const ConfirmationExit = ({ open, onClose, onConfirm, message }) => (
  <ConfirmModal
    open={open}
    onClose={onClose}
    onConfirm={onConfirm}
    title="¿Salir sin guardar?"
    message={message}
    confirmText="Sí, salir"
    cancelText="No, cancelar"
  />
);

export default ConfirmationExit;
