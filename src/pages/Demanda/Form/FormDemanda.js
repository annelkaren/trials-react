import React, { useState } from 'react';
import {
  Container,
  TextField,
  Tabs,
  Tab,
  IconButton,
  Typography,
  Grid,
  Paper,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { addDocumento } from '../DemandaService';

export default function FormDemanda({ token }) {
  const [actorTab, setActorTab] = useState(0);
  const [demandadoTab, setDemandadoTab] = useState(0);
  const [anexos, setAnexos] = useState([]);
  const [tipoJuicioId, setTipoJuicioId] = useState(133); 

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevoDocumento = {
      actor: actor,
      demandado: demandado,
      anexos: anexos,
      tipoJuicioId: tipoJuicioId,
    };

    try {
      await addDocumento(token, nuevoDocumento);
      console.log('Documento agregado con éxito');
    } catch (error) {
      console.error('Error al agregar el documento:', error);
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ padding: 3, height: '500px', overflowY: 'scroll' }}>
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
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Apellido paterno"
                    name="apelidoPaterno"
                    fullWidth
                    value={actor.apelidoPaterno}
                    onChange={(e) => handleInputChange(e, setActor)}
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
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Apellido paterno"
                    name="apelidoPaterno"
                    fullWidth
                    value={demandado.apelidoPaterno}
                    onChange={(e) => handleInputChange(e, setDemandado)}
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
                />
              </Grid>
            )}

            {/* Anexos */}
            <Grid item xs={12}>
              <Typography variant="h6">Anexos</Typography>
              {anexos.map((anexo, index) => (
                <TextField
                  key={index}
                  label={`Anexo ${index + 1}`}
                  fullWidth
                  value={anexo}
                  onChange={(e) => handleAnexoChange(index, e.target.value)}
                  sx={{ mb: 2 }}
                />
              ))}
              <IconButton onClick={handleAddAnexo}>
                <AddCircleOutlineIcon />
              </IconButton>
            </Grid>

            
            <Grid item xs={12}>
              <button type="submit">Enviar</button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
}
