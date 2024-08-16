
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
  FormControl,
} from '@mui/material';
import GenericModal from '../../../../components/Modal/Modal';
import { addJuzgado, updateJuzgado } from '../../JuzgadosService';

const FormJuzgado = ({ token, onAddJuzgado, juzgadoToEdit, onEdit }) => {
  const [juzgado, setJuzgado] = useState({
    id: '',
    nombre: '',
    materia: '',
    domicilio: '',
    distrito: '',
    estado: '',
  });

  const [isOpen, setIsOpen] = useState(false);
  const [errorMessages, setErrorMessages] = useState({});

  useEffect(() => {
    if (juzgadoToEdit) {
      setJuzgado(juzgadoToEdit);
      setIsOpen(true); // Abre el modal si se está editando
    } else {
      setJuzgado({
        id: '',
        nombre: '',
        materia: '',
        domicilio: '',
        distrito: '',
        estado: '',
      });
    }
  }, [juzgadoToEdit]);

  const handleChange = (e) => {
    setJuzgado({
      ...juzgado,
      [e.target.name]: e.target.value,
    });
    setErrorMessages({
      ...errorMessages,
      [e.target.name]: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let errors = {};
    if (!juzgado.nombre) {
      errors.nombre = 'Este campo es obligatorio';
    }
    if (!juzgado.estado) {
      errors.estado = 'Este campo es obligatorio';
    }
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    const formData = {
      ...juzgado,
      audit: {
        fechaEdita: new Date().toISOString(),
        usuarioEdita: "3fa85f64-5717-4562-b3fc-2c963f66afa6", 
      },
    };

    try {
      // Actualiza si hay un ID
      if (juzgado.id) {
        await updateJuzgado(token, formData);
        if (onEdit) {
          onEdit();
        }
      } else {
        await addJuzgado(token, formData);
        if (onAddJuzgado) {
          onAddJuzgado();
        }
      }
      handleClose();
    } catch (error) {
      console.error('Error al guardar juzgado:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setJuzgado({
      id: '',
      nombre: '',
      materia: '',
      domicilio: '',
      distrito: '',
      estado: '',
    });
    setErrorMessages({});
  };

  return (
    <>
      <Button variant="contained" color="success" onClick={() => setIsOpen(true)}>
        Crear Nuevo Juzgado
      </Button>
      <GenericModal isOpen={isOpen} handleClose={handleClose} title={juzgado.id ? "Editar Juzgado" : "Crear Nuevo Juzgado"}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="nombre"
                label="Nombre del Juzgado *"
                variant="outlined"
                fullWidth
                value={juzgado.nombre}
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
                  value={juzgado.estado}
                  onChange={handleChange}
                  label="Estado"
                >
                  <MenuItem value="A">A</MenuItem>
                  <MenuItem value="I">I</MenuItem>
                  <MenuItem value="D">D</MenuItem>
                </Select>
                {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="materia"
                label="Materia"
                variant="outlined"
                fullWidth
                value={juzgado.materia}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="domicilio"
                label="Dirección"
                variant="outlined"
                fullWidth
                value={juzgado.domicilio}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="distrito"
                label="Distrito"
                variant="outlined"
                fullWidth
                value={juzgado.distrito}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
          <Box sx={{ marginTop: 2 }}>
            <Button type="submit" variant="contained" color="success">
              {juzgado.id ? "Actualizar Juzgado" : "Crear Juzgado"}
            </Button>
          </Box>
        </form>
      </GenericModal>
    </>
  );
};

export default FormJuzgado;
