import React, { createContext, useContext, useState } from 'react';
import { Snackbar, SnackbarContent, Button } from '@mui/material';
import { Close as CloseIcon, CheckCircle as CheckCircleIcon, Error as ErrorIcon, Info as InfoIcon } from '@mui/icons-material';

const SnackbarContext = createContext();

const severityConfig = {
  success: {
    color: 'var(--color-success)',
    borderColor: 'var(--color-success)',
    icon: <CheckCircleIcon style={{ color: 'var(--color-success)' }} />,
    defaultTitle: '¡Éxito!',
  },
  error: {
    color: 'var(--color-error)',
    borderColor: 'var(--color-error)',
    icon: <ErrorIcon style={{ color: 'var(--color-error)' }} />,
    defaultTitle: 'Error',
  },
  info: {
    color: 'var(--color-info)',
    borderColor: 'var(--color-info)',
    icon: <InfoIcon style={{ color: 'var(--color-info)' }} />,
    defaultTitle: 'Información',
  },
};

export const SnackbarProvider = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState('success');
  const [title, setTitle] = useState('');

  const showSnackbar = (msg, sev = 'success', customTitle = '') => {
    setMessage(msg);
    setSeverity(sev);
    setTitle(customTitle || severityConfig[sev]?.defaultTitle || '');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const { color, borderColor, icon } = severityConfig[severity] || {};

  return (
      <SnackbarContext.Provider value={{ showSnackbar }}>
        {children}
        <Snackbar
            open={open}
            autoHideDuration={6000}
            onClose={handleClose}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            action={
              <Button color="inherit" onClick={handleClose}>
                <CloseIcon />
              </Button>
            }
        >
          <SnackbarContent
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'background.paper',
                color,
                borderBottom: `3px solid ${borderColor}`,
              }}
              message={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ marginRight: 12 }}>{icon}</div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontWeight: 'bold' }}>{title}</div>
                    <div style={{ color: 'inherit', whiteSpace: 'pre-line' }}>{message}</div>
                  </div>
                </div>
              }
          />
        </Snackbar>
      </SnackbarContext.Provider>
  );
};

export const useSnackbar = () => useContext(SnackbarContext);
