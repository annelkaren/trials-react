import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Chip,
  Box,
  Grid,
  FormHelperText,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Divider,
  Switch,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import { addOficialia, updateOficialia, fetchSedesDomicilio, fetchOficialiasById } from '../../OficialiasService';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import { fetchJuzgadoById } from '../../../../shared/services/JuzgadosService';
import { fetchTipoOficialia } from '../../../../shared/services/TipoOficialiaService';
import { fetchMaterias } from '../../../Materias/MateriasService';
import { fetchJuzgados } from '../../../../shared/services/JuzgadosService';
import { useNavigate } from 'react-router-dom';
import { useToastAlert } from '../../../../components/Alert/ToastAlertSave/ToastAlertSave';
import { useToastAlertUpdate } from '../../../../components/Alert/ToastAlertUpdate/ToastAlertUpdate';
import { useToastAlertValidation } from '../../../../components/Alert/ToastAlertValidation/ToastAlertValidation';

const FormOficialia = ({ token, onAddOficialia, oficialiaToEdit }) => {
  const navigate = useNavigate();
  const { showSnackbar, showConfirmDialog } = useToastAlert();
  const { showSnackbar: showAlertValidate } = useToastAlertValidation();
  const { showSnackbar: showUpdateSnackbar } = useToastAlertUpdate();

  const [formData, setFormData] = useState({
    id: '',
    nombre: '',
    responsable: '',
    estado: 'ACTIVE',
    juzgadoId: '',
    materiaNombres: [],
    materiaId:[],
    sede: {
      id: ''
    },
    tipo: {
      id: ''
    },
  });

  const [materias, setMaterias] = useState([]);
  const [juzgados, setJuzgados] = useState([]);
  const [materiaId, setMateriaId] = useState([]);
  const [errorMessages, setErrorMessages] = useState({});
  const [sedes, setSedes] = useState([]);
  const [tipos, setTipoOficialias] = useState([]);
  const [tipoOfi, setTipoNombre] = useState("");  
  
  
  const [materiaToAdd, setMateriaToAdd] = useState('');
  const [singleSelect, setSingleSelect] = useState(false); 



  useEffect(() => {
    loadMaterias();
    loadJuzgados();
    loadSedesAndDomicilios();
    loadTipoOficialia();
    if(formData.tipoOficialiaNombre === 'Mayor' ){
      setSingleSelect(true);
    }
    if (oficialiaToEdit) {
      getOficialiaById();
      getJuzgado();
      setMateriaId(prevMateriaId => [...prevMateriaId, ...oficialiaToEdit.materiaId]);
      setFormData({
        ...oficialiaToEdit,
        sede: oficialiaToEdit.sede || { id: oficialiaToEdit.sedeId },
        tipo: oficialiaToEdit.tipo || { id: '' },
        materiaNombres: oficialiaToEdit.materiaNombres || [],
        materiaId: oficialiaToEdit.materiaId || [],
      });
    } else {
      setFormData((prevData) => ({
        ...prevData,
        estado: 'ACTIVE',
      }));
    }
  }, [token, oficialiaToEdit]);

  const loadTipoOficialia = async () => {
    try {
      const tipoOficialiaData = await fetchTipoOficialia(token);
      if (Array.isArray(tipoOficialiaData)) {
        setTipoOficialias(tipoOficialiaData);
      } else {
        console.error('La respuesta no es un array:', tipoOficialiaData);
      }
    } catch (error) {
      console.error('Error al obtener los tipos de oficialia:', error);
    }
  };

  const loadMaterias = async () => {
    try {
      const materias = await fetchMaterias(token);
      setMaterias(materias);
    } catch (error) {
      console.error('Error al obtener materias:', error);
    }
  };

  const loadJuzgados = async () => {
    try {
      const juzgados = await fetchJuzgados(token, 0, 20);
      setJuzgados(juzgados.content || []);
    } catch (error) {
      console.error("Error al obtener los Juzgados");
    }
  };


  const loadSedesAndDomicilios = async () => {
    try {
      const response = await fetchSedesDomicilio(token);
      if (response && Array.isArray(response.content)) {
        setSedes(response.content);
      } else {
        console.error('La respuesta no contiene un array en `content`:', response);
      }
    } catch (error) {
      console.error('Error al obtener las sedes:', error);
    } 
  };
  
  const handleJuzgadoChange = (event) => {
    const selectedValue = event.target.value;

    setFormData(prevFormData => ({
      ...prevFormData,
      juzgadoId: selectedValue
    }));

    
    if (selectedValue !== '' && selectedValue !== 'Null') {
      setErrorMessages(prevErrors => ({
        ...prevErrors,
        juzgado: ''
      }));
    }
  };


  const handleAddMateria = (selectedValue) => {
    
    if (singleSelect) {
      setFormData(prevFormData => ({
        ...prevFormData,
        materiaNombres: [selectedValue.nombre],
        materiaId: [selectedValue.id],
      }));
      setMateriaId(prevMateriaId => [...prevMateriaId, selectedValue.id]);

    } else {
      if (selectedValue.id) {
        const isMateriaExist = formData.materiaNombres.includes(selectedValue.nombre);
        
        if (!isMateriaExist) {
          setFormData(prevFormData => ({
            ...prevFormData,
            materiaNombres: [
              ...prevFormData.materiaNombres,
              selectedValue.nombre
            ],
            materiaId: [
              ...prevFormData.materiaId,
              selectedValue.id 
            ]
          }));
          setMateriaId(prevMateriaId => [...prevMateriaId, selectedValue.id]);

        }
      }
    }
  
    setMateriaToAdd(''); // Limpiar el campo de entrada
  };
  
  const handleDeleteMateria = (materiaToDelete) => {
    setFormData(prevFormData => ({
      ...prevFormData,
      materiaNombres: prevFormData.materiaNombres.filter(materia => materia !== materiaToDelete),
      materiaId: prevFormData.materiaId.filter((id, index) => prevFormData.materiaNombres[index] !== materiaToDelete)
    }));
  };
  

  const getOficialiaById = function () {
    const loadbyId = async () => {
      try {
        const oficialia = await fetchOficialiasById(token, oficialiaToEdit.id);
        setFormData(prevFormData => ({
          ...prevFormData,
          id: oficialia.id,
          nombre: oficialia.nombre,
          tipo: oficialia.tipo
        }));

      } catch (error) {
        console.error('Error al obtener oficialia:', error);
      }
    }
    loadbyId();

  }
  const getJuzgado = function () {
    const loadbyIdA = async () => {
      try {
        const juzgado = await fetchJuzgadoById(token, oficialiaToEdit.juzgadoId);
        setFormData(prevFormData => ({
          ...prevFormData,
          juzgadoId: juzgado.id
        }));
      } catch (error) {
        console.error('Error al obtener la juzgado:', error);
      }
    }
    loadbyIdA();
  }

  const clearMaterias = () => {
    setFormData(prevFormData => ({
      ...prevFormData,
      materiaNombres: [], 
      materiaId: [] 
    }));
  };



  const resetForm = () => {
    setMateriaId([]);
    setFormData({
      id: '',
      nombre: '',
      responsable: '',
      estado: 'ACTIVE',
      juzgadoId: '',
      materiaNombres: [],
      materiaId: '',
      sede: {
        id: ''
      },
      tipo: {
        id: ''
      },
    });
    setErrorMessages({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'tipo.id') {
      const selectedTipoOficialia = tipos.find(tipo => tipo.id === value);
      setTipoNombre(selectedTipoOficialia ? selectedTipoOficialia.nombre : "");
      if(selectedTipoOficialia.nombre === 'Mayor' ){
        setSingleSelect(true);
        clearMaterias();
        }else{
          setSingleSelect(false);
          clearMaterias();
        } 
    }
    if (name.startsWith('sede.')) {
      const fieldName = name.split('.')[1];
      setFormData(prevData => ({
        ...prevData,
        sede: { ...prevData.sede, [fieldName]: value }
      }));
    } else if (name.startsWith('tipo.')) {
      const fieldName = name.split('.')[1];
      setFormData(prevData => ({
        ...prevData,
        tipo: { ...prevData.tipo, [fieldName]: value }
      }));
    } else {
      setFormData(prevData => ({
        ...prevData,
        [name]: value
      }));
    }

    setErrorMessages(prevErrors => ({
      ...prevErrors,
      [name]: ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const rules = {
      nombre: { required: true },
      estado: { required: true },
      "tipo.id" : { required: true },
      "sede.id": { required: true }
    };

    const errors = validateFields(formData, rules, showAlertValidate);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    const ids = materias
      .filter(obj => formData.materiaId.includes(obj.id))
      .map(obj => ({ id: obj.id}));

    let formDataToSubmit = {
      id: formData.id,
      estado: formData.estado,
      tipoOficialia: { id: formData.tipo.id },
      nombre: formData.nombre,
      responsable: formData.responsable,
      sede: { id: formData.sede.id },
      juzgado: { id: formData.juzgadoId },
      audit: {},
      "materia": ids
    };
    try {
      if (formData.id) {
        await updateOficialia(token, formDataToSubmit);
        showUpdateSnackbar('Registro actualizado con éxito', 'success');
      } else {



        await addOficialia(token, formDataToSubmit);
        showSnackbar('Registro guardado con éxito', 'success');
      }

      if (onAddOficialia) {
        onAddOficialia();
      }

      resetForm();
    } catch (error) {
      console.error('Error al guardar oficialia:', error);
      showSnackbar('¡Algo salió mal!', 'error');
    }
  };

  const handleCancel = () => {
    navigate('/api/core/oficialias');
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={4}>
          <Button type="button" onClick={handleSubmit} variant="contained" color="success">
            Guardar
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={handleCancel}
            style={{ marginLeft: '10px', backgroundColor: 'red', color: 'white' }}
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
            name="nombre"
            label="Nombre"
            variant="outlined"
            fullWidth
            value={formData.nombre}
            onChange={handleChange}
            error={!!errorMessages.nombre}
          />
          {errorMessages.nombre && <FormHelperText error>{errorMessages.nombre}</FormHelperText>}
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
        <FormControl fullWidth variant="outlined" error={!!errorMessages['tipo.id']}>
            <InputLabel id="tipo-label">Tipo Oficialia</InputLabel>
            <Select
              labelId="tipo-label"
              name="tipo.id"
              value={formData.tipo.id}
              onChange={handleChange}
              label="Tipo Oficialia"
              error={!!errorMessages['tipo.id']}
            >
              {tipos.map((tipo) => (
                <MenuItem key={tipo.id} value={tipo.id}>{tipo.nombre}</MenuItem>
              ))}
            </Select>
            {errorMessages['tipo.id'] && <FormHelperText>{errorMessages['tipo.id']}</FormHelperText>}
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth variant="outlined" error={!!errorMessages.juzgado}>
            <InputLabel id="select-juzgado-label">JuzgadoYE</InputLabel>
            <Select
              labelId="select-juzgado-label"
              value={formData.juzgadoId}
              onChange={handleJuzgadoChange}
              label="Juzgado"
              required
            >
              <MenuItem value={null}>N/A</MenuItem>
              {juzgados.map((juzgado) => (
                <MenuItem key={juzgado.id} value={juzgado.id}>
                  {juzgado.nombre}
                </MenuItem>
              ))}
            </Select>
            {errorMessages.juzgado && <FormHelperText>{errorMessages.juzgado}</FormHelperText>}
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={12} md={8}>
          <FormControl fullWidth variant="outlined" error={!!errorMessages['sede.id']}>
            <InputLabel id="sede-label">Domicilios</InputLabel>
            <Select
              labelId="sede-label"
              name="sede.id"
              value={formData.sede.id}
              onChange={handleChange}
              label="Domicilios"
              error={!!errorMessages['sede.id']}
            >
              {sedes.map((sede) => (
                <MenuItem key={sede.IdSedes} value={sede.IdSedes}>{sede.sedeNombre}, C.{sede.calle}, No.{sede.exterior}, Col:{sede.colonia}, {sede.estadoRepublica}, CP:{sede.codigoPostal}</MenuItem>
              ))}
            </Select>
            {errorMessages['sede.IdSedes'] && <FormHelperText>{errorMessages['sede.IdSedes']}</FormHelperText>}
          </FormControl>

            <h3>Materia</h3>
            {formData.materiaNombres.map((materia, index) => (
              <Chip
                key={index}
                label={materia}
                onDelete={() => handleDeleteMateria(materia)}
                style={{ marginRight: 5, marginBottom: 5 }}
              />
            ))}

            <h3>Agregar Materia</h3>
            <Select
              value={materiaToAdd.id || ''}
              onChange={(e) => {
                const selectedValue = e.target.value;
                setMateriaToAdd(selectedValue.id);
                handleAddMateria(selectedValue); // Llama a la función con el ID de la materia
              }}
              displayEmpty
              renderValue={materiaToAdd !== '' ? undefined : () => 'Seleccionar Materia'}
              labelId="materia-label1"
              name="materiaId"
            >
              {materias.map((materia) => (
                <MenuItem key={materia.id} value={materia}>{materia.nombre}</MenuItem>
              ))}
              {/* Agrega más opciones aquí */}
            </Select>
            {errorMessages['sede.IdSedes'] && <FormHelperText>{errorMessages['sede.IdSedes']}</FormHelperText>}
          </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth variant="outlined">
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.estado === "ACTIVE"}
                  onChange={(event) => handleChange({
                    target: {
                      name: 'estado',
                      value: event.target.checked ? 'ACTIVE' : 'INACTIVE'
                    }
                  })}
                  color="primary"
                />
              }
              label="Activar Oficialia"
            />
            {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
          </FormControl>
        </Grid>
      </Grid>
    </form>
  );
};

export default FormOficialia;