import FormModal from './FormModal';

const GenericModal = ({ isOpen, handleClose, title, children }) => (
  <FormModal
    open={isOpen}
    onClose={handleClose}
    title={title}
  >
    {children}
  </FormModal>
);

export default GenericModal;
