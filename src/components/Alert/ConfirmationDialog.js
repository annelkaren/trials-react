import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

const ConfirmationDialog = ({ open, onClose, onConfirm, message }) => {
  const dialogTitleStyle = { textAlign: 'left', fontWeight: 'bold', fontSize: '22px', color: '#000000B3' };
  const dialogContentStyle = { textAlign: 'left', wordWrap: 'break-word', overflowWrap: 'break-word'};
  const dialogActionsStyle = { justifyContent: 'right' };
  const buttonStyle = { textTransform: 'none' };

  return (
    <Dialog 
    open={open} 
    onClose={onClose}
    PaperProps={{
      style: {
        width: '700px',
        maxWidth: '90vw',
        padding: '5px',
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
      },
    }}
      disableEscapeKeyDown
    >
      <DialogTitle style={dialogTitleStyle}>¿Eliminar el registro?</DialogTitle>
      <DialogContent style={dialogContentStyle}>
        {message}
      </DialogContent>
      <DialogActions style={dialogActionsStyle}>
        <Button
          variant="outlined"
          color="error"
          onClick={onClose}
          style={buttonStyle}
          sx={{
            textTransform: 'none',
            '&:hover': {
              backgroundColor: '#f44336',
              color: '#ffffff',
              border: 'red'
            },
          }}
        >
          No, cancelar
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          color="success"
          style={buttonStyle}
          className="custom-swal-button mui-button mui-button--success"
        >
          Si, eliminar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
