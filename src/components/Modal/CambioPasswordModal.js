import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from '@mui/material';

const CambioPaswwordModal = ({ open, onClose }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const validatePassword = (password) => {
    const hasMinLength = password.length >= 8;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /\d/.test(password);
    return hasMinLength && hasLetter && hasNumber;
  };

  const handleUpdate = () => {
    const newErrors = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    };
    const alertMessages = [];

    if (!currentPassword) {
      newErrors.currentPassword = 'La contraseña actual es requerida.';
      alertMessages.push(newErrors.currentPassword);
    }

    if (!validatePassword(newPassword)) {
      newErrors.newPassword =
        'Debe tener al menos 8 caracteres, una letra y un número.';
      alertMessages.push(newErrors.newPassword);
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden.';
      alertMessages.push(newErrors.confirmPassword);
    }

    setErrors(newErrors);

    if (alertMessages.length > 0) {
      alert(alertMessages.join('\n'));
    } else {
      console.log('Contraseña válida. Procediendo con actualización...');
      // Aquí se colocaría la lógica con axios
      onClose(); // Cierra el modal
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Actualización de contraseña</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          type="password"
          label="Contraseña actual"
          margin="normal"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={Boolean(errors.currentPassword)}
          helperText={errors.currentPassword}
        />
        <TextField
          fullWidth
          type="password"
          label="Nueva contraseña"
          margin="normal"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={Boolean(errors.newPassword)}
          helperText={errors.newPassword}
        />
        <TextField
          fullWidth
          type="password"
          label="Repetir nueva contraseña"
          margin="normal"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Cancelar
        </Button>
        <Button onClick={handleUpdate} color="primary" variant="contained">
          Actualizar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CambioPaswwordModal;
