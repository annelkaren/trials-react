import ConfirmModal from '@/components/Modal/ConfirmModal';

const ConfirmationDialogGeneric = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  btnLeft,
  btnRight,
  widthGeneric = '700px',
  autoClose = true,
}) => (
  <ConfirmModal
    open={open}
    onClose={onClose}
    onConfirm={onConfirm}
    title={title}
    message={message}
    cancelText={btnLeft}
    confirmText={btnRight}
    maxWidth={widthGeneric}
    autoClose={autoClose}
  />
);

export default ConfirmationDialogGeneric;
