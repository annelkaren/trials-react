import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

const ConfirmationDialog = ({ open, onClose, onConfirm, message }) => {
  const dialogTitleStyle = { textAlign: 'center' };
  const dialogContentStyle = { textAlign: 'center' };
  const dialogActionsStyle = { justifyContent: 'center' };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle style={dialogTitleStyle}>¿Eliminar el registro?</DialogTitle>
      <DialogContent style={dialogContentStyle}>
        {message}
      </DialogContent>
      <DialogActions style={dialogActionsStyle}>
        <Button
          onClick={onClose}
          className="custom-swal-button mui-button mui-button--error"
        >
          Cancelar
        </Button>
        <Button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          color="primary"
          className="custom-swal-button mui-button mui-button--success"
        >
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
