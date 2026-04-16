import ConfirmModal from './ConfirmModal';

const ConfirmationModal = ({ open, onClose, onConfirm, message, title, confirmationButton, closeButton, maxWidth, width }) => (
  <ConfirmModal
    open={open}
    onClose={onClose}
    onConfirm={onConfirm}
    title={title}
    message={message}
    confirmText={confirmationButton}
    cancelText={closeButton}
    maxWidth={width || maxWidth}
    autoClose={false}
  />
);

export default ConfirmationModal;
