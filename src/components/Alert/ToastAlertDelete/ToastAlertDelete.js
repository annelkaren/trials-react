import React from 'react';
import Snackbar from '@mui/material/Snackbar';
import SnackbarContent from '@mui/material/SnackbarContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { styled } from '@mui/system';

const StyledSnackbarContent = styled(SnackbarContent)(({ type }) => ({
  backgroundColor: type === 'success' ? '#red' : '#f44336',
  color: 'white',
  '& .toast-title': {
    fontWeight: 'bold',
  },
  '& .toast-message': {
    fontSize: '1rem',
  },
}));

const ToastAlertDelete = ({ open, onClose, message, type }) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      action={
        <IconButton
          aria-label="close"
          color="inherit"
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>
      }
    >
      <StyledSnackbarContent
        type={type}
        message={
          <span>
            <div className="toast-title">
              {type === 'success' ? '¡Excelente!' : 'Error'}
            </div>
            <div className="toast-message">{message}</div>
          </span>
        }
        sx={{
          width: 'auto',
          maxWidth: 'calc(100% - 32px)',
          borderRadius: 4,
          padding: '8px 16px',
        }}
      />
    </Snackbar>
  );
};

export default ToastAlertDelete;
