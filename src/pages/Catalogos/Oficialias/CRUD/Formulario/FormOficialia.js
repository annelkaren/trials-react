import React, { useState, useEffect } from 'react';
import {
  TextField, Chip, Box, Grid, FormHelperText, MenuItem,
  Select, InputLabel, FormControl, Autocomplete, FormLabel,
  Typography, Checkbox, FormControlLabel
} from '@mui/material';
import { addOficialia, updateOficialia, fetchOficialiasById } from '../../OficialiasService';
import { fetchSedesDomicilio } from '../../../../Catalogos/Sedes/SedeService';
import { validateFields } from '../../../../../components/Alert/ValidationRequired/validationRequired';
import { fetchTipoOficialia } from '../../../../../shared/services/TipoOficialiaService';
import { fetchMaterias } from '../../../Materias/MateriasService';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from '../../../../../hooks/SnackbarProvider/SnackbarProvider';
import { fetchJuzgadoByOficialiaId } from '../../../../../shared/services/JuzgadosService';
import { fetchJuzgadosAutocomplete } from '../../../../../shared/services/JuzgadosService';
import Acciones from '../../../../../components/Acciones/Acciones';
import Breadcrumbs from '../../../../../components/Breadcrumb/breadcrumbs';
import { fetchCatalogo } from '../../../../../shared/services/CatalogoListService';

const FormOficialia = ({ token, onAddOficialia, oficialiaToEdit }) => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const [formData, setFormData] = useState({
    id: '',
    nombre: '',
    responsable: '',
    estado: 'ACTIVE',
    juzgadoId: '',
    materiaNombres: [],
    materiaId: [],
    sede: {
      id: ''
    },
    tipo: {
      id: '',
      nombre: ''
    },
  });

  const [materias, setMaterias] = useState([]);
  const [juzgados, setJuzgados] = useState([]);
  const [errorMessages, setErrorMessages] = useState({});
  const [sedes, setSedes] = useState([]);
  const [tipos, setTipoOficialias] = useState([]);
  const [materiaToAdd, setMateriaToAdd] = useState('');
  const [juzgadosSeleccionados, setJuzgadosSeleccionados] = useState([]);
  const [tipoDocumentoSeleccionado, setTipoDocumentoSeleccionado] = useState([]);
  const [tiposDocumentosSeleccionados, setTiposDocumentosSeleccionados] = useState([]);
  const [tiposDocumentos, setTiposDocumentos] = useState([]);

  useEffect(() => {
    loadMaterias();
    loadJuzgados();
    loadSedesAndDomicilios();
    loadTipoOficialia();

    if (oficialiaToEdit) {
      getOficialiaById();
      getJuzgadoByOficialiaId();
        
      setTiposDocumentosSeleccionados(oficialiaToEdit.tipoDocumentos);

      if (oficialiaToEdit.tipo && oficialiaToEdit.tipo.nombre === "Mayor") {
        setFormData(prevData => ({
          ...prevData,
          materiaNombres: oficialiaToEdit.materiaNombres ? [oficialiaToEdit.materiaNombres[0]] : [],
          materiaId: oficialiaToEdit.materiaId ? [oficialiaToEdit.materiaId[0]] : [],
        }));
        setJuzgadosSeleccionados(prevJuzgados =>
          prevJuzgados.length > 0 ? [prevJuzgados[0]] : []
        );
      } else {

        setFormData(prevData => ({
          ...prevData,
          ...oficialiaToEdit,
          sede: oficialiaToEdit.sede || { id: oficialiaToEdit.sedeId },
          tipo: oficialiaToEdit.tipo || { id: '', nombre: '' },
          materiaNombres: oficialiaToEdit.materiaNombres || [],
          materiaId: oficialiaToEdit.materiaId || [],
          juzgadoId: oficialiaToEdit.juzgadoId || ''
        }));

       
      }
    } else {
      setFormData((prevData) => ({
        ...prevData,
        estado: 'ACTIVE',
      }));
    }
  }, [token, oficialiaToEdit]);

  useEffect(() => {
    const loadTiposDocumentos = async () => {
      try {
        // Replace this with your actual API call to fetch tipos de documentos
        const response = await fetchCatalogo(token, 'tipoEntrada');
        if (Array.isArray(response)) {
          setTiposDocumentos(response);
        } else {
          console.error('La respuesta no es un array:', response);
        }
      } catch (error) {
        console.error('Error al obtener los tipos de documentos:', error);
      }
    };

    loadTiposDocumentos();
  }, [token]);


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
      const juzgadosData = await fetchJuzgadosAutocomplete(token, 0, 20);
      setJuzgados(juzgadosData || []);
    } catch (error) {
      console.error('Error al obtener los Juzgados:', error);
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


  const handleAddMateria = (selectedValue) => {
    const isMayor = formData.tipo.nombre === "Mayor";

    if (isMayor) {
      setFormData(prevFormData => ({
        ...prevFormData,
        materiaNombres: [selectedValue.nombre],
        materiaId: [selectedValue.id],
      }));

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

        }
      }
    }

    setMateriaToAdd('');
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

        getJuzgadoByOficialiaId();

      } catch (error) {
        console.error('Error al obtener oficialia:', error);
      }
    }
    loadbyId();

  }


  const getJuzgadoByOficialiaId = function () {
    const loadJuzgados = async () => {
      try {
        const juzgados = await fetchJuzgadoByOficialiaId(token, oficialiaToEdit.id);
        if (juzgados && juzgados.length > 0) {
          setJuzgadosSeleccionados(juzgados);
          setFormData(prevFormData => ({
            ...prevFormData,
            juzgadoId: juzgados.map(juzgado => juzgado.id)
          }));
        }
      } catch (error) {
        console.error('Error al obtener los juzgados:', error);
      }
    }
    loadJuzgados();
  }



  const clearMaterias = () => {
    setFormData(prevFormData => ({
      ...prevFormData,
      materiaNombres: [],
      materiaId: []
    }));
  };

  const resetForm = () => {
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
        id: '',
        nombre: ''
      },
    });
    setErrorMessages({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'tipo.id') {
      const selectedTipoOficialia = tipos.find(tipo => tipo.id === value);
      const isMayor = selectedTipoOficialia && selectedTipoOficialia.nombre === 'Mayor';
      setFormData(prevData => ({
        ...prevData,
        tipo: {
          id: value,
          nombre: selectedTipoOficialia ? selectedTipoOficialia.nombre : ""
        }
      }));
      if (isMayor) {
        clearMaterias();
        clearJuzgados();
      }
    } else if (name.startsWith('sede.')) {
      const fieldName = name.split('.')[1];
      setFormData(prevData => ({
        ...prevData,
        sede: { ...prevData.sede, [fieldName]: value }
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
      "sede.id": { required: true },
    };

    let errors = validateFields(formData, rules, showSnackbar);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    if (!validateJuzgados()) {
      return;
    }

    if (tiposDocumentosSeleccionados.length === 0) {
      errors = { ...errors, tiposDocumentosSeleccionados: 'Debe seleccionar al menos un tipo de documento' };
      setErrorMessages(errors);
      showSnackbar('Debe seleccionar al menos un tipo de documento', 'error');
      return;
    }

    const uniqueMaterias = [...new Set(formData.materiaId)];
    const ids = materias
      .filter(obj => uniqueMaterias.includes(obj.id))
      .map(obj => ({ id: obj.id }));
    let formDataToSubmit = {
      id: formData.id,
      estado: formData.estado,
      tipoOficialia: { id: formData.tipo.id },
      nombre: formData.nombre,
      responsable: formData.responsable,
      sede: { id: formData.sede.id },
      juzgado: { id: formData.juzgadoId },
      tiposDocumentos: tiposDocumentosSeleccionados.map(obj => obj.clave).join(', '),
      audit: {},
      "materias": ids,
      juzgados: juzgadosSeleccionados.map(juzgado => ({ id: juzgado.id }))
    };

    
    try {
      if (formData.id) {
        await updateOficialia(token, formDataToSubmit);
        showSnackbar('Registro actualizado con éxito', 'success');
      } else {
        await addOficialia(token, formDataToSubmit);
        showSnackbar('Registro guardado con éxito', 'success');
      }

      if (onAddOficialia) {
        onAddOficialia();
      }

      resetForm();
      clearJuzgados();
    } catch (error) {
      console.error('Error al guardar oficialia:', error);
      if (error.response && error.response.status === 409) {
        showSnackbar("No pueden existir 2 oficialias con el mismo nombre", 'error');
        setErrorMessages({ ...errorMessages, nombre: 'Nombre de oficialia ya existe' });
      } else {
        showSnackbar('¡Algo salió mal!', 'error');
      }
    }
  };

  const handleCancel = () => {
    navigate('/api/core/oficialias');
  };

  const handleAddJuzgado = (selectedJuzgado) => {
    const isMayor = formData.tipo.nombre === "Mayor";

    if (isMayor) {
      setJuzgadosSeleccionados([selectedJuzgado]);
    } else {
      const isJuzgadoExist = juzgadosSeleccionados.some((j) => j.id === selectedJuzgado.id);

      if (!isJuzgadoExist) {
        setJuzgadosSeleccionados((prevJuzgados) => [...prevJuzgados, selectedJuzgado]);
      }
    }
  };

  const validateJuzgados = () => {
    const isMayor = formData.tipo.nombre === "Mayor";

    if (isMayor) {
      if (juzgadosSeleccionados.length !== 1) {
        showSnackbar('Las oficialías de tipo Mayor deben tener exactamente un juzgado.', 'error');
        return false;
      }
    } else {
      if (juzgadosSeleccionados.length < 2) {
        showSnackbar('Las oficialías de tipo Común deben tener al menos dos juzgados.', 'error');
        return false;
      }
    }
    return true;
  };
  const handleDeleteJuzgado = (juzgadoToDelete) => {
    setJuzgadosSeleccionados((prevJuzgados) =>
      prevJuzgados.filter((juzgado) => juzgado.id !== juzgadoToDelete.id)
    );
  };

  const clearJuzgados = () => {
    setJuzgadosSeleccionados([]);
    setFormData(prevFormData => ({
      ...prevFormData,
      juzgadoId: '',
    }));
  };


  const handleDeleteTipoDocumento = (tipoDocToDelete) => {
    setTiposDocumentosSeleccionados((prevTiposDocumentos) =>
      prevTiposDocumentos.filter((tipoDoc) => tipoDoc.id !== tipoDocToDelete.id)
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <Acciones accion1={handleSubmit} accion2={handleCancel} hasDateAndTime={false} />

      <Grid className='box-sombra'>
        <Breadcrumbs istitulo="true" className="title2" />
        <Grid container spacing={2} sx={{ marginTop: 1 }}>
          <Grid item xs={4}  >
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
          <Grid item xs={4} >
            <FormControl fullWidth variant="outlined" error={!!errorMessages['tipo.id']}>
              <InputLabel id="tipo-label">Tipo oficialía</InputLabel>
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


          <Grid item xs={4}>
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
                label="Activar oficialía"
              />
              {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={12} >
            <Grid item xs={12}>
              <FormControl fullWidth variant="outlined" error={!!errorMessages['sede.id']}>
                <InputLabel id="sede-label">Domicilio</InputLabel>
                <Select
                  labelId="sede-label"
                  name="sede.id"
                  value={formData.sede.id}
                  onChange={handleChange}
                  label="Domicilio"
                  error={!!errorMessages['sede.id']}
                >
                  {sedes.map((sede) => (
                    <MenuItem key={sede.sedeId} value={sede.sedeId}>{sede.sedeNombre}, C.{sede.calle}, No.{sede.exterior}, Col:{sede.colonia}, {sede.estadoRepublica}, CP:{sede.codigoPostal}</MenuItem>
                  ))}
                </Select>
                {errorMessages['sede.sedeId'] && <FormHelperText>{errorMessages['sede.sedeId']}</FormHelperText>}
              </FormControl>
            </Grid>
            <Grid container spacing={2} mt={1}>
              <Grid item xs={6}>
                <Box mb={1}>

                  <FormLabel component="legend">Agregar materia:</FormLabel>
                </Box>

                <Select
                  sx={{ color: 'rgba(0, 0, 0, 0.6)' }}
                  value={materiaToAdd.id || ''}
                  onChange={(e) => {
                    const selectedValue = e.target.value;
                    setMateriaToAdd(selectedValue.id);
                    handleAddMateria(selectedValue);
                  }}
                  displayEmpty
                  renderValue={materiaToAdd !== '' ? undefined : () => 'Seleccionar materia'}
                  labelId="materia-label1"
                  name="materiaId"
                  fullWidth
                >
                  {materias.map((materia) => (
                    <MenuItem key={materia.id} value={materia}>{materia.nombre}</MenuItem>
                  ))}
                </Select>
              </Grid>

              <Grid item xs={6}>


                {formData.materiaNombres.length > 0 && (
                  <>

                    <Typography sx={{ minWidth: '150px' }}>Materias seleccionadas</Typography>

                    <Box >
                      {formData.materiaNombres.map((materia, index) => (
                        <Chip
                          key={index}
                          label={materia}
                          onDelete={() => handleDeleteMateria(materia)}
                          style={{ marginRight: 5, marginBottom: 5 }}
                        />
                      ))}
                    </Box>
                  </>
                )

                }

              </Grid>
            </Grid>

            <Grid container spacing={2} mt={1}>
              <Grid item xs={6}>
                <Box mb={1}>

                  <FormLabel component="legend">Agregar juzgado:</FormLabel>
                </Box>
                <Autocomplete
                  multiple
                  id="juzgado-label"
                  options={juzgados.sort((a, b) => a.materia.localeCompare(b.materia))}
                  getOptionLabel={(option) => option.nombre}
                  groupBy={(option) => option.materia}
                  value={juzgadosSeleccionados}
                  onChange={(event, newValue) => {

                    newValue.forEach(juzgado => handleAddJuzgado(juzgado));

                    setFormData(prevData => ({
                      ...prevData,
                      juzgadoId: newValue.map(juzgado => juzgado.id)
                    }));
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Seleccionar juzgado"

                      error={!!errorMessages.juzgadoId}
                      helperText={errorMessages.juzgadoId || ''}
                    />
                  )}
                  renderTags={() => null}
                />
              </Grid>

              <Grid item xs={6}>

                {juzgadosSeleccionados.length > 0 && (
                  <>
                    <Typography sx={{ minWidth: '150px' }}>Juzgados seleccionados</Typography>
                    <Box >
                      {juzgadosSeleccionados.map((juzgado, index) => (
                        <Chip
                          key={index}
                          label={juzgado.nombre}
                          onDelete={() => handleDeleteJuzgado(juzgado)}
                          style={{ marginRight: 5, marginBottom: 5 }}
                        />
                      ))}
                      {errorMessages['sede.sedeId'] && <FormHelperText>{errorMessages['sede.sedeId']}</FormHelperText>}
                    </Box>
                  </>
                )
                }


              </Grid>
            </Grid>
            {  /* TIPOS DE DOCUMENTOS QUE PUEDE RECIBIR */}
            <Grid container spacing={2} mt={1}>
              <Grid item xs={6}>
                <Box mb={1}>
                  <FormLabel component="legend">Agregar tipos de documentos a recibir:</FormLabel>
                </Box>
                <Autocomplete
                  multiple
                  id="tiposDocs-label"
                  options={tiposDocumentos}
                  getOptionLabel={(option) => option.etiqueta}
                  value={tiposDocumentosSeleccionados}
                  isOptionEqualToValue={(option, value) => option.clave === value.clave}
                  onChange={(event, newValue) => {
                    
                    setTiposDocumentosSeleccionados(newValue);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Seleccionar tipos de documentos"
                    />
                  )}
                />
                
              </Grid>

              <Grid item xs={6}>
                {tiposDocumentosSeleccionados.length > 0 && (
                  <>
                    <Typography sx={{ minWidth: '150px' }}>Tipos de documentos seleccionados</Typography>
                    <Box >
                      {tiposDocumentosSeleccionados.map((tipoDoc, index) => (
                        <Chip
                          key={index}
                          label={tipoDoc.etiqueta}
                          onDelete={() => handleDeleteTipoDocumento(tipoDoc)}
                          style={{ marginRight: 5, marginBottom: 5 }}
                        />
                      ))}
                    </Box>
                  </>
                )}
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </form>
  );
};

export default FormOficialia;
