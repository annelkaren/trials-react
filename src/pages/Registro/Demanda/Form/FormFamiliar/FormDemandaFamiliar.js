import { Box, Checkbox, Chip, Divider, FormControl, FormControlLabel, FormHelperText, Grid, MenuItem, Paper, Radio, RadioGroup, Select, Tab, Tabs, TextField, Tooltip, Typography } from "@mui/material";
import ErrorIcon from "@mui/icons-material/Error";
import { useEffect, useState } from "react";
import { useAnexos } from "../../../../../hooks/useAnexos";
import ActorDemandadoForm from "./ActorDemandadoForm";
import { useNavigate } from 'react-router-dom';
import { validateFields } from '../../../../../components/Alert/ValidationRequired/validationRequired';
import { useSnackbar } from '../../../../../hooks/SnackbarProvider/SnackbarProvider';
import { validateCurp } from "../../../../../components/CURP/validationCurp";
import { isValidEmail, onlyAlphaNumeric, onlyNames, onlyNumbers } from "../../../../../components/Caracteres/caracteresEspeciales";
import ConfirmationModal from "../../../../../components/Modal/ConfirmationModal";
import { addDocumento } from "../../../../../shared/services/DemandaService";
import { getAllTipoJuicioDemandasHijos } from "shared/services/TipoJuicioService";
import { getSello } from "../../../../../shared/services/DemandaService";
import Acciones from "../../../../../components/Acciones/Acciones";
import { formatPhoneCelNumbers } from "../../../../../shared/Util";
import Anexo from "../RegistrosDemanda/Anexo";

export default function FormDemandaFamiliar({
  data,
  handleEditDemanda,
  onSave,
  juicioId,
  setSaveLocalStorage,
  setCerrarFuncion,
  tipoDemandaSeleccionada,
  isPreviewDemanda: isPreviewDemandaProp,
  setIsPreviewDemanda: setIsPreviewDemandaProp
}) {

  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [tabvalue, setTabValue] = useState(0);
  const [domicilioGeneralSeleccionado, setGeneralDomicilioSeleccionado] = useState('3');
  const [juzgados, setJuzgados] = useState([]);
  const [juzgado, setjuzgado] = useState("");

  const [errors, setErrors] = useState({});
  const { showSnackbar } = useSnackbar();
  const [motivoEdicion, setMotivoEdicion] = useState("");
  const [isPreviewDemanda, setIsPreviewDemandaLocal] = useState(false);

  const effectiveIsPreview = isPreviewDemandaProp !== undefined ? isPreviewDemandaProp : isPreviewDemanda;
  const effectiveSetIsPreview = setIsPreviewDemandaProp || setIsPreviewDemandaLocal;
  const [nuevoDocumento, setNuevoDocumento] = useState({
    actor: {
      nombre: data?.actor.nombre || "",
      apellidoPaterno: data?.actor.apellidoPaterno || "",
      apellidoMaterno: data?.actor.apellidoMaterno || "",
      curp: data?.actor.curp || "",
      ine: data?.actor.ine || "",
      celular: data?.actor.celular || "",
      domicilio: data?.actor.domicilio || "",
      correoElectronico: data?.actor.correoElectronico || "",
      tipoParte: 1
    },
    demandado: {
      nombre: data?.demandado.nombre || "",
      apellidoPaterno: data?.demandado.apellidoPaterno || "",
      apellidoMaterno: data?.demandado.apellidoMaterno || "",
      curp: data?.demandado.curp || "",
      ine: data?.demandado.ine || "",
      domicilio: data?.demandado.domicilio || "",
      tipoParte: 2,
    },
    general: {
      tieneAbogado: data?.general.tieneAbogado !== undefined ? data.general.tieneAbogado : 1,
      nombreAbogado: data?.general.nombreAbogado || "",
      cedulaAbogado: data?.general.cedulaAbogado || "",
      correoAbogado: data?.general.correoAbogado || "",
      tiposJuicios: data?.general.tiposJuicios || []
    },
    ultimoDomicilioFamiliar: data?.ultimoDomicilioFamiliar || data?.general?.domicilio || "",
    domicilioAcreedor: data?.domicilioAcreedor || data?.general?.domicilioAcreedor || "",
    anexos: data?.anexos || [],
    tipoJuicioId: tipoDemandaSeleccionada?.juicioId
  });
  useEffect(() => {
    loadJuzgados();
  }, [juicioId]);

  useEffect(() => {
    const demandaGuardadaLocalStorage = JSON.parse(localStorage.getItem('formDemanda'));

    if (demandaGuardadaLocalStorage) {
      const {
        actorTab,
        actorFisica,
        actorMoral,
        demandadoTab,
        demandadoFisica,
        demandadoMoral,
        anexos
      } = demandaGuardadaLocalStorage;

      const dataActor = actorTab === 0 ? actorFisica : actorMoral;
      const dataDemandado = demandadoTab === 0 ? demandadoFisica : demandadoMoral;


      setNuevoDocumento((prevState) => ({
        ...prevState,
        actor: {
          ...prevState.actor,
          nombre: dataActor.nombreActor || dataActor.nombreActorMoral || "",
          apellidoPaterno: dataActor.apellidoPaternoActor || "",
          apellidoMaterno: dataActor.apellidoMaternoActor || "",
        },
        demandado: {
          ...prevState.demandado,
          nombre: dataDemandado.nombreDemandado || dataDemandado.nombreDemandadoMoral || "",
          apellidoPaterno: dataDemandado.apellidoPaternoDemandado || "",
          apellidoMaterno: dataDemandado.apellidoMaternoDemandado || "",
        },
        anexos: anexos || [],
      }));
    }
  }, []);

  useEffect(() => {
    if (tipoDemandaSeleccionada) {
      onSave(() => handleConfirmSave);
      setSaveLocalStorage(() => saveInStorage);
      setCerrarFuncion(() => handleClose);
    }

  }, [nuevoDocumento])

  useEffect(() => {
    if (!tipoDemandaSeleccionada?.juicioId) {
      return;
    }

    setNuevoDocumento((prevState) => ({
      ...prevState,
      tipoJuicioId: tipoDemandaSeleccionada.juicioId,
    }));
  }, [tipoDemandaSeleccionada?.juicioId]);

  const saveInStorage = () => {
    const demandaRecuperada = JSON.parse(localStorage.getItem('formDemanda') || '{}');

    const data = {
      anexos: nuevoDocumento.anexos,
      actorTab: demandaRecuperada?.actorTab || 0,
      demandadoTab: demandaRecuperada?.demandadoTab || 0,
      actorFisica: {
        nombreActor: nuevoDocumento.actor.nombre,
        apellidoPaternoActor: nuevoDocumento.actor.apellidoPaterno,
        apellidoMaternoActor: nuevoDocumento.actor.apellidoMaterno,
      },
      actorMoral: {
        nombreActorMoral: nuevoDocumento.actor.nombre,
      },
      demandadoFisica: {
        nombreDemandado: nuevoDocumento.demandado.nombre,
        apellidoPaternoDemandado: nuevoDocumento.demandado.apellidoPaterno,
        apellidoMaternoDemandado: nuevoDocumento.demandado.apellidoMaterno,
      },
      demandadoMoral: {
        nombreDemandadoMoral: nuevoDocumento.demandado.nombre,
      }
    }
    localStorage.setItem('formDemanda', JSON.stringify(data));
  }

  const loadJuzgados = async () => {
    try {
      const tiposJuiciosTemp = await getAllTipoJuicioDemandasHijos(juicioId || data.tipoJuicioId);
      const tiposJuicios = tiposJuiciosTemp.filter(tipoJuicio => tipoJuicio.id !== juicioId);

      setJuzgados(tiposJuicios || []);
    } catch (error) {
      console.error("Error al obtener los Juzgados", error);
    }
  };

  // Adaptador: el hook trabaja con setAnexos(array), nosotros actualizamos el estado anidado
  const setAnexos = (next) => setNuevoDocumento(prev => ({ ...prev, anexos: next }));

  const {
    anexosErrors,
    previewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
    validateAnexos,
  } = useAnexos(nuevoDocumento.anexos, setAnexos);

  const fieldsMap = {
    'actor.nombre': onlyNames,
    'actor.apellidoPaterno': onlyNames,
    'actor.apellidoMaterno': onlyNames,
    'actor.curp': onlyAlphaNumeric,
    'actor.ine': onlyNumbers,
    'actor.celular': onlyNumbers,
    'demandado.nombre': onlyNames,
    'demandado.apellidoPaterno': onlyNames,
    'demandado.apellidoMaterno': onlyNames,
    'demandado.curp': onlyAlphaNumeric,
    'demandado.ine': onlyNumbers,
    'demandado.celular': onlyNumbers,
    'general.nombreAbogado': onlyNames,
    'general.cedulaAbogado': onlyAlphaNumeric,

  };


  const validationRules = {
    actor: { // Tab "Actor"
      'actor.nombre': { required: true },
      'actor.apellidoPaterno': { required: true },
      'actor.curp': { validate: validateCurp },
      'actor.celular': { required: true },
      'actor.domicilio': { required: true },
      'actor.correoElectronico': { required: true, validate: isValidEmail }
    },
    demandado: { // Tab "Demandado"
      'demandado.nombre': { required: true },
      'demandado.apellidoPaterno': { required: true },
      'demandado.curp': { validate: validateCurp },
      'demandado.domicilio': { required: nuevoDocumento.general.tiposJuicios.some(item => item.nombre == 'Familiar Oralidad (Divorcio Incausado Unilateral)') }
    },
    general: { // Tab "General"
      'ultimoDomicilioFamiliar': { required: true },
      'general.cedulaAbogado': { required: nuevoDocumento.general.tieneAbogado },
      'general.correoAbogado': { required: nuevoDocumento.general.tieneAbogado, validate: isValidEmail },
      'domicilioAcreedor': { required: nuevoDocumento.general.tiposJuicios.some(item => item.nombre == 'Familiar Oralidad (Alimentos)') }
    }
  };

  const validacionCampos = async () => {
    const tabs = {
      "actor": 0,
      "demandado": 1,
      "general": 2
    };

    // Obtener las reglas de validación para todas las secciones
    const allValidationRules = {
      ...validationRules.actor,
      ...validationRules.demandado,
      ...validationRules.general
    };

    // Validar todos los campos con las reglas combinadas
    let validationErrors = validateFields(nuevoDocumento, allValidationRules, showSnackbar);
    if (nuevoDocumento.general.tiposJuicios.length === 0) {
      validationErrors.tipoJucios = "Es necesario seleccionar al menos un tipo de juicio";
    }

    // Cambio de tab y seteo de errores.
    if (Object.keys(validationErrors).length > 0) {
      let inputName = Object.keys(validationErrors)[0];
      let [tab, campo] = inputName.split(".");

      if (campo === "cedulaAbogado" || campo === "correoAbogado") {
        tab = "actor";
      }

      if (validationErrors.tipoJucios) { tab = "general" }


      handleTabChange(this, tabs[tab]); // Cambiar a la tab correspondiente

      setErrors(validationErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleButtonSave = async () => {
    const data = { ...nuevoDocumento, anexos: previewAnexos };

    try {
      let documento = await addDocumento(data);

      showSnackbar('Demanda generada con éxito', 'success');

      const sello = await getSello(documento.id);
      var blob = new Blob([sello], { type: 'application/pdf' });
      let link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.target = 'sello.pdf';
      link.click();
      navigate('/api/workflow/demanda');
    } catch (error) {
      showSnackbar(error.response.data[0].message, 'error');
    }
    effectiveSetIsPreview(false);
    localStorage.removeItem('formDemanda');
    setModalOpen(false);

  }

  const handleClose = () => {
    if (data) {
      navigate('/api/bandeja/entrada');
    } else {
      navigate('/api/workflow/demanda');
    }
    localStorage.removeItem('formDemanda');

  }


  const handleTabChange = (event, newValue) => { setTabValue(newValue); };

  const handleConfirmSave = async () => {
    const validacion = await validacionCampos();
    if (validacion) {
      if (!validateAnexos(showSnackbar)) {
        setTabValue(3);
        return;
      }
      effectiveSetIsPreview(true);
      setModalOpen(true);
    }
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    const keys = name.split('.');

    if ((name === "demandado.domicilio" || name === "actor.domicilio") && domicilioGeneralSeleccionado) {

      setNuevoDocumento(prevState => ({
        ...prevState,
        ultimoDomicilioFamiliar: domicilioGeneralSeleccionado === '1'
          ? value
          : domicilioGeneralSeleccionado === '2'
            ? value
            : domicilioGeneralSeleccionado === '3'
              ? ""
              : ""
      }));

    }


    setNuevoDocumento(prevState => {
      let updatedState = { ...prevState };

      let current = updatedState;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }

      // Validación especial para el campo 'telefono'
      let formattedValue = value;
      if (name === 'actor.celular') {


        // Si el campo es 'telefono', se formatea el valor
        formattedValue = formatPhoneCelNumbers(value);
        const numericValue = value.replace(/\D/g, '');
        current[keys[keys.length - 1]] = numericValue; // Guardamos el valor numérico


        event.target.value = formattedValue; // Mostramos el valor formateado en el input

      } else {
        // Si no es 'telefono', simplemente guardamos el valor como está
        const caracterValue = (fieldsMap[name] || ((val) => val))(value);
        current[keys[keys.length - 1]] = caracterValue;
      }

      let updatedErrors = {};
      const noopSnackbar = () => { };

      if (name === 'actor.curp' || name === 'demandado.curp') {
        updatedErrors = validateFields(
          updatedState,
          { [name]: { validate: validateCurp } },
          noopSnackbar
        );
      }

      setErrors(updatedErrors);

      return updatedState;
    }
    );
  };

  const handleChangeDomicilioGeneral = (e) => {


    let value = e.target.value;

    setGeneralDomicilioSeleccionado(value);
    setNuevoDocumento(prevState => ({
      ...prevState,
      ultimoDomicilioFamiliar: value === '1'
        ? prevState.actor.domicilio
        : value === '2'
          ? prevState.demandado.domicilio
          : value === '3'
            ? ""
            : ""
    }));

  }

  const handleJuzgadoChange = (e) => {
    let tiposJuiciosSelected = e.target.value;


    if (tiposJuiciosSelected) {

      let tipoJuicioObject = juzgados.find(element => element.id === tiposJuiciosSelected);


      let contieneUnilateral = false;
      let contieneBilateral = false;

      nuevoDocumento.general.tiposJuicios.forEach(element => {
        if (element.nombre === "Familiar Oralidad (Divorcio Incausado Unilateral)") {
          contieneUnilateral = true;
        }

        if (element.nombre === "Familiar Oralidad (Divorcio Incausado Bilateral)") {
          contieneBilateral = true;
        }
      });

      if ((contieneUnilateral && tipoJuicioObject.nombre === "Familiar Oralidad (Divorcio Incausado Bilateral)")
        || (contieneBilateral && tipoJuicioObject.nombre === "Familiar Oralidad (Divorcio Incausado Unilateral)")) {
        showSnackbar('No puede agregar dos tipos de juicios de divorcio Incausado', 'error');
        return;
      }


      setjuzgado(tiposJuiciosSelected);

      let existeJuzgado = nuevoDocumento.general.tiposJuicios.find(element => element.id === tiposJuiciosSelected);

      if (!existeJuzgado) {
        let juiciosTemp = nuevoDocumento.general.tiposJuicios;

        juiciosTemp.push(juzgados.filter(element => element.id === tiposJuiciosSelected)[0]);

        setNuevoDocumento(prevState => ({
          ...prevState,
          general: {
            ...prevState.general,
            tiposJuicios: juiciosTemp
          }
        }));
      }
    }

  }

  const handleDeleteTiposJuiciosGenerales = (juzgado) => {
    let tiposJuiciosSelected = juzgado;
    let juiciosTemp = nuevoDocumento.general.tiposJuicios.filter(element => element.id != tiposJuiciosSelected.id)

    setNuevoDocumento(prevState => ({
      ...prevState,
      general: {
        ...prevState.general,
        tiposJuicios: juiciosTemp
      }
    }));
  }

  const actualizarAnexos = () => {
    if (motivoEdicion) {
      handleEditDemanda(nuevoDocumento.anexos, motivoEdicion);
      navigate('/api/bandeja/entrada');
      showSnackbar('Anexos actualizados.', 'success');
    } else {
      showSnackbar('Por favor ingrese el motivo de edición.', 'error');
    }
  }

  const tieneErroresActor = Object.keys(errors).some(k =>
    k.startsWith('actor.') || k === 'general.nombreAbogado' || k === 'general.cedulaAbogado' || k === 'general.correoAbogado'
  );
  const tieneErroresDemandado = Object.keys(errors).some(k => k.startsWith('demandado.'));
  const tieneErroresGeneral = Object.keys(errors).some(k =>
    k === 'ultimoDomicilioFamiliar' || k === 'domicilioAcreedor' || k === 'tipoJucios'
  );

  const formulario = () => {
    return (
      <Box className="card-form">
        <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
          {tipoDemandaSeleccionada?.nombreJuicio}
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <form>
          <Grid container spacing={2} sx={{ flex: 1, overflowY: "auto" }}>
            <Grid item xs={12}>
              <Tabs value={tabvalue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
                <Tab
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      Actor
                      {tieneErroresActor && <ErrorIcon color="error" fontSize="small" />}
                    </Box>
                  }
                />
                <Tab
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      Demandado
                      {tieneErroresDemandado && <ErrorIcon color="error" fontSize="small" />}
                    </Box>
                  }
                />
                <Tab
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      General
                      {tieneErroresGeneral && <ErrorIcon color="error" fontSize="small" />}
                    </Box>
                  }
                />
                <Tab label="Documentos" />
              </Tabs>
            </Grid>

            {tabvalue === 0 && (
              <>
                <ActorDemandadoForm
                  data={nuevoDocumento.actor}
                  handleInputChange={handleInputChange}
                  prefix="actor"
                  errors={errors}
                  formatPhoneCelNumbers={formatPhoneCelNumbers}
                  isEditable={effectiveIsPreview}
                />

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        disabled={data || effectiveIsPreview ? true : false}
                        checked={nuevoDocumento.general.tieneAbogado === 1}
                        onChange={(e) =>
                          setNuevoDocumento((prevState) => ({
                            ...prevState,
                            general: {
                              ...prevState.general,
                              tieneAbogado: e.target.checked ? 1 : 0,
                            },
                          }))
                        }
                        color="primary"
                      />
                    }
                    label="Tiene abogado"
                  />
                </Grid>

                {nuevoDocumento.general.tieneAbogado === 1 && (
                  <>
                    <Grid item xs={4}>
                      <TextField
                        label="Nombre del abogado"
                        name="general.nombreAbogado"
                        InputProps={{ readOnly: effectiveIsPreview }}
                        fullWidth
                        value={nuevoDocumento.general.nombreAbogado}
                        onChange={handleInputChange}
                        error={!!errors["general.nombreAbogado"]}
                        helperText={errors["general.nombreAbogado"] || ''}
                      />
                    </Grid>

                    <Grid item xs={4}>
                      <TextField
                        label="Cédula profesional"
                        name="general.cedulaAbogado"
                        InputProps={{ readOnly: effectiveIsPreview }}
                        fullWidth
                        value={nuevoDocumento.general.cedulaAbogado}
                        onChange={handleInputChange}
                        error={!!errors["general.cedulaAbogado"]}
                        helperText={errors["general.cedulaAbogado"] || ''}
                      />
                    </Grid>

                    <Grid item xs={4}>
                      <TextField
                        label="Correo del abogado"
                        name="general.correoAbogado"
                        fullWidth
                        value={nuevoDocumento.general.correoAbogado}
                        InputProps={{ readOnly: effectiveIsPreview }}
                        onChange={handleInputChange}
                        error={!!errors["general.correoAbogado"]}
                        helperText={errors["general.correoAbogado"] || ''}
                      />
                    </Grid>
                  </>
                )}
              </>
            )}

            {tabvalue === 1 && (
              <ActorDemandadoForm
                data={nuevoDocumento.demandado}
                handleInputChange={handleInputChange}
                prefix="demandado"
                isEditable={effectiveIsPreview}
                errors={errors}
                formatPhoneCelNumbers={formatPhoneCelNumbers}
              />
            )}

            {tabvalue === 2 && (
              <Grid container spacing={2} mt={2}>
                {/* Sección de Juicios */}
                <Grid item xs={12} md={6}>
                  <Typography fontWeight="bold" gutterBottom>Juicios seleccionados</Typography>
                  <Paper
                    elevation={1}
                    sx={{ padding: 2, minHeight: 64, flex: 1, overflowY: "auto", mb: 2 }}
                  >
                    {nuevoDocumento.general.tiposJuicios.length === 0 ? (
                      <Typography variant="body2" color="textSecondary">
                        Ningún juicio seleccionado aún. Usa el selector de abajo para agregar.
                      </Typography>
                    ) : (
                      nuevoDocumento.general.tiposJuicios.map((juzgado) => (
                        <Chip
                          sx={{ mx: 1, mb: 1 }}
                          key={juzgado.id}
                          id={juzgado.id}
                          label={juzgado.nombre}
                          onDelete={() => {
                            if (!effectiveIsPreview) {
                              handleDeleteTiposJuiciosGenerales(juzgado);
                            }
                          }}
                        />
                      ))
                    )}
                  </Paper>

                  <Tooltip title="Divorcio unilateral y bilateral son mutuamente excluyentes." placement="top">
                    <Typography fontWeight="bold" gutterBottom sx={{ cursor: 'help', textDecoration: 'underline dotted' }}>
                      Juicios a tramitar
                    </Typography>
                  </Tooltip>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Selecciona uno o más juicios. Puedes combinar tipos compatibles.
                  </Typography>

                  <FormControl
                    fullWidth
                    error={!!errors.tipoJucios}
                    required
                    variant="outlined"
                  >
                    <Select
                      labelId="select-juzgado-label"
                      value={juzgado}
                      readOnly={effectiveIsPreview}
                      onChange={handleJuzgadoChange}
                      label="Juzgado"
                      fullWidth
                      required
                      displayEmpty
                      renderValue={
                        juzgado !== ""
                          ? undefined
                          : () => "Seleccionar juicio"
                      }
                    >
                      {juzgados.map((juzgado) => (
                        <MenuItem key={juzgado.id} value={juzgado.id}>
                          {juzgado.nombre}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>{errors?.tipoJucios || ""}</FormHelperText>
                  </FormControl>
                </Grid>

                {/* Divider Vertical */}
                <Grid item xs={12} md={1}>
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ display: { xs: "none", md: "block" }, height: "100%" }}
                  />
                </Grid>

                {/* Último domicilio familiar */}
                <Grid item xs={12} md={5}>
                  <Typography fontWeight="bold" gutterBottom>
                    Último domicilio familiar
                  </Typography>
                  <RadioGroup
                    onChange={(item) => {
                      if (!effectiveIsPreview) {
                        handleChangeDomicilioGeneral(item);
                      }
                    }}
                    value={domicilioGeneralSeleccionado}
                  >
                    <FormControlLabel key={1} value="1" readOnly={effectiveIsPreview} control={<Radio />} label="Mismo que el domicilio del actor" />
                    <FormControlLabel key={2} value="2" readOnly={effectiveIsPreview} control={<Radio />} label="Mismo que el domicilio del demandado" />
                    <FormControlLabel key={3} value="3" readOnly={effectiveIsPreview} control={<Radio />} label="Otro domicilio" />
                  </RadioGroup>

                  <TextField
                    label="Domicilio"
                    name="ultimoDomicilioFamiliar"
                    onChange={handleInputChange}
                    fullWidth
                    value={nuevoDocumento.ultimoDomicilioFamiliar}
                    InputProps={{
                      readOnly: (domicilioGeneralSeleccionado !== '3' && effectiveIsPreview) || effectiveIsPreview,
                    }}
                    error={!!errors["ultimoDomicilioFamiliar"]}
                    helperText={errors["ultimoDomicilioFamiliar"] || ''}
                  />

                  {nuevoDocumento.general.tiposJuicios.some(item => item.nombre === "Familiar Oralidad (Alimentos)") && (
                    <TextField
                      sx={{ mt: 2 }}
                      label="Domicilio acreedor"
                      name="domicilioAcreedor"
                      onChange={handleInputChange}
                      fullWidth
                      value={nuevoDocumento.domicilioAcreedor}
                      disabled={data || effectiveIsPreview}
                      error={!!errors["domicilioAcreedor"]}
                      helperText={errors["domicilioAcreedor"] || ''}
                    />
                  )}
                </Grid>

                {/* Motivo de edición */}
                {data && (
                  <>
                    <Grid item xs={12}>
                      <Divider sx={{ mt: 2, mb: 2, width: "100%" }} />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label="Motivo de edición"
                        disabled={effectiveIsPreview}
                        name="motivoEdicion"
                        onChange={(e) => { setMotivoEdicion(e.target.value); }}
                        fullWidth
                        value={motivoEdicion}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            )}

            {/* Tab 3: Documentos — Anexos */}
            {tabvalue === 3 && (
              <Grid container spacing={2} sx={{ mt: 2 }}>
                <Anexo
                  anexos={nuevoDocumento.anexos}
                  handleAnexoChange={handleAnexoChange}
                  handleRemoveAnexo={handleRemoveAnexo}
                  handleAddAnexo={handleAddAnexo}
                  anexosErrors={anexosErrors}
                  anexoRefs={anexoRefs}
                  isPreviewDemanda={effectiveIsPreview}
                  handlePreviewAnexos={handlePreviewAnexos}
                  isEditable={false}
                />

                {previewAnexos.length > 0 && (
                  <Grid item xs={12} sx={{ mt: 2 }}>
                    <Divider sx={{ mb: 2 }} />
                    <Typography variant="subtitle1" color="textSecondary" fontWeight="bold" gutterBottom>
                      Vista previa de anexos:
                    </Typography>
                    <Grid container spacing={2}>
                      {previewAnexos.map((item, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                          <TextField
                            label={`Anexo ${index + 1}`}
                            fullWidth
                            InputProps={{ readOnly: true }}
                            value={item}
                            variant="filled"
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>
                )}
              </Grid>
            )}
          </Grid>
        </form>
      </Box>
    );
  }

  return (
    <>
      {data && <Acciones accion1={actualizarAnexos} accion2={handleClose} />}

      <ConfirmationModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); effectiveSetIsPreview(false); }}
        onConfirm={handleButtonSave}
        title="¿Generar demanda?"
        message="Se registrará la demanda en el sistema y se descargará automáticamente un sello en PDF. Esta acción no se puede deshacer."
        confirmationButton="Sí, generar demanda"
        closeButton="No, cancelar"
        formulario={formulario}
      />

      {formulario()}
    </>
  );
}
