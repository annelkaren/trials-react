
import React, { useState, useEffect } from 'react';
import {
  TextField, Button, Grid, FormHelperText, MenuItem, Select,
  InputLabel, FormControl, FormControlLabel, Divider, Tab,
  Tabs, ListItemButton, List, Checkbox, ListItemIcon,
  ListItemText, Paper, Autocomplete, Typography,
  Box,
  RadioGroup,
  Radio
} from '@mui/material';
import { addPersona, fetchPersonaById, updatePersona, fetchAllCentroTrabajo } from "@/shared/services/PersonasService";
import { useNavigate } from 'react-router-dom';
import { validateFields } from '@/components/Alert/ValidationRequired/validationRequired';
import { fetchEscolaridades } from "@/shared/services/EscolaridadesService";
import { fetchEstadoCivil } from "@/shared/services/EstadoCivilService";
import { fetchJuzgadosAutocomplete } from "@/shared/services/JuzgadosService";
import { fetchEstados, fetchMunicipiosByEstadoId } from "@/shared/services/EstadosService";
import { fetchRoles, fetchRolesByUserId } from "@/shared/services/RolesService";
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import {
  onlyText,
  onlyNames,
  onlyNumbers,
  onlyAlphaNumeric,
  onlyEmail,
  isValidEmail,
  validateCurp
} from '@/components/Caracteres/caracteresEspeciales';
import Acciones from '@/components/Acciones/Acciones';
import Breadcrumbs from '@/components/Breadcrumb/breadcrumbs';
import { formatPhoneCelNumbers } from "@/shared/Util";
import GenericModal from '@/components/Modal/Modal';

function not(a, b) {
  return a.filter((value) => b.indexOf(value) === -1);
}

function intersection(a, b) {
  return a.filter((value) => b.indexOf(value) !== -1);
}

const normalizePersonaForForm = (personaData = {}) => ({
  ...personaData,
  nombre: personaData.nombre ?? '',
  apellidoPaterno: personaData.apellidoPaterno ?? '',
  apellidoMaterno: personaData.apellidoMaterno ?? '',
  curp: personaData.curp ?? '',
  rfc: personaData.rfc ?? '',
  fechaNacimiento: personaData.fechaNacimiento ?? '',
  sexo: personaData.sexo ?? 'NO_ESPECIFICADO',
  ocupacion: personaData.ocupacion ?? '',
  correoElectronico: personaData.correoElectronico ?? '',
  telefono: personaData.telefono ?? '',
  celular: personaData.celular ?? '',
  estado: personaData.estado ?? 'ACTIVE',
  estadoCivilId: personaData.estadoCivilId ?? '',
  escolaridadId: personaData.escolaridadId ?? '',
  juzgadoId: personaData.juzgadoId ?? '',
  oficialiaId: personaData.oficialiaId ?? '',
  centroTrabajo: personaData.centroTrabajo ?? '',
  domicilio: {
    calle: personaData.domicilio?.calle ?? '',
    interior: personaData.domicilio?.interior ?? '',
    exterior: personaData.domicilio?.exterior ?? '',
    colonia: personaData.domicilio?.colonia ?? '',
    localidad: personaData.domicilio?.localidad ?? '',
    codigoPostal: personaData.domicilio?.codigoPostal ?? '',
    municipio: personaData.domicilio?.municipio ?? '',
    estadoRepublica: personaData.domicilio?.estadoRepublica ?? '',
    referencia: personaData.domicilio?.referencia ?? '',
  }
});

const FormPersona = ({ onEdit }) => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [escolaridades, setEscolaridades] = useState([]);
  const [juzgados, setJuzgados] = useState([]);
  const [estadoCivilList, setEstadoCivil] = useState([]);
  const [infoTab, setInfoTab] = useState(0);
  const [errorMessages, setErrorMessages] = useState({});
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [checked, setChecked] = useState([]);
  const [left, setLeft] = useState([]);
  const [right, setRight] = React.useState([]);
  const [centrosTrabajo, setCentrosTrabajo] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [rolPrincipal, setRolPrincipal] = React.useState("");
  const leftChecked = intersection(checked, left);
  const rightChecked = intersection(checked, right);

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  const customList = (items, header) => (

    <Paper sx={{ width: 300, height: 400, overflow: 'auto', mt: 2 }}>
      <p style={{ textAlign: 'center' }}>{header}</p>
      <Divider />
      <List dense component="div" role="list">
        {items.map((value) => {
          const labelId = `transfer-list-item-${value.id}-label`;
          return (
            <ListItemButton
              key={value.id}
              role="listitem"
              onClick={handleToggle(value)}
            >
              <ListItemIcon>
                <Checkbox
                  checked={checked.indexOf(value) !== -1}
                  tabIndex={-1}
                  disableRipple
                  inputProps={{
                    'aria-labelledby': labelId,
                  }}
                />
              </ListItemIcon>
              <ListItemText id={labelId} primary={`${value.name}`} />
            </ListItemButton>
          );
        })}
      </List>
    </Paper>
  );
  const [persona, setPersona] = useState({
    id: '',
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    curp: '',
    rfc: '',
    fechaNacimiento: '',
    estadoDomicilio: 'INACTIVE',
    sexo: "NO_ESPECIFICADO",
    ocupacion: '',
    correoElectronico: '',
    telefono: '',
    celular: '',
    estado: '',
    estadoCivilId: null,
    escolaridadId: '',
    juzgadoId: '',
    oficialiaId: '',
    centroTrabajo: '',
    domicilio: {
      calle: '',
      interior: '',
      exterior: '',
      colonia: '',
      localidad: '',
      codigoPostal: '',
      municipio: '',
      estadoRepublica: '',
      referencia: ''
    }
  });

  useEffect(() => {
    loadEstados();
    loadEscolaridades();
    loadEstadoCivil();
    loadJuzgados();
    loadCentrosTrabajo();

    if (onEdit.id) {
      loadbyId();
    } else {
      loadRoles();
      persona.curp = onEdit;
      setPersona((prevData) => ({
        ...prevData,
        estado: 'ACTIVE',
      }))
    }

  }, [onEdit]);

  const resetDomicilio = () => {
    setPersona((prevData) => ({
      ...prevData,
      domicilio: {
        calle: '',
        interior: '',
        exterior: '',
        colonia: '',
        localidad: '',
        codigoPostal: '',
        municipio: '',
        estadoRepublica: '',
        referencia: ''
      }
    }));
  }

  const handleChangeRadio = (event) => {
    setRolPrincipal(event.target.value);
  };

  const loadEstados = async () => {
    try {
      const estadosData = await fetchEstados();
      setEstados(estadosData);
    } catch (error) {
      console.error('Error al obtener estados:', error);
    }
  };

  const loadJuzgados = async () => {
    try {
      const juzgadosData = await fetchJuzgadosAutocomplete(0, 100);
      setJuzgados(juzgadosData.content);
    } catch (error) {
      console.error('Error al obtener registros:', error);
    }
  };

  const loadRoles = async () => {
    try {
      const roles = await fetchRoles();
      setLeft(roles);
    } catch (error) {
      console.error('Error al obtener roles:', error);
    }
  };

  const loadEscolaridades = async () => {
    try {
      const escolaridadesData = await fetchEscolaridades();
      setEscolaridades(escolaridadesData);
      let escolaridadId = escolaridadesData.find(escolaridad => escolaridad.nombre === "No especificado").id;
      setPersona((prevData) => ({ ...prevData, escolaridadId: escolaridadId }));
    } catch (error) {
      console.error('Error al obtener registros:', error);
    }
  };

  const loadEstadoCivil = async () => {
    try {
      const estadoCivilData = await fetchEstadoCivil();
      setEstadoCivil(estadoCivilData);
    } catch (error) {
      console.error('Error al obtener registros:', error);
    }
  };

  const loadCentrosTrabajo = async () => {
    try {
      const centrosTrabajoData = await fetchAllCentroTrabajo();
      setCentrosTrabajo(centrosTrabajoData);
    } catch (error) {
      console.error('Error al obtener Centros de Trabajo', error);
    }
  };

  const loadbyId = function () {
    const loadbyId = async () => {
      try {
        const personaData = await fetchPersonaById(onEdit.id);
        personaData.domicilio = { ...personaData.domicilio, audit: {} }

        let centroTrabajo = '';

        if (personaData.juzgadoId) {
          centroTrabajo = {
            id: personaData.juzgadoId,
            tipo: 'JUZGADO'
          }
        }

        if (personaData.oficialiaId) {
          centroTrabajo = {
            id: personaData.oficialiaId,
            tipo: 'OFICIALIA_COMUN'
          }
        }

        if (centroTrabajo != '')
          centroTrabajo = JSON.stringify(centroTrabajo);

        personaData.centroTrabajo = centroTrabajo;

        const roles = await fetchRolesByUserId(personaData.usuario, personaData.centroTrabajo.tipo);
        setLeft(roles);

        setRight(personaData.permisos);
        setPersona(normalizePersonaForForm(personaData));

        loadRolesByCentroTrabajo(personaData.usuario, JSON.parse(personaData.centroTrabajo).tipo, 'TRUE', JSON.parse(personaData.centroTrabajo).id);
        try {
          const estadosData = await fetchEstados();
          setEstados(estadosData);
          try {
            if (personaData.domicilio && personaData.domicilio.estadoRepublica) {
              const estadoData = estadosData.filter(estado => estado.name === personaData.domicilio.estadoRepublica);
              if (estadoData && estadoData.length > 0) {
                const municipiosData = await fetchMunicipiosByEstadoId(estadoData[0].id);
                setMunicipios(municipiosData);
              }
            }
          } catch (error) {
            console.error('Error al obtener municipios:', error);
          }
        } catch (error) {
          console.error('Error al obtener estados:', error);
        }
      } catch (error) {
        console.error('Error al obtener persona:', error);
      }
    };
    loadbyId();
  };

  const fieldsMap = {
    'ocupacion': onlyText,
    'domicilio.colonia': onlyText,
    'domicilio.localidad': onlyText,
    'domicilio.referencia': onlyText,
    'nombre': onlyNames,
    'apellidoPaterno': onlyNames,
    'apellidoMaterno': onlyNames,
    'domicilio.interior': onlyAlphaNumeric,
    'domicilio.exterior': onlyAlphaNumeric,
    'domicilio.codigoPostal': onlyNumbers,
    'curp': onlyAlphaNumeric,
    'rfc': onlyAlphaNumeric,
    'correoElectronico': onlyEmail
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'estadoDomicilio') {
      resetDomicilio();
    }

    const formattedValue = name === 'curp' ? value.toUpperCase() : value;

    const caracterValue = (fieldsMap[name] || ((val) => val))(formattedValue);

    if (name === 'celular') {
      const formattedValue = formatPhoneCelNumbers(value);
      const numericValue = value.replace(/\D/g, '');

      setPersona((prevData) => ({
        ...prevData,
        celular: numericValue
      }));
      e.target.value = formattedValue;
    } else if (name === 'telefono') {
      const formattedValue = formatPhoneCelNumbers(value);
      const numericValue = value.replace(/\D/g, '');

      setPersona((prevData) => ({
        ...prevData,
        telefono: numericValue
      }));
      e.target.value = formattedValue;
    } else if (name.startsWith('domicilio.')) {
      const fieldName = name.split('.')[1];
      setPersona((prevData) => ({
        ...prevData,
        domicilio: {
          ...prevData.domicilio,
          [fieldName]: caracterValue
        }
      }));
    } else {
      setPersona((prevData) => ({
        ...prevData,
        [name]: caracterValue
      }));
    }

    if (name === 'centroTrabajo') {
      let juzgadoId = null;
      let oficialiaId = null;

      if (value) {
        try {
          const data = JSON.parse(value);

          if (data.tipo === 'JUZGADO') {
            juzgadoId = data.id;
          }

          if (data.tipo === 'OFICIALIA_COMUN') {
            oficialiaId = data.id;
          }
          loadRolesByCentroTrabajo(persona.usuario, data.tipo, 'FALSE', data.id);
          setRight([]);

        } catch (error) {
          console.error("Error al parsear centroTrabajo:", error);
        }
      }

      setPersona((prevData) => ({
        ...prevData,
        juzgadoId,
        oficialiaId,
      }));
    }

    setErrorMessages({
      ...errorMessages,
      [name]: '',
    });
  };

  const loadRolesByCentroTrabajo = async (usuario, tipoCentroTrabajo, isEdicion, id) => {
    try {
      const roles = await fetchRolesByUserId(usuario, tipoCentroTrabajo, isEdicion, id);
      setLeft(roles);

    } catch (error) {
      console.error('Error al obtener Centros de Trabajo', error);
    }
  };

  const handleToggle = (value) => () => {
    const currentIndex = checked.indexOf(value);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };

  const handleCheckedRight = () => {
    setRight(right.concat(leftChecked));
    setLeft(not(left, leftChecked));
    setChecked(not(checked, leftChecked));
  };

  const handleCheckedLeft = () => {
    setLeft(left.concat(rightChecked));
    setRight(not(right, rightChecked));
    setChecked(not(checked, rightChecked));
  };

  const handleTabChange = (event, newValue) => {
    setInfoTab(newValue);
  };

  const handleCancel = () => {
    navigate('/api/core/personas');
  };

  const handleSubmit = async (e) => {
    let domicilioActivo = persona.estadoDomicilio == 'ACTIVE';

    const rules = {
      nombre: { required: true },
      apellidoPaterno: { required: true },
      curp: { required: true },
      fechaNacimiento: { required: true },
      correoElectronico: { required: true },
      celular: { required: true, pattern: /^\(\d{3}\) \d{3} \d{4}$/ },
      telefono: { pattern: /^\(\d{3}\) \d{3} \d{4}$/ },
      centroTrabajo: { required: true },
      "domicilio.calle": { required: domicilioActivo },
      "domicilio.exterior": { required: domicilioActivo },
      "domicilio.estadoRepublica": { required: domicilioActivo },
      "domicilio.municipio": { required: domicilioActivo },
    };
    const errors = validateFields(persona, rules, showSnackbar);

    const tabFieldsMap = {

      0: ['nombre', 'apellidoPaterno', 'curp', 'fechaNacimiento', 'sexo', 'ocupacion',
        'estado', 'escolaridadId',
        'estadoCivilId', 'telefono'
      ],
      1: ['domicilio.calle', 'domicilio.exterior', 'domicilio.estadoRepublica', 'domicilio.municipio', 'correoElectronico', 'celular',]
    };


    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);

      // Cambiar a la tab
      const firstErrorField = Object.keys(errors)[0];
      const tabIndex = Object.keys(tabFieldsMap).find(index =>
        tabFieldsMap[index].includes(firstErrorField)
      );

      if (tabIndex !== undefined) {
        setInfoTab(parseInt(tabIndex, 10));
      }
      return;
    }

    if (!validateCurp(persona.curp)) {
      setErrorMessages((prevErrors) => ({
        ...prevErrors,
        curp: 'CURP con formato incorrecto.'
      }));
      showSnackbar('CURP con formato incorrecto.', 'error');
      return;
    }

    if (!isValidEmail(persona.correoElectronico)) {
      setErrorMessages((prevErrors) => ({
        ...prevErrors,
        correoElectronico: 'Correo electrónico inválido.'
      }));
      showSnackbar('Correo electrónico inválido.', 'error');
      return;
    }

    if (persona.celular.replace(/\D/g, '').length !== 10) {
      setErrorMessages((prevErrors) => ({
        ...prevErrors,
        celular: 'El número de celular debe tener 10 dígitos.'
      }));
      showSnackbar('El número de celular debe tener 10 dígitos.', 'error');
      return;
    }

    if (persona.telefono.replace(/\D/g, '').length !== 10 && persona.telefono.replace(/\D/g, '').length > 0) {
      setErrorMessages((prevErrors) => ({
        ...prevErrors,
        telefono: 'El número de telefono debe tener 10 dígitos.'
      }));
      showSnackbar('El número de telefono debe tener 10 dígitos.', 'error');
      return;
    }
    if (right.length === 0) {
      showSnackbar('Debe seleccionar al menos un permiso.', 'error');
      setInfoTab(2);
      return;
    } else if (right.length > 1) {
      handleOpen();
    } else {
      save();
    }
  };

  const save = async () => {
    if (right.length > 1 && rolPrincipal === "") {
      showSnackbar('Seleccione un permiso principal', 'error');
      return;
    }

    let formData = {
      persona: {
        ...persona,
        juzgado: { id: persona.juzgadoId },
        oficialia: { id: persona.oficialiaId },
        escolaridad: { id: persona.escolaridadId },
        estadoCivil: { id: persona.estadoCivilId },
        audit: {}
      },
      roles: right,
      rolPrincipal: rolPrincipal
    };

    try {
      if (persona.id) {
        try {
          const response = await updatePersona(formData);
          showSnackbar('Registro actualizado con éxito', 'success');
          navigate('/api/core/personas');
        } catch (error) {
          if (error.response) {
            if (error.response.data[0])
              showSnackbar(error.response.data[0].message, "error");
            if (error.response.data.detail)
              showSnackbar(error.response.data.detail, "error");
          } else {
            showSnackbar("¡Algo salió mal!", "error");
          }
        }
      } else {
        try {
          const response = await addPersona(formData);
          showSnackbar('Registro guardado con éxito', 'success');
          navigate('/api/core/personas');
        } catch (error) {
          if (error.response) {
            if (error.response.data[0])
              showSnackbar(error.response.data[0].message, "error");
            if (error.response.data.detail)
              showSnackbar(error.response.data.detail, "error");
          } else {
            showSnackbar("¡Algo salió mal!", "error");
          }
        }
      }
    } catch (error) {
      console.error('Error al guardar persona:', error);
      showSnackbar('¡Algo salió mal!', 'error');
    }
  };

  const fetchMunicipios = function (event) {
    persona.domicilio.municipio = "";
    const loadMunicipios = async () => {
      try {
        const estadoData = estados.filter(estado => estado.name === event.target.value);
        const municipiosData = await fetchMunicipiosByEstadoId(estadoData[0].id);
        setMunicipios(municipiosData);
      } catch (error) {
        console.error('Error al obtener municipios:', error);
      }
    };
    loadMunicipios();
    handleChange(event);
  };

  return (
    <form>
      <Acciones accion1={handleSubmit} accion2={handleCancel} hasDateAndTime={false} />

      <Grid className='box-sombra'>
        <Breadcrumbs mode="title" className="title2" />
        <Grid container spacing={2} sx={{ marginTop: 1 }}>
          <Grid size={{ xs: 12 }}>
            <Tabs value={infoTab} onChange={handleTabChange} >
              <Tab className='tab-lowercase' label="Datos generales" />
              <Tab className='tab-lowercase' label="Datos de contacto" />
              <Tab className='tab-lowercase' label="Permisos" />
            </Tabs>
          </Grid>

          {infoTab === 0 && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="nombre"
                  label="Nombre(s)"
                  variant="outlined"
                  fullWidth
                  value={persona.nombre}
                  onChange={handleChange}
                  error={!!errorMessages.nombre}
                />
                {errorMessages.nombre && <FormHelperText error>{errorMessages.nombre}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="apellidoPaterno"
                  label="Apellido paterno"
                  variant="outlined"
                  fullWidth
                  value={persona.apellidoPaterno}
                  onChange={handleChange}
                  error={!!errorMessages.apellidoPaterno}
                />
                {errorMessages.apellidoPaterno && <FormHelperText error>{errorMessages.apellidoPaterno}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="apellidoMaterno"
                  label="Apellido materno (Opcional)"
                  variant="outlined"
                  fullWidth
                  value={persona.apellidoMaterno}
                  onChange={handleChange}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="curp"
                  label="CURP"
                  variant="outlined"
                  fullWidth
                  value={persona.curp}
                  onChange={handleChange}
                  error={!!errorMessages.curp}
                  inputProps={{ style: { textTransform: 'uppercase' } }}
                />
                {errorMessages.curp && <FormHelperText error>{errorMessages.curp}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="rfc"
                  label="RFC (Opcional)"
                  variant="outlined"
                  fullWidth
                  value={persona.rfc}
                  onChange={handleChange}
                  inputProps={{ maxLength: 13 }} // Limita la entrada a 13 caracteres
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="fechaNacimiento"
                  label="Fecha de nacimiento"
                  type="date"
                  variant="outlined"
                  fullWidth
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={persona.fechaNacimiento}
                  onChange={handleChange}
                  error={!!errorMessages.fechaNacimiento}
                />
                {errorMessages.fechaNacimiento && <FormHelperText error>{errorMessages.fechaNacimiento}</FormHelperText>}
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined" error={!!errorMessages.sexo}>
                  <InputLabel id="sexo-label">Sexo</InputLabel>
                  <Select
                    labelId="sexo-label"
                    id='sexo-select'
                    name="sexo"
                    label="Sexo"
                    value={persona.sexo}
                    onChange={handleChange}
                    error={!!errorMessages.sexo}
                  >
                    <MenuItem value="FEMENINO">Femenino</MenuItem>
                    <MenuItem value="MASCULINO">Masculino</MenuItem>
                    <MenuItem value="NO_ESPECIFICADO">No especificado</MenuItem>
                  </Select>
                  {errorMessages.sexo && <FormHelperText error>{errorMessages.sexo}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined" error={!!errorMessages.estadoCivilId}>
                  <InputLabel id="estado-civil-label">Estado civil</InputLabel>
                  <Select
                    labelId="estado-civil-label"
                    id="estado-civil-select"
                    name="estadoCivilId"
                    value={persona.estadoCivilId ?? ''}
                    onChange={handleChange}
                    label="Estado civil"
                    error={!!errorMessages.estadoCivilId}
                  >
                    {estadoCivilList.map((estadoCivil) => (
                      <MenuItem key={estadoCivil.id} value={estadoCivil.id}>{estadoCivil.nombre}</MenuItem>
                    ))}
                  </Select>
                  {errorMessages.estadoCivilId && <FormHelperText>{errorMessages.estadoCivilId}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined" error={!!errorMessages.escolaridadId}>
                  <InputLabel id="escolaridad-label">Escolaridad</InputLabel>
                  <Select
                    labelId="escolaridad-label"
                    name="escolaridadId"
                    id='escolaridad-select'
                    value={persona.escolaridadId}
                    onChange={handleChange}
                    label="Escolaridad"
                    error={!!errorMessages.escolaridadId}
                  >
                    {escolaridades.map((escolaridad) => (
                      <MenuItem key={escolaridad.id} value={escolaridad.id}>{escolaridad.nombre}</MenuItem>
                    ))}
                  </Select>
                  {errorMessages.escolaridadId && <FormHelperText>{errorMessages.escolaridadId}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="ocupacion"
                  label="Ocupación"
                  variant="outlined"
                  fullWidth
                  value={persona.ocupacion}
                  onChange={handleChange}
                  error={!!errorMessages.ocupacion}
                />
                {errorMessages.ocupacion && <FormHelperText error>{errorMessages.ocupacion}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined">
                  <Autocomplete
                    options={centrosTrabajo}
                    getOptionLabel={(option) => option.nombre}
                    onChange={(event, newValue) => {
                      handleChange({
                        target: {
                          name: 'centroTrabajo',
                          value: newValue ? JSON.stringify({ id: newValue.id, tipo: newValue.tipo }) : '',
                        },
                      });
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Centro de trabajo"
                        variant="outlined"
                        error={!!errorMessages.centroTrabajo}
                      />
                    )}
                    value={centrosTrabajo.find((centro) =>
                      JSON.stringify({ id: centro.id, tipo: centro.tipo }) === persona.centroTrabajo) || null}
                  />
                  {errorMessages.centroTrabajo && <FormHelperText error>{errorMessages.centroTrabajo}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={persona.estado === "ACTIVE"}
                        onChange={(event) => handleChange({
                          target: {
                            name: 'estado',
                            value: event.target.checked ? 'ACTIVE' : 'INACTIVE'
                          }
                        })}
                        color="primary"
                      />
                    }
                    label="Activar persona"
                  />
                  {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
                </FormControl>
              </Grid>
            </>
          )}

          {infoTab === 1 && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="domicilio.calle"
                  inputProps={{ minLength: 3, maxLength: 100 }}
                  label="Calle"
                  variant="outlined"
                  fullWidth
                  value={persona.domicilio.calle}
                  onChange={handleChange}
                  error={!!errorMessages['domicilio.calle']}
                  disabled={persona.estadoDomicilio === "INACTIVE"}
                />
                {errorMessages['domicilio.calle'] && <FormHelperText error>{errorMessages['domicilio.calle']}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="domicilio.exterior"
                  inputProps={{ minLength: 1, maxLength: 20 }}
                  label="Número exterior"
                  variant="outlined"
                  fullWidth
                  value={persona.domicilio.exterior}
                  onChange={handleChange}
                  error={!!errorMessages['domicilio.exterior']}
                  disabled={persona.estadoDomicilio === "INACTIVE"}
                />
                {errorMessages['domicilio.exterior'] && <FormHelperText error>{errorMessages['domicilio.exterior']}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="domicilio.interior"
                  inputProps={{ minLength: 1, maxLength: 20 }}
                  label="Número interior (Opcional)"
                  variant="outlined"
                  fullWidth
                  value={persona.domicilio.interior}
                  onChange={handleChange}
                  disabled={persona.estadoDomicilio === "INACTIVE"}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined" error={!!errorMessages['domicilio.estadoRepublica']}>
                  <InputLabel id="estado-label">Estado</InputLabel>
                  <Select
                    labelId="estado-label"
                    id='domicilio-estado-select'
                    name="domicilio.estadoRepublica"
                    value={persona.domicilio.estadoRepublica}
                    onChange={fetchMunicipios}
                    label="Estado"
                    error={!!errorMessages['domicilio.estadoRepublica']}
                    disabled={persona.estadoDomicilio === "INACTIVE"}
                  >
                    {estados.map((estado) => (
                      <MenuItem key={estado.id} value={estado.name}>{estado.name}</MenuItem>
                    ))}
                  </Select>
                  {errorMessages['domicilio.estadoRepublica'] && <FormHelperText>{errorMessages['domicilio.estadoRepublica']}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined" error={!!errorMessages['domicilio.municipio']}>
                  <InputLabel id="municipio-label">Delegación o municipio</InputLabel>
                  <Select
                    labelId="municipio-label"
                    id='domicilio-municipio-select'
                    name="domicilio.municipio"
                    value={persona.domicilio.municipio}
                    onChange={handleChange}
                    label="Delegación o municipio"
                    error={!!errorMessages['domicilio.municipio']}
                    disabled={persona.estadoDomicilio === "INACTIVE"}
                  >
                    {municipios.map((municipio) => (
                      <MenuItem key={municipio.id} value={municipio.name}>{municipio.name}</MenuItem>
                    ))}
                  </Select>
                  {errorMessages['domicilio.municipio'] && <FormHelperText>{errorMessages['domicilio.municipio']}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="domicilio.localidad"
                  inputProps={{ maxLength: 100 }}
                  label="Localidad (Opcional)"
                  variant="outlined"
                  fullWidth
                  value={persona.domicilio.localidad}
                  onChange={handleChange}
                  disabled={persona.estadoDomicilio === "INACTIVE"}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="domicilio.colonia"
                  inputProps={{ maxLength: 100 }}
                  label="Colonia (Opcional)"
                  variant="outlined"
                  fullWidth
                  value={persona.domicilio.colonia}
                  onChange={handleChange}
                  disabled={persona.estadoDomicilio === "INACTIVE"}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="domicilio.codigoPostal"
                  inputProps={{ maxLength: 5 }}
                  label="Código postal (Opcional) "
                  variant="outlined"
                  fullWidth
                  value={persona.domicilio.codigoPostal}
                  onChange={handleChange}
                  disabled={persona.estadoDomicilio === "INACTIVE"}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="domicilio.referencia"
                  inputProps={{ maxLength: 100 }}
                  label="Referencia (Opcional)"
                  variant="outlined"
                  fullWidth
                  value={persona.domicilio.referencia}
                  onChange={handleChange}
                  disabled={persona.estadoDomicilio === "INACTIVE"}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth variant="outlined">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={persona.estadoDomicilio === "ACTIVE"}
                        onChange={(event) => handleChange({
                          target: {
                            name: 'estadoDomicilio',
                            value: event.target.checked ? 'ACTIVE' : 'INACTIVE'
                          }
                        })}
                        color="primary"
                      />
                    }
                    label="Introducir domicilio"
                  />
                </FormControl>
              </Grid>
              <Divider sx={{ width: '100%', margin: '20px 0' }} />
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="correoElectronico"
                  label="Correo electrónico"
                  variant="outlined"
                  fullWidth
                  value={persona.correoElectronico}
                  onChange={handleChange}
                  error={!!errorMessages.correoElectronico}
                />
                {errorMessages.correoElectronico && <FormHelperText error>{errorMessages.correoElectronico}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="telefono"
                  inputProps={{ maxLength: 14 }}
                  label="Teléfono (Opcional)"
                  variant="outlined"
                  fullWidth
                  value={formatPhoneCelNumbers(persona.telefono)}
                  onChange={handleChange}
                  error={!!errorMessages.telefono}
                />
                {errorMessages.telefono && <FormHelperText error>{errorMessages.telefono}</FormHelperText>}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  name="celular"
                  inputProps={{ maxLength: 14 }}
                  label="Celular"
                  variant="outlined"
                  fullWidth
                  value={formatPhoneCelNumbers(persona.celular)}
                  onChange={handleChange}
                  error={!!errorMessages.celular}
                />
                {errorMessages.celular && <FormHelperText error>{errorMessages.celular}</FormHelperText>}
              </Grid>
            </>
          )}

          {infoTab === 2 && (
            <>
              <Grid
                container
                spacing={2}
                size={{ xs: 12 }}
                sx={{ justifyContent: 'center', alignItems: 'center', width: '100%' }}
              >
                <Grid>{customList(left, "Permisos disponibles")}</Grid>
                <Grid>
                  <Grid container direction="column" sx={{ alignItems: 'center' }}>
                    <Button
                      sx={{ my: 0.5 }}
                      variant="outlined"
                      size="small"
                      onClick={handleCheckedRight}
                      disabled={leftChecked.length === 0}
                      aria-label="move selected right"
                    >
                      &gt;
                    </Button>
                    <Button
                      sx={{ my: 0.5 }}
                      variant="outlined"
                      size="small"
                      onClick={handleCheckedLeft}
                      disabled={rightChecked.length === 0}
                      aria-label="move selected left"
                    >
                      &lt;
                    </Button>

                  </Grid>
                </Grid>
                <Grid>{customList(right, "Permisos del usuario")}</Grid>
              </Grid>
            </>
          )}

        </Grid>
        <Grid size={{ sm: 12 }} mt={2}>
          <Typography> Consulta la CURP en : <a href="https://www.gob.mx/curp/" target="_blank">www.gob.mx/curp/</a></Typography>
        </Grid>
      </Grid>
      <GenericModal isOpen={isOpen} handleClose={handleClose} title={"Seleccionar permiso principal"} >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <Typography mt={2} sx={{ textAlign: 'justify' }}>
              Al seleccionar más de un permiso, es necesario que seleccione uno como principal, el permiso seleccionado se mostrará en el historial de movimientos de este usuario.
            </Typography>
            <br />
            <RadioGroup
              aria-labelledby="demo-radio-buttons-group-label"
              name="radio-buttons-group"
              value={rolPrincipal}
              onChange={handleChangeRadio}
            >
              {right.map((option) => (
                <FormControlLabel key={option.id} mt={4} value={option.id} control={<Radio />} label={option.name} />
              ))}
            </RadioGroup>

          </Grid>

          <Grid size={{ xs: 12 }}>
            <Box sx={{ display: 'flex', justifyContent: 'right', gap: 2 }}>
              <Button
                variant="contained"
                className="button-close"
                onClick={handleClose}
              >
                Cerrar
              </Button>
              <Button
                variant="contained"
                className="button-save"
                onClick={save}
              >
                Guardar
              </Button>
            </Box>
          </Grid>
        </Grid>
      </GenericModal>
    </form>
  );
};

export default FormPersona;
