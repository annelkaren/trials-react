import React, { useState, useEffect } from 'react';
import {
  FormControl, FormLabel, RadioGroup, FormControlLabel, Radio,
  Select, MenuItem, InputLabel, Grid, Button, Divider,
  Box, TextField
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchSalasById, findAllBloques, findAllJueces, findAllJuzgados } from '../../../Salas/SalasService';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import { create, update } from '../../SalasService';
import SweetAlertSave from '../../../../components/Alert/SweetAlertSave/SweetAlertSave';

const FormSala = ({ token, onAdd, onEdit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    id: '',
    nombre: '',
    estado: '',
    juez: '',
    bloque: '',
    juzgado: ''
  });

  const [bloques, setBloques] = useState([]);
  const [juzgados, setJuzgados] = useState([]);
  const [jueces, setJueces] = useState([]);
  const [errorMessages, setErrorMessages] = useState({});

  const [selectedBloque, setSelectedBloque] = useState('');
  const [selectedJuzgado, setSelectedJuzgado] = useState('');
  const [selectedJueces, setSelectedJueces] = useState('');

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
      console.log(sala);

      setFormData(sala);
      setSelectedBloque(sala.bloque.id);
      setSelectedJuzgado(sala.juzgado_id);
      setSelectedJueces(sala.juez_id);
    } catch (error) {
      console.error('Error al obtener la sala:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      nombre: '',
      estado: '',
      juez: '',
      bloque: '',
      juzgado: ''
    });
    setErrorMessages({});
    setSelectedBloque('');
    setSelectedJuzgado('');
    setSelectedJueces('');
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
      juez: { required: true },
      bloque: { required: true },
      juzgado: { required: true },
    };

    console.log(rules);
    

    // Validar los campos del formulario
    const errors = validateFields(formData, rules);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      console.log('errores');
      
      return;
    }
    console.log(formData);
    
    let formDataToSubmit = {
      ...formData,
      audit: {}, 
    };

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
    setSelectedBloque(event.target.value);
  };

  const handleJuzgadoChange = (event) => {
    setSelectedJuzgado(event.target.value);
  };

  const handleJuecesChange = (event) => {
    setSelectedJueces(event.target.value);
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
              inputProps={{ minLength: 3, maxLength: 100 }}
              label="Nombre"
              variant="outlined"
              fullWidth
              value={formData.nombre}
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
              value={selectedJuzgado}
              onChange={handleJuzgadoChange}
              required={true}
            >
              {juzgados.map((juzgado) => (
                <MenuItem key={juzgado.id} value={juzgado.id}>
                  {juzgado.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth margin="normal">
            <InputLabel id="select-jueces-label">Jueces</InputLabel>
            <Select
              labelId="select-jueces-label"
              value={selectedJueces}
              onChange={handleJuecesChange}
              required={ true }
            >
              {jueces.map((juez) => (
                <MenuItem key={juez.id} value={juez.id}>
                  {juez.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl component="fieldset" margin="normal">
            <FormLabel component="legend">Horario</FormLabel>
            <RadioGroup value={selectedBloque} onChange={handleBloqueChange}>
              {bloques.map((bloque) => (
                <FormControlLabel
                  key={bloque.id}
                  value={bloque.id.toString()}
                  control={<Radio />}
                  label={`${bloque.horaInicial} - ${bloque.horaFinal}`}
                  required={ true }
                />
              ))}
            </RadioGroup>
          </FormControl>
        </Grid>

      </Grid>
    </form>
  );
};

export default FormSala;
