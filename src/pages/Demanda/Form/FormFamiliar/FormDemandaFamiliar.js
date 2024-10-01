import { Box, Button, Checkbox, Chip, FormControl, FormControlLabel, Grid, IconButton, MenuItem, Paper, Radio, RadioGroup, Select, Tab, Tabs, TextField, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import ActorDemandadoForm from "./ActorDemandadoForm";
import { fetchJuzgados } from '../../../../shared/services/JuzgadosService';
import keycloakConf from "../../../../api/keycloakConf";
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useLocation, useNavigate } from 'react-router-dom';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import { useToastAlertValidation } from '../../../../components/Alert/ToastAlertValidation/ToastAlertValidation';
import { validateCurp } from "../../../../components/CURP/validationCurp";
import { isValidEmail, onlyAlphaNumeric, onlyNames, onlyNumbers } from "../../../../components/Caracteres/caracteresEspeciales";

export default function FormDemandaFamiliar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [tabvalue, setTabValue] = useState(0);
  const [domicilioGeneralSeleccionado, setGeneralDomicilioSeleccionado] = useState('');
  const { getToken } = useContext(keycloakConf);
  const [juzgados, setJuzgados] = useState([]);
  const [juzgado, setjuzgado] = useState("");
  const { juicioId, nombreJuicio, materia } = location.state || {};
  const [errors, setErrors] = useState({});
  const { showSnackbar: showAlertValidate } = useToastAlertValidation();

  useEffect(() => {
    loadJuzgados();
  }, []);

  const loadJuzgados = async () => {
    try {
      const juzgados = await fetchJuzgados(getToken(), 0, 20);

      setJuzgados(juzgados.content || []);
    } catch (error) {
      console.error("Error al obtener los Juzgados", error);
    }
  };
  const fieldsMap = {
    'actor.nombre': onlyNames,
    'actor.apellidoPaterno': onlyNames,
    'actor.apellidoMaterno': onlyNames,
    'actor.curp': onlyAlphaNumeric,
    'actpr.ine': onlyAlphaNumeric,
    'actor.celular': onlyNumbers,
    'actor.domicilio': onlyAlphaNumeric,
    'actor.abogado.nombre': onlyNames,
    'actor.abogado.cedula': onlyAlphaNumeric,
    'actor.abogado.correo': isValidEmail,
    'demandado.nombre': onlyNames,
    'demandado.apellidoPaterno': onlyNames,
    'demandado.apellidoMaterno': onlyNames,
    'demandado.curp': onlyAlphaNumeric,
    'demandado.ine': onlyAlphaNumeric,
    'demandado.celular': onlyNumbers,
    'demandado.domicilio': onlyAlphaNumeric,
    'general.domicilio': onlyAlphaNumeric

  };

  const [nuevoDocumento, setNuevoDocumento] = useState({
    actor: {
      nombre: "",
      apellidoPaterno: "",
      apellidoMaterno: "",
      curp: "",
      ine: "",
      celular: "",
      domicilio: "",
      correoElectronico: "",
      tieneAgobado: true,
      abogado: {
        nombre: "",
        cedula: "",
        correo: ""
      }

    },
    demandado: {
      nombre: "",
      apellidoPaterno: "",
      apellidoMaterno: "",
      curp: "",
      ine: "",
      celular: "",
      domicilio: "",
      correoElectronico: ""
    },
    general: {
      domicilio: "",
      juicios: [],
      anexos: []
    },
    tipoJuicioId: juicioId
  });


  const validationRules = {
    actor: { // Tab "Actor"
      'actor.nombre': { required: true },
      'actor.apellidoPaterno': { required: true },
      'actor.apellidoMaterno': { required: true },
      'actor.curp': { validate: validateCurp },
      'actor.celular': { required: true },
      'actor.domicilio': { required: true },
      'actor.correoElectronico': { required: true, validate: isValidEmail },
      'actor.abogado.cedula': { required: nuevoDocumento.actor.tieneAgobado },
      'actor.abogado.correo': { required: nuevoDocumento.actor.tieneAgobado }
    },
    demandado: { // Tab "Demandado"
      'demandado.nombre': { required: true },
      'demandado.apellidoMaterno': { required: true },
      'demandado.apellidoPaterno': { required: true },
      'demandado.curp': { validate: validateCurp },
      'demandado.correoElectronico': { required: true, validate: isValidEmail }
    },
    general: { // Tab "General"
      'general.domicilio': { required: true }
    }
  };


  const handleButtonSave = () => {
    console.log(nuevoDocumento);


  }

  const handleClose = () => {
    navigate('/api/workflow/demanda');
  }

  const handleTabChange = (event, newValue) => {
    const currentValueTab = tabvalue;
    var rules;
    if (tabvalue == 0) { rules = validationRules.actor }
    else if (tabvalue == 1) { rules = validationRules.demandado }
    else if (tabvalue == 2) { rules = validationRules.general }

    const validationErrors = validateFields(nuevoDocumento, rules, showAlertValidate);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);

    }

    setTabValue(newValue);
  };

  const handleSubmit = () => {

  }

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    const keys = name.split('.');

    setNuevoDocumento(prevState => {
      let updatedState = { ...prevState };

      let current = updatedState;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }

      const caracterValue = (fieldsMap[name] || ((val) => val))(value);

      current[keys[keys.length - 1]] = caracterValue;

      const updatedErrors = validateFields(updatedState, validationRules, showAlertValidate);
      setErrors(updatedErrors);

      return updatedState;
    });
  };

  const handleChangeDomicilioGeneral = (e) => {
    let value = e.target.value;

    setGeneralDomicilioSeleccionado(value);

    if (value === '1') {

      setNuevoDocumento(prevState => ({
        ...prevState,
        general: {
          ...prevState.general,
          domicilio: prevState.actor.domicilio
        }
      }));
    } else if (value === '2') {

      setNuevoDocumento(prevState => ({
        ...prevState,
        general: {
          ...prevState.general,
          domicilio: prevState.demandado.domicilio
        }
      }));
    } else if (value === '3') {

      setNuevoDocumento(prevState => ({
        ...prevState,
        general: {
          ...prevState.general,
          domicilio: ""
        }
      }));
    }

  }

  const handleJuzgadoChange = (e) => {
    let juicioSelected = e.target.value;


    if (juicioSelected) {
      setjuzgado(juicioSelected);

      console.log("juicio seleccionado: " + juicioSelected);

      nuevoDocumento.general.juicios.find((element) => {
        console.log(element.id + " === " + juicioSelected);
      });

      let existeJuzgado = nuevoDocumento.general.juicios.find(element => element.id === juicioSelected);

      if (!existeJuzgado) {
        let juiciosTemp = nuevoDocumento.general.juicios;
        juiciosTemp.push(juzgados.filter(element => element.id == juicioSelected)[0]);

        setNuevoDocumento(prevState => ({
          ...prevState,
          general: {
            ...prevState.general,
            juicios: juiciosTemp
          }
        }));
      }
    }

  }


  const handleDeleteTiposJuiciosGenerales = (juzgado) => {
    let juicioSelected = juzgado;
    let juiciosTemp = nuevoDocumento.general.juicios.filter(element => element.id != juicioSelected.id)

    setNuevoDocumento(prevState => ({
      ...prevState,
      general: {
        ...prevState.general,
        juicios: juiciosTemp
      }
    }));
  }

  const handleAddAnexo = () => {

    let anexoTemp = nuevoDocumento.general.anexos;
    anexoTemp.push('');

    setNuevoDocumento(prevState => ({
      ...prevState,
      general: {
        ...prevState.general,
        anexo: anexoTemp
      }
    }));
  }

  const handleAnexoChange = (index, value) => {
    const newValue = value
    const newAnexo = nuevoDocumento.general.anexos;

    newAnexo[index] = newValue;

    setNuevoDocumento(prevState => ({
      ...prevState,
      general: {
        ...prevState.general,
        anexos: newAnexo
      }
    }));

  }

  const handleRemoveAnexo = (index) => {
    console.log(index);
    console.log(nuevoDocumento.general.anexos);


    const newAnexos = nuevoDocumento.general.anexos.filter((_, i) => i !== index);
    setNuevoDocumento(prevState => ({
      ...prevState,
      general: {
        ...prevState.general,
        anexos: newAnexos
      }
    }));
  }

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        {/* Sección de botones */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Button type="submit" variant="contained" color="success" onClick={handleButtonSave}>
            Guardar
          </Button>
          <Button variant="contained" color="error" onClick={handleClose} sx={{ ml: 2 }}>
            Cerrar
          </Button>
        </Box>

        {/* Sección de fecha y hora en una sola línea */}
        <Box>
          <p style={{ margin: 0 }}>
            Fecha: {new Date().toLocaleDateString()} | Hora: {new Date().toLocaleTimeString()}
          </p>
        </Box>
      </Box>

      <Paper elevation={9} sx={{ padding: 4, flex: 1, overflowY: 'auto' }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12}>
              <Tabs value={tabvalue} onChange={handleTabChange} variant="fullWidth">
                <Tab label="Actor" />
                <Tab label="Demandado" />
                <Tab label="General" />
              </Tabs>
            </Grid>

            {tabvalue === 0 && (
              <>
                <ActorDemandadoForm
                  data={nuevoDocumento.actor}
                  handleInputChange={handleInputChange}
                  prefix="actor"
                  errors={errors}
                />

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={nuevoDocumento.actor.tieneAgobado}
                        onChange={(e) => setNuevoDocumento(prevState => ({
                          ...prevState,
                          actor: {
                            ...prevState.actor,
                            tieneAgobado: e.target.checked
                          }
                        }))}
                        color="primary"
                      />
                    }
                    label="Tiene abogado"
                  />

                </Grid>

                {nuevoDocumento.actor.tieneAgobado && (
                  <>
                    <Grid item xs={4}>
                      <TextField
                        label="Nombre"
                        name="actor.abogado.nombre"
                        disabled={!nuevoDocumento.actor.tieneAgobado}
                        fullWidth
                        value={nuevoDocumento.actor.abogado.nombre}
                        onChange={handleInputChange}
                        error={!!errors["actor.abogado.nombre"]}
                        helperText={errors["actor.abogado.nombre"] || ''}
                      />
                    </Grid>

                    <Grid item xs={4}>
                      <TextField
                        label="Cédula"
                        name="actor.abogado.cedula"
                        disabled={!nuevoDocumento.actor.tieneAgobado}
                        fullWidth
                        value={nuevoDocumento.actor.abogado.cedula}
                        onChange={handleInputChange}
                        error={!!errors["actor.abogado.cedula"]}
                        helperText={errors["actor.abogado.cedula"] || ''}

                      />
                    </Grid>

                    <Grid item xs={4}>
                      <TextField
                        label="Correo"
                        name="actor.abogado.correo"
                        fullWidth
                        value={nuevoDocumento.actor.abogado.correo}
                        disabled={!nuevoDocumento.actor.tieneAgobado}
                        onChange={handleInputChange}
                        error={!!errors["actor.abogado.correo"]}
                        helperText={errors["actor.abogado.correo"] || ''}
                      />
                    </Grid>
                  </>
                )
                }



              </>)}

            {tabvalue === 1 && (
              <>
                <ActorDemandadoForm
                  data={nuevoDocumento.demandado}
                  handleInputChange={handleInputChange}
                  prefix="demandado"
                  errors={errors}
                />

              </>
            )}

            {tabvalue === 2 && (
              <>
                <Grid item xs={6}>

                  <Box paddingBottom={8}>
                    <Typography variant="h6">Juicios</Typography>
                    {nuevoDocumento.general.juicios.map((juzgado) => (
                      <Chip key={juzgado.id} id={juzgado.id} label={juzgado.nombre} onDelete={() => handleDeleteTiposJuiciosGenerales(juzgado)} />
                    ))}

                  </Box>
                  <Typography variant="h6">Agregar Juicio</Typography>

                  <Select
                    labelId="select-juzgado-label"
                    value={juzgado}
                    onChange={handleJuzgadoChange}
                    label="Juzgado"
                    fullWidth
                    required
                  >
                    {/* Opción por defecto deshabilitada */}
                    <MenuItem value="" disabled>
                      Seleccione un juzgado a agregar
                    </MenuItem>

                    {/* Opciones de juzgados */}
                    {juzgados.map((juzgado) => (
                      <MenuItem key={juzgado.id} value={juzgado.id}>
                        {juzgado.nombre}
                      </MenuItem>
                    ))}
                  </Select>

                </Grid>

                <Grid item xs={6}>
                  <Typography variant="h6">Último domicilio familiar</Typography>
                  <RadioGroup onChange={handleChangeDomicilioGeneral}  >

                    <FormControlLabel
                      key={1}
                      value="1"
                      control={<Radio />}
                      label={`Mismo que el domicilio del actor`}
                    />

                    <FormControlLabel
                      key={2}
                      value="2"
                      control={<Radio />}
                      label={`Mismo que el domicilio del demandado`}
                    />

                    <FormControlLabel
                      key={3}
                      value="3"
                      control={<Radio />}
                      label={`Otro domicilio`}
                    />

                  </RadioGroup>

                  <TextField
                    name="general.domicilio"
                    onChange={handleInputChange}
                    fullWidth
                    value={nuevoDocumento.general.domicilio}
                    disabled={domicilioGeneralSeleccionado != 3}
                  />

                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6">Anexos</Typography>
                  {nuevoDocumento.general.anexos.map((anexo, index) => (
                    <Grid container alignItems="center" key={index} sx={{ mt: 2 }}>
                      <Grid item xs>
                        <TextField
                          label={`Anexo ${index + 1}`}
                          fullWidth
                          value={anexo}
                          onChange={(e) => handleAnexoChange(index, e.target.value)}
                        />
                      </Grid>
                      <Grid item>
                        <IconButton
                          onClick={() => handleRemoveAnexo(index)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Grid>
                    </Grid>


                  ))}
                  <Button
                    startIcon={<AddCircleOutlineIcon />}
                    variant="contained"
                    onClick={handleAddAnexo}
                  >
                    Agregar Anexo
                  </Button>
                </Grid>
              </>
            )}

          </Grid>

        </form>


      </Paper>
    </>
  );
}