import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

const FormModal = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = '600px',
  fullWidth = false,
  loading = false,
}) => (
  <Dialog
    open={open}
    onClose={loading ? undefined : onClose}
    disableEscapeKeyDown={loading}
    slotProps={{
      paper: {
        style: {
          width: fullWidth ? '90vw' : maxWidth,
          maxWidth: '95vw',
          maxHeight: '90vh',
          padding: '4px',
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
        },
      },
    }}
  >
    <DialogTitle
      style={{ textAlign: 'left', fontWeight: 'bold', fontSize: '22px', paddingRight: '48px' }}
    >
      {title}
      <IconButton
        onClick={onClose}
        disabled={loading}
        size="small"
        sx={{ position: 'absolute', top: 12, right: 12 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </DialogTitle>

    <DialogContent dividers sx={{ overflowY: 'auto' }}>
      {children}
    </DialogContent>

    {actions && (
      <DialogActions sx={{ justifyContent: 'flex-end', p: 2 }}>
        {actions}
      </DialogActions>
    )}
  </Dialog>
);

export default FormModal;
