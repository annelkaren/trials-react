import ConfirmModal from '@/components/Modal/ConfirmModal';

const RecibirOficioDialog = ({ open, onClose, onConfirm, message }) => (
  <ConfirmModal
    open={open}
    onClose={onClose}
    onConfirm={onConfirm}
    title="¿Recibir el oficio?"
    message={message}
    confirmText="Sí, recibir"
    cancelText="No, cancelar"
  />
);

export default RecibirOficioDialog;