import React, { useState, useEffect } from 'react';
import {
  FormControl, FormLabel, RadioGroup, FormControlLabel, Radio,
  Select, MenuItem, InputLabel, Grid, Button, Divider,
  Box, TextField,
  FormHelperText
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchSalasById, findAllBloques, findAllJueces, findAllJuzgados } from '../../../Salas/SalasService';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import { create, update } from '../../SalasService';
import SweetAlertSave from '../../../../components/Alert/SweetAlertSave/SweetAlertSave';

const FormSala = ({ token, onAdd, onEdit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    estado: '',
    juez: null,  // Inicializado como null para manejar los cambios correctamente
    bloque: null, // Inicializado como null para manejar los cambios correctamente
    juzgado: null, // Inicializado como null para manejar los cambios correctamente
    version: null
  });

  const [bloques, setBloques] = useState([]);
  const [juzgados, setJuzgados] = useState([]);
  const [jueces, setJueces] = useState([]);
  const [errorMessages, setErrorMessages] = useState({});

  useEffect(() => {
    loadBloques();
    loadJuzgados();
    loadJueces();

    if (onEdit) {
      getById();
    } else {
      resetForm();
    }
  }, [onEdit, token]);

  const getById = async () => {
    try {
      const sala = await fetchSalasById(token, onEdit.id);
      console.log('la sala es:', sala);
      
      
      setFormData({
        id: sala.id,
        nombre: sala.nombre,
        estado: sala.estado,
        juez: sala.juez_id ? { id: sala.juez_id, version: sala.juez_version  } : null,
        bloque: sala.bloque ? { id: sala.bloque.id } : null,
        juzgado: sala.juzgado_id ? { id: sala.juzgado_id, version: sala.juzgado_version } : null,
        version: sala.version
      });
    } catch (error) {
      console.error('Error al obtener la sala:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      estado: '',
      juez: null,
      bloque: null,
      juzgado: null
    });
    setErrorMessages({});
  };

  const loadBloques = async () => {
    try {
      const bloques = await findAllBloques(token);
      setBloques(bloques || []);
    } catch (error) {
      console.log("Error al obtener los bloques");
    }
  };

  const loadJuzgados = async () => {
    try {
      const juzgados = await findAllJuzgados(token);
      setJuzgados(juzgados || []);
    } catch (error) {
      console.log("Error al obtener los Juzgados");
    }
  };

  const loadJueces = async () => {
    try {
      const jueces = await findAllJueces(token);
      setJueces(jueces || []);
    } catch (error) {
      console.log("Error al obtener los Jueces");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Definir las reglas de validación
    const rules = {
      nombre: { required: true },
      estado: { required: true },
      juez: { required: true },
      bloque: { required: true },
      juzgado: { required: true },
    };

    // Validar los campos del formulario
    const errors = validateFields(formData, rules);
    console.log(errors);

    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      console.log('error');
      return;
    }

    let formDataToSubmit = {
      ...formData,
      
    };

    console.log(formData);
    

    try {
      if (formData.id) {
        // Si existe un ID, es una actualización
        await update(token, formDataToSubmit);
      } else {
        // Si no existe un ID, es una creación
        await create(token, formDataToSubmit);
      }

      // Llamar a la función onAdd (si está definida) para actualizar la lista o realizar otras acciones
      if (onAdd) {
        onAdd();
      }

      // Resetear el formulario
      resetForm();

      // Mostrar mensaje de éxito
      SweetAlertSave.showSuccess();
    } catch (error) {
      // Manejar errores
      console.error('Error al guardar el registro:', error);
      SweetAlertSave.showError();
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleBloqueChange = (event) => {
    setFormData(prevFormData => ({
      ...prevFormData,
      bloque: { id: event.target.value } // Actualizar el objeto bloque
    }));
  };

  const handleJuzgadoChange = (event) => {
    setFormData(prevFormData => ({
      ...prevFormData,
      juzgado: {
        ...prevFormData.juzgado, // Mantén las propiedades existentes de juzgado
        id: event.target.value // Actualiza solo el id
      }
    }));
  };

  const handleJuecesChange = (event) => {
    setFormData(prevFormData => ({
      ...prevFormData,
      juez: {
        ...prevFormData.juez, // Mantén las propiedades existentes de juzgado
        id: event.target.value // Actualiza solo el id
      }
    }));
  };

  const handleEstadoChange = (event) => {
    setFormData(prevFormData => ({
      ...prevFormData,
      estado: event.target.value // Actualizar el estado
    }));
  };

  const handleCancel = () => {
    navigate('/api/core/salas');
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={4}>
          <Button type="submit" variant="contained" color="success">
            Guardar
          </Button>
          <Button
            type="button"
            variant="contained"
            color="error"
            onClick={handleCancel}
            style={{ marginLeft: '10px' }}
          >
            Cerrar
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ marginTop: 2 }}>
        <Divider />
      </Box>

      <Grid container spacing={2} sx={{ marginTop: 1 }}>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth margin="normal">
            <TextField
              name="nombre"
              inputProps={{  }}
              label="Nombre"
              variant="outlined"
              fullWidth
              value={formData.nombre}
              onChange={handleChange} // Actualización de campo de texto
              error={!!errorMessages.nombre}
              helperText={errorMessages.nombre}
              disabled={onEdit ? true : false}
            />
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth margin="normal">
            <InputLabel id="select-juzgado-label">Juzgado</InputLabel>
            <Select
              labelId="select-juzgado-label"
              value={formData.juzgado?.id || ''}
              onChange={handleJuzgadoChange} // Actualización de campo juzgado
              required
            >
              {juzgados.map((juzgado) => (
                <MenuItem key={juzgado.id} value={juzgado.id}>
                  {juzgado.nombre}
                </MenuItem>
              ))}
            </Select>
            {errorMessages.juzgado && <FormHelperText>{errorMessages.juzgado}</FormHelperText>}
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth margin="normal">
            <InputLabel id="select-jueces-label">Jueces</InputLabel>
            <Select
              labelId="select-jueces-label"
              value={formData.juez?.id || ''}
              onChange={handleJuecesChange} // Actualización de campo juez
              required
            >
              {jueces.map((juez) => (
                <MenuItem key={juez.id} value={juez.id}>
                  {juez.nombre}
                </MenuItem>
              ))}
            </Select>
            {errorMessages.juez && <FormHelperText>{errorMessages.juez}</FormHelperText>}
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl component="fieldset" margin="normal">
            <FormLabel component="legend">Horario</FormLabel>
            <RadioGroup value={formData.bloque?.id || ''} onChange={handleBloqueChange}>
              {bloques.map((bloque) => (
                <FormControlLabel
                  key={bloque.id}
                  value={bloque.id.toString()}
                  control={<Radio />}
                  label={`${bloque.horaInicial} - ${bloque.horaFinal}`}
                />
              ))}
            </RadioGroup>
            {errorMessages.bloque && <FormHelperText>{errorMessages.bloque}</FormHelperText>}
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth margin="normal">
            <InputLabel id="estado-label">Estado</InputLabel>
            <Select
              labelId="estado-label"
              name="estado"
              value={formData.estado || ''}
              onChange={handleEstadoChange}
              label="Activar o desactivar estado"
            >
              <MenuItem value="ACTIVE">Activo</MenuItem>
              <MenuItem value="INACTIVE">Inactivo</MenuItem>
            </Select>
            {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
          </FormControl>
        </Grid>
      </Grid>
    </form>
  );
};

export default FormSala;
