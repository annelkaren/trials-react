import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

const BaseModal = ({ open, onClose, title, children, actions, maxWidth = '700px' }) => (
  <Dialog
    open={open}
    onClose={onClose}
    slotProps={{
      paper: {
        style: {
          width: maxWidth,
          maxWidth: '90vw',
          padding: '5px',
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
        },
      },
    }}
    disableEscapeKeyDown
  >
    <DialogTitle
      style={{ textAlign: 'left', fontWeight: 'bold', fontSize: '22px' }}
    >
      {title}
    </DialogTitle>
    <DialogContent
      style={{ textAlign: 'left', wordWrap: 'break-word', overflowWrap: 'break-word' }}
    >
      {children}
    </DialogContent>
    {actions && (
      <DialogActions style={{ justifyContent: 'right' }}>
        {actions}
      </DialogActions>
    )}
  </Dialog>
);

export default BaseModal;
