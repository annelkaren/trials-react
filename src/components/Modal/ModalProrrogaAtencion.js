import  { useState } from 'react';
import {
  Modal as MuiModal,
  Box,
  Typography,
  Button,
  IconButton,
  Divider,
  TextField
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  color: 'text.primary',
  borderRadius: '8px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
  p: 2,
  maxWidth: '700px',
  width: '100%',
};

const ModalProrrogaAtencion = ({ isOpen, handleClose, expediente, handleSave }) => {
  const [motivoProrroga, setMotivoProrroga] = useState('');
  const [fechaProrroga, setFechaProrroga] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!motivoProrroga || !fechaProrroga) {
      setError('Por favor completa todos los campos.');
      return;
    }

    handleSave({ motivoProrroga, fechaProrroga, expediente });


    setMotivoProrroga('');
    setFechaProrroga('');
    setError('');
    handleClose();
  };

  return (
    <MuiModal
      open={isOpen}
      onClose={handleClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Box sx={style}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography id="modal-title" variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
            Solicitar prórroga de atención
          </Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider sx={{ my: 1 }} />

        <Typography sx={{ mt: 2 }}>
          Motivo de la prórroga:
        </Typography>
        <TextField
          value={motivoProrroga}
          onChange={(e) => setMotivoProrroga(e.target.value)}
          fullWidth
          multiline
          rows={3}
          placeholder="Describe el motivo por el cual solicitas la prórroga"
          sx={{ mt: 1 }}
        />

        <Typography sx={{ mt: 3 }}>
          Fecha límite propuesta:
        </Typography>
        <TextField
          type="date"
          value={fechaProrroga}
          onChange={(e) => setFechaProrroga(e.target.value)}
          fullWidth
          InputLabelProps={{ shrink: true }}
          sx={{ mt: 1 }}
        />

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        <Box display="flex" justifyContent="flex-end" sx={{ mt: 4 }}>
          <Button
            variant="outlined"
            className="button-close"
            onClick={() => {
              handleClose();
              setMotivoProrroga('');
              setFechaProrroga('');
              setError('');
            }}
            sx={{ mr: 2 }}
          >
            Cancelar
          </Button>
          <Button
            className="button-save"
            variant="contained"
            onClick={handleConfirm}
            disabled={!motivoProrroga || !fechaProrroga}
          >
            Aceptar
          </Button>
        </Box>
      </Box>
    </MuiModal>
  );
};

export default ModalProrrogaAtencion;
