import React, { useState, useContext } from 'react';
import {
  Container,
  TextField,
  Tabs,
  Tab,
  IconButton,
  Typography,
  Grid,
  Paper,
  Button,
  Box
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { addDocumento } from '../DemandaService';
import KeycloakConf from '../../../api/keycloakConf'; 
import { useLocation, useNavigate } from 'react-router-dom';
import SweetAlertSave from '../../../components/Alert/SweetAlertSave/SweetAlertSave';
import { validateFields } from '../../../components/Alert/ValidationRequired/validationRequired';

export default function FormDemanda({ token }) {
  const location = useLocation();
  const navigate = useNavigate(); 
  const { juicioId, nombreJuicio, materia } = location.state || {};

  const [actorTab, setActorTab] = useState(0);
  const [demandadoTab, setDemandadoTab] = useState(0);
  const [anexos, setAnexos] = useState([]);
  const [tipoJuicioId, setTipoJuicioId] = useState(juicioId); 
  const { getToken } = useContext(KeycloakConf);

  const [actor, setActor] = useState({
    nombre: '',
    apelidoPaterno: '',
    apellidoMaterno: '',
    pseudonimo: '',
    tipoPersona: 'fisica', 
    tipoparte: 1,
  });

  const [demandado, setDemandado] = useState({
    nombre: '',
    apelidoPaterno: '',
    apellidoMaterno: '',
    pseudonimo: '',
    tipoPersona: 'fisica',
    tipoparte: 2,
  });

  const [errors, setErrors] = useState({});

  const handleActorTabChange = (event, newValue) => {
    setActorTab(newValue);
    setActor({
      ...actor,
      tipoPersona: newValue === 0 ? 'fisica' : 'moral',
    });
  };

  const handleDemandadoTabChange = (event, newValue) => {
    setDemandadoTab(newValue);
    setDemandado({
      ...demandado,
      tipoPersona: newValue === 0 ? 'fisica' : 'moral',
    });
  };

  const handleAddAnexo = () => {
    setAnexos([...anexos, '']);
  };

  const handleAnexoChange = (index, value) => {
    const newAnexos = [...anexos];
    newAnexos[index] = value;
    setAnexos(newAnexos);
  };

  const handleInputChange = (e, setStateFunction) => {
    const { name, value } = e.target;
    setStateFunction(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setActor({
      nombre: '',
      apelidoPaterno: '',
      apellidoMaterno: '',
      pseudonimo: '',
      tipoPersona: 'fisica',
      tipoparte: 1,
    });
    setDemandado({
      nombre: '',
      apelidoPaterno: '',
      apellidoMaterno: '',
      pseudonimo: '',
      tipoPersona: 'fisica',
      tipoparte: 2,
    });
    setAnexos([]);
    setTipoJuicioId('');
    setErrors({});
  };

  const validateForm = () => {
    const actorRules = {
      nombre: { required: true },
      apelidoPaterno: { required: actor.tipoPersona === 'fisica' },
    };

    const demandadoRules = {
      nombre: { required: true },
      apelidoPaterno: { required: demandado.tipoPersona === 'fisica' },
    };

    const actorErrors = validateFields(actor, actorRules);
    const demandadoErrors = validateFields(demandado, demandadoRules);

    setErrors({
      ...actorErrors,
      ...demandadoErrors,
    });

    return Object.keys(actorErrors).length === 0 && Object.keys(demandadoErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const token = await getToken();  

    const nuevoDocumento = {
      actor: actor,
      demandado: demandado,
      anexos: anexos,
      tipoJuicioId: tipoJuicioId,
    };

    try {
      await addDocumento(token, nuevoDocumento);
      console.log('Documento agregado con éxito');
      resetForm();
      SweetAlertSave.showSuccess();
    } catch (error) {
      console.error('Error al agregar el documento:', error);
      SweetAlertSave.showError();
    }
  };

  const handleClose = () => {
    navigate('/api/core/tipojuicio');
  };

  return (
    <Container>
      <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
        <Button type="submit" variant="contained" color="success" onClick={handleSubmit}>
          Guardar
        </Button>
        <Button variant="contained" color="error" onClick={handleClose} sx={{ ml: 2 }}>
          Cerrar
        </Button>
      </Box>

      {/* <Paper elevation={9} sx={{ padding: 4, height: '500px', overflowY: 'scroll' }}> */}
      <Paper elevation={9} sx={{ padding: 4, minHeight: 'calc(100vh - 100px)', height: '500px', overflowY: 'scroll' }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12}>
              <Typography variant="h6">Actor</Typography>
            </Grid>

            <Grid item xs={12}>
              <Tabs value={actorTab} onChange={handleActorTabChange} variant="fullWidth">
                <Tab label="Persona física" />
                <Tab label="Persona moral" />
              </Tabs>
            </Grid>

            {actorTab === 0 && (
              <>
                <Grid item xs={6}>
                  <TextField
                    label="Nombre(s)"
                    name="nombre"
                    fullWidth
                    value={actor.nombre}
                    onChange={(e) => handleInputChange(e, setActor)}
                    error={!!errors.nombre}
                    helperText={errors.nombre}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Apellido paterno"
                    name="apelidoPaterno"
                    fullWidth
                    value={actor.apelidoPaterno}
                    onChange={(e) => handleInputChange(e, setActor)}
                    error={!!errors.apelidoPaterno}
                    helperText={errors.apelidoPaterno}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Apellido materno (Opcional)"
                    name="apellidoMaterno"
                    fullWidth
                    value={actor.apellidoMaterno}
                    onChange={(e) => handleInputChange(e, setActor)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Pseudónimo (Opcional)"
                    name="pseudonimo"
                    fullWidth
                    value={actor.pseudonimo}
                    onChange={(e) => handleInputChange(e, setActor)}
                  />
                </Grid>
              </>
            )}

            {actorTab === 1 && (
              <Grid item xs={12}>
                <TextField
                  label="Nombre"
                  name="nombre"
                  fullWidth
                  value={actor.nombre}
                  onChange={(e) => handleInputChange(e, setActor)}
                  error={!!errors.nombre}
                  helperText={errors.nombre}
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <Typography variant="h6">Demandado</Typography>
            </Grid>

            <Grid item xs={12}>
              <Tabs value={demandadoTab} onChange={handleDemandadoTabChange} variant="fullWidth">
                <Tab label="Persona física" />
                <Tab label="Persona moral" />
              </Tabs>
            </Grid>

            {demandadoTab === 0 && (
              <>
                <Grid item xs={6}>
                  <TextField
                    label="Nombre(s)"
                    name="nombre"
                    fullWidth
                    value={demandado.nombre}
                    onChange={(e) => handleInputChange(e, setDemandado)}
                    error={!!errors.nombre}
                    helperText={errors.nombre}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Apellido paterno"
                    name="apelidoPaterno"
                    fullWidth
                    value={demandado.apelidoPaterno}
                    onChange={(e) => handleInputChange(e, setDemandado)}
                    error={!!errors.apelidoPaterno}
                    helperText={errors.apelidoPaterno}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Apellido materno (Opcional)"
                    name="apellidoMaterno"
                    fullWidth
                    value={demandado.apellidoMaterno}
                    onChange={(e) => handleInputChange(e, setDemandado)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Pseudónimo (Opcional)"
                    name="pseudonimo"
                    fullWidth
                    value={demandado.pseudonimo}
                    onChange={(e) => handleInputChange(e, setDemandado)}
                  />
                </Grid>
              </>
            )}

            {demandadoTab === 1 && (
              <Grid item xs={12}>
                <TextField
                  label="Nombre"
                  name="nombre"
                  fullWidth
                  value={demandado.nombre}
                  onChange={(e) => handleInputChange(e, setDemandado)}
                  error={!!errors.nombre}
                  helperText={errors.nombre}
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <Typography variant="h6">Anexos</Typography>
              <Button
                variant="outlined"
                startIcon={<AddCircleOutlineIcon />}
                onClick={handleAddAnexo}
              >
                Agregar Anexo
              </Button>
            </Grid>

            {anexos.map((anexo, index) => (
              <Grid item xs={12} key={index}>
                <TextField
                  label={`Anexo ${index + 1}`}
                  value={anexo}
                  onChange={(e) => handleAnexoChange(index, e.target.value)}
                  fullWidth
                />
              </Grid>
            ))}
          </Grid>
        </form>
      </Paper>
    </Container>
  );
}
