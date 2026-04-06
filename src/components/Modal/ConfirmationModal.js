import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

const ConfirmationModal = ({ open, onClose, onConfirm, message, title, confirmationButton, closeButton, formulario, variant, width, height }) => {
  const dialogTitleStyle = { textAlign: 'left', fontWeight: 'bold', fontSize: '22px', color: '#000000B3' };
  const dialogContentStyle = { textAlign: 'left', wordWrap: 'break-word', overflowWrap: 'break-word' };
  const dialogActionsStyle = { justifyContent: 'right' };
  const buttonStyle = { textTransform: 'none' };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        style: {
          width:  width ? width : variant === 'medium' ? '500px' : formulario ? '90%' : '700px',
          maxWidth: variant === 'medium' ? '60%' : formulario ? '90%' : '90vw',
          height: height ? height : variant === 'medium' ? '45%' : formulario ? '90%' : 'auto',
          padding: '5px',
          position: 'fixed',

          top: '20px', 
        },
      }}
      disableEscapeKeyDown
    >
      <DialogTitle style={dialogTitleStyle}>{title}</DialogTitle>
      <DialogContent style={dialogContentStyle}>
        {message}
        
        {formulario && formulario()}
      </DialogContent>
      <DialogActions style={dialogActionsStyle}>
        <Button
          variant="outlined"
          className="button-close"
          onClick={onClose}
          style={{ ...buttonStyle, borderColor: '#3E4068', color: '#fff' }}
        >
          {closeButton}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            onConfirm();
          }}
          className="button-save"
          style={{ ...buttonStyle, borderColor: '#CDA052', color: '#fff' }}
        >
          {confirmationButton}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationModal;
