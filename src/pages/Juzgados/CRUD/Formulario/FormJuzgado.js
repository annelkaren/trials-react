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
import { addJuzgado, updateJuzgado } from '../../JuzgadosService'; 
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import SweetAlertSave from '../../../../components/Alert/SweetAlertSave/SweetAlertSave'; 
import { useNavigate } from 'react-router-dom'; 
import { fetchMaterias } from '../../../Materias/MateriasService';

const FormJuzgado = ({ token, onAddJuzgado, juzgadoToEdit }) => {
  const navigate = useNavigate();

  const [juzgado, setJuzgado] = useState({
    id: '',
    nombre: '',
    materia: '',
    domicilio: '1',
    distrito: '1',
    estado: '',
    fechaAlta: '',
    fechaEdita: '',
  });

  const [materias, setMaterias] = useState([]);
  const [errorMessages, setErrorMessages] = useState({});

  useEffect(() => {
    const loadMaterias = async () => {
      try {
        const materiasData = await fetchMaterias(token);
        setMaterias(materiasData);

        if (juzgadoToEdit) {
          // Validar si materia del juzgado a editar está en la lista
          const materiaExists = materiasData.some(materia => materia.id === juzgadoToEdit.materia);
          setJuzgado({
            ...juzgadoToEdit,
            materia: materiaExists ? juzgadoToEdit.materia : '', // Solo establece si existe
          });
        } else {
          resetForm();
        }
      } catch (error) {
        console.error('Error al obtener materias:', error);
      }
    };

    loadMaterias();
  }, [juzgadoToEdit, token]);

  const resetForm = () => {
    setJuzgado({
      id: '',
      nombre: '',
      materia: '',
      domicilio: '1',
      distrito: '1',
      estado: '',
      fechaAlta: '',
      fechaEdita: '',
    });
    setErrorMessages({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJuzgado({
      ...juzgado,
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
      estado: { required: true },
      materia: { required: true },
    };

    const errors = validateFields(juzgado, rules);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    let formData = {
      ...juzgado,
      fechaEdita: new Date().toISOString(),
    };

    try {
      if (juzgado.id) {
        await updateJuzgado(token, formData);
      } else {
        await addJuzgado(token, formData);
      }

      if (onAddJuzgado) {
        onAddJuzgado();
      }

      resetForm();
      SweetAlertSave.showSuccess();
    } catch (error) {
      console.error('Error al guardar juzgado:', error);
      SweetAlertSave.showError();
    }
  };

  const handleCancel = () => {
    navigate('/api/core/juzgados');
  };

  return (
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
              <MenuItem value="A">Activo</MenuItem>
              <MenuItem value="I">Inactivo</MenuItem>
            </Select>
            {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth variant="outlined" error={!!errorMessages.materia}>
            <InputLabel id="materia-label">Materia *</InputLabel>
            <Select
              labelId="materia-label"
              name="materia"
              value={juzgado.materia } 
              onChange={handleChange}
              label="Materia"
            >
              {materias.map((materia) => (
                <MenuItem key={materia.id} value={materia.id}>{materia.nombre}</MenuItem>
              ))}
            </Select>
            {errorMessages.materia && <FormHelperText>{errorMessages.materia}</FormHelperText>}
          </FormControl>
        </Grid>
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Button type="submit" variant="contained" color="success">
          {juzgado.id ? "Actualizar" : "Guardar"}
        </Button>
        <Button
          variant="outlined"
          color="error"
          onClick={handleCancel}
          style={{ marginLeft: '10px', backgroundColor: 'red', color: 'white' }}
        >
          Salir
        </Button>
      </Box>
    </form>
  );
};

export default FormJuzgado;
