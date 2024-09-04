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
  Box
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

export default function FormDemanda() {
  const [actorTab, setActorTab] = useState(0);
  const [demandadoTab, setDemandadoTab] = useState(0);
  const [anexos, setAnexos] = useState([]);

  const handleActorTabChange = (event, newValue) => {
    setActorTab(newValue);
  };

  const handleDemandadoTabChange = (event, newValue) => {
    setDemandadoTab(newValue);
  };

  const handleAddAnexo = () => {
    setAnexos([...anexos, '']);
  };

  const handleAnexoChange = (index, value) => {
    const newAnexos = [...anexos];
    newAnexos[index] = value;
    setAnexos(newAnexos);
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ padding: 3, height: '500px', overflowY: 'scroll' }}>
        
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
                <TextField label="Nombre(s)" fullWidth />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Apellido paterno" fullWidth />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Apellido materno (Opcional)" fullWidth />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Pseudónimo (Opcional)" fullWidth />
              </Grid>
            </>
          )}

          {actorTab === 1 && (
            <Grid item xs={12}>
              <TextField label="Nombre" fullWidth />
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
                <TextField label="Nombre(s)" fullWidth />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Apellido paterno" fullWidth />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Apellido materno (Opcional)" fullWidth />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Pseudónimo (Opcional)" fullWidth />
              </Grid>
            </>
          )}

          {demandadoTab === 1 && (
            <Grid item xs={12}>
              <TextField label="Nombre" fullWidth />
            </Grid>
          )}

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
        </Grid>
      </Paper>
    </Container>
  );
}
