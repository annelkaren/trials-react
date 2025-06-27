import React, { useContext, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Token, Visibility, VisibilityOff } from '@mui/icons-material';
import { useSnackbar } from '../../hooks/SnackbarProvider/SnackbarProvider';
import { updatePassword } from '../../shared/services/PersonasService';
import keycloakConf from '../../api/keycloakConf';

const CambioPasswordModal = ({ open, onClose }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { showSnackbar } = useSnackbar();
  const buttonStyle = { textTransform: 'none' };
  const { getToken } = useContext(keycloakConf);

  const [errors, setErrors] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const validatePassword = (password) => {
    const hasMinLength = password.length >= 8;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /\d/.test(password);
    return hasMinLength && hasLetter && hasNumber;
  };

  const handleUpdate = async () => {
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
      showSnackbar(alertMessages.join('\n'), "error");
    } else {

        try {
            const token = getToken();
            const data = { currentPassword, newPassword, confirmPassword  };
            const response = await updatePassword(token, data);

            if(response.status === 200){
                showSnackbar("Contraseña actualizada correctamente.");
            }else{
                console.log(response);
                
            }
            
        } catch (error) {
            console.log(error.response.data);
            
            if(error.response.data.message){
                showSnackbar("Ha ocurrido un error", "error");
            }else{
                showSnackbar(error.response.data.message, "error");
            }
           
            console.log(error);
            
        }
        
        
      console.log('Contraseña válida. Procediendo con actualización...');
      handleClose(); // Solo cerramos si todo es válido
    }

  };

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrors({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setShowPassword({
      current: false,
      new: false,
      confirm: false,
    });
    onClose(); 
  };

  const renderPasswordField = (
    label,
    value,
    onChange,
    error,
    helperText,
    show,
    toggle,
    fieldId
  ) => (
    <TextField
      fullWidth
      type={show ? 'text' : 'password'}
      label={label}
      margin="normal"
      value={value}
      onChange={onChange}
      error={Boolean(error)}
      helperText={helperText}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton onClick={() => toggle(fieldId)} edge="end">
              {show ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );

  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') {
          handleClose();
        }
      }}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Actualización de contraseña</DialogTitle>
      <DialogContent>
        {renderPasswordField(
          'Contraseña actual',
          currentPassword,
          (e) => setCurrentPassword(e.target.value),
          errors.currentPassword,
          errors.currentPassword,
          showPassword.current,
          togglePasswordVisibility,
          'current'
        )}
        {renderPasswordField(
          'Nueva contraseña',
          newPassword,
          (e) => setNewPassword(e.target.value),
          errors.newPassword,
          errors.newPassword,
          showPassword.new,
          togglePasswordVisibility,
          'new'
        )}
        {renderPasswordField(
          'Repetir nueva contraseña',
          confirmPassword,
          (e) => setConfirmPassword(e.target.value),
          errors.confirmPassword,
          errors.confirmPassword,
          showPassword.confirm,
          togglePasswordVisibility,
          'confirm'
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}  variant="outlined" className="button-close" style={{ ...buttonStyle, borderColor: '#636569', color: '#fff' }}>
          Cancelar
        </Button>
        <Button onClick={handleUpdate}  className="button-save"  variant="outlined" style={{ ...buttonStyle, borderColor: '#8c92bc', color: '#fff' }}
          >
          Actualizar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CambioPasswordModal;
