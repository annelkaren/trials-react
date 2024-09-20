import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';

const ConfirmationModal = ({ open, onClose, onConfirm, message, title, confirmationButton, closeButton}) => {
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
      <DialogTitle style={dialogTitleStyle}>{title}</DialogTitle>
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
              backgroundColor: '#D32F2F',
              color: '#ffffff',
              border: '#D32F2F'
            },
          }}
        >
          {closeButton}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          color="success"
          style={buttonStyle}
          sx={{
            textTransform: 'none',
            '&:hover': {
              backgroundColor: '#2E7D32',
              color: '#ffffff',
              border: '#2E7D32'
            },
          }}
        >
          {confirmationButton}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationModal;