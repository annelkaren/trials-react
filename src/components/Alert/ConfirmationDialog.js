import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

const ConfirmationDialog = ({ open, onClose, onConfirm, message }) => {
  const dialogTitleStyle = { textAlign: 'center', fontWeight: 'bold', fontSize: '36px', color: '#000000B3' };
  const dialogContentStyle = { textAlign: 'center', wordWrap: 'break-word', overflowWrap: 'break-word', maxWidth: '400px', margin: '0 auto',  };
  const dialogActionsStyle = { justifyContent: 'center' };
  const buttonStyle = { textTransform: 'none' };

  return (
    <Dialog 
    open={open} 
    onClose={onClose}
    PaperProps={{
      style: {
        width: '500px',
        maxWidth: '90vw',
        padding: '20px',
      },
    }}
    >
      <DialogTitle style={dialogTitleStyle}>¿Eliminar el registro?</DialogTitle>
      <DialogContent style={dialogContentStyle}>
        {message}
      </DialogContent>
      <DialogActions style={dialogActionsStyle}>
        <Button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          color="primary"
          style={buttonStyle}
          className="custom-swal-button mui-button mui-button--success"
        >
          Si, eliminar
        </Button>
        <Button
          onClick={onClose}
          style={buttonStyle}
          className="custom-swal-button mui-button mui-button--error"
        >
          No, cancelar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
