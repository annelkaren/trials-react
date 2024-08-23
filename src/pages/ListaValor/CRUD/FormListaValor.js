import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Grid,
  FormHelperText,
  MenuItem,
  Select,
  InputLabel,
  FormControl
} from '@mui/material';
import { create, update } from '../ListaValorService';
import { validateFields } from '../../../components/Alert/ValidationRequired/validationRequired';
import { useNavigate } from 'react-router-dom';
import SweetAlertSave from '../../../components/Alert/SweetAlertSave/SweetAlertSave';

const FormListaValor = ({ token, onAdd, onEdit }) => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    id: '',
    nombre: '',
    estado: ''
  });

  const [errorMessages, setErrorMessages] = useState({});

  useEffect(() => {
    if (onEdit) {
      setData(onEdit);
    } else {
      resetForm();
    }
  }, [onEdit]);

  const resetForm = () => {
    setData({
      id: '',
      nombre: '',
      estado: ''
    });
    setErrorMessages({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData({
      ...data,
      [name]: value,
    });
    setErrorMessages({
      ...errorMessages,
      [name]: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const rules = {
      nombre: { required: true },
      estado: { required: true }
    };

    const errors = validateFields(data, rules);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    let formData = {
      ...data,
      fechaEdita: new Date().toISOString(),
    };

    try {
      if (data.id) {
        await update(token, formData);
      } else {
        await create(token, formData);
      }

      if (onAdd) {
        onAdd();
      }

      resetForm();
      SweetAlertSave.showSuccess();
    } catch (error) {
      console.error('Error al guardar el registro:', error);
      SweetAlertSave.showError();
    }
  };

  const handleCancel = () => {
    navigate('/api/core/listavalor');
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            name="nombre"
            label="Nombre *"
            variant="outlined"
            fullWidth
            value={data.nombre}
            onChange={handleChange}
            error={!!errorMessages.nombre}
          />
          {errorMessages.nombre && <FormHelperText error>{errorMessages.nombre}</FormHelperText>}
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth variant="outlined" error={!!errorMessages.estado}>
            <InputLabel id="estado-label">Estado *</InputLabel>
            <Select
              labelId="estado-label"
              name="estado"
              value={data.estado}
              onChange={handleChange}
              label="Estado"
            >
              <MenuItem value="A">Activo</MenuItem>
              <MenuItem value="I">Inactivo</MenuItem>
            </Select>
            {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
          </FormControl>
        </Grid>
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Button type="submit" variant="contained" color="success">
          Guardar
        </Button>
        <Button
          variant="outlined"
          color="error"
          onClick={handleCancel}
          style={{ marginLeft: '10px', backgroundColor: 'red', color: 'white' }}
        >
          Cancelar
        </Button>
      </Box>
    </form>
  );
};

export default FormListaValor; 
