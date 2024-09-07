import React, { useState, useEffect } from 'react';
import {
  FormControl, FormLabel, RadioGroup, FormControlLabel, Radio,
  Select,
  MenuItem,
  InputLabel,
  Grid,
  Button,
  Divider,
  Box,
  TextField
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchSalasById, findAllBloques, findAllJueces, findAllJuzgados } from '../../../Salas/SalasService';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import { create, update } from '../../../Sedes/SedeService';
import SweetAlertSave from '../../../../components/Alert/SweetAlertSave/SweetAlertSave';

const FormSala = ({ token, onAdd, onEdit }) => {
  const navigate = useNavigate();

  const [sala, setSala] = useState({
    id: '',
    nombre: '',
    estado: '',
    juez: '',
    bloque: '',
    juzgado: ''
  });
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
      setSala(sala);
      setFormData(sala);
      setSelectedBloque(sala.bloque);
      setSelectedJuzgado(sala.juzgado);
    } catch (error) {
      console.error('Error al obtener la sala:', error);
    }
  };

  const resetForm = () => {
    setSala({
      id: '',
      nombre: '',
      estado: '',
      juez: '',
      bloque: '',
      juzgado: ''
    });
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
    const rules = {
      nombre: { required: true },
      estado: { required: true },
      juez: { required: true },
      bloque: { required: true },
      juzgado: { required: true },
    };

    const errors = validateFields(formData, rules);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    let formDataToSubmit = {
      ...formData,
      bloque: selectedBloque,
      juzgado: selectedJuzgado,
      audit: {}
    };

    try {
      if (formData.id) {
        await update(token, formDataToSubmit);
      } else {
        await create(token, formDataToSubmit);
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

  let handleChange = '';

  return (
    <form >
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={4}>
          <Button type="button" onClick={handleSubmit} variant="contained" color="success">
            Guardar
          </Button>
          <Button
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
        <TextField
            name="Sede"
            inputProps={{ minLength: 3, maxLength: 100 }}
            label="Sede"
            variant="outlined"
            fullWidth
            value={formData.sede}
            onChange={handleChange}
            error={!!errorMessages.nombre}
          />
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
                />
              ))}
            </RadioGroup>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth margin="normal">
            <InputLabel id="select-juzgado-label">Juzgado</InputLabel>
            <Select
              labelId="select-juzgado-label"
              value={selectedJuzgado}
              onChange={handleJuzgadoChange}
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
            >
              {jueces.map((juez) => (
                <MenuItem key={juez.id} value={juez.id}>
                  {juez.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

      </Grid>



    </form>
  );
}

export default FormSala;
