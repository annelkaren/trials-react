import React, { useState } from "react";
import {
  TextField,
  Divider,
  IconButton,
  Typography,
  Grid,
  Button,
  Box,
  Card,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Checkbox,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteIcon from "@mui/icons-material/Delete";
import { onlyAlphaNumericSpace, onlyNames } from "../../../components/Caracteres/caracteresEspeciales";
import { createApelacion } from "../ApelacionService"; 
import { getSello } from '../../Demanda/DemandaService';
import { useToastAlert } from '../../../components/Alert/ToastAlertSave/ToastAlertSave';
import { useToastAlertValidation } from '../../../components/Alert/ToastAlertValidation/ToastAlertValidation';

export default function FormApelacion({
  carpeta,
  token, 
  personas, 
}) {
  const [anexos, setAnexos] = useState([]);
  const { showSnackbar } = useToastAlert();
  const { showSnackbar: showAlertValidate } = useToastAlertValidation();
  const [selectedActorCheckboxes, setSelectedActorCheckboxes] = useState([]);
  const [selectedDemandadoCheckboxes, setSelectedDemandadoCheckboxes] = useState([]);
  const [otroNombreActor, setOtroNombreActor] = useState("");
  const [otroNombreDemandado, setOtroNombreDemandado] = useState("");

  const handleAddAnexo = () => {
    setAnexos([...anexos, ""]);
  };

  const handleAnexoChange = (index, value) => {
    const newValue = onlyAlphaNumericSpace(value);
    const newAnexos = [...anexos];
    newAnexos[index] = newValue;
    setAnexos(newAnexos);
  };

  const handleRemoveAnexo = (index) => {
    const newAnexos = anexos.filter((_, i) => i !== index);
    setAnexos(newAnexos);
  };

  const handleActorCheckboxChange = (id) => {
    setSelectedActorCheckboxes((prev) => 
      prev.includes(id) ? prev.filter((checkboxId) => checkboxId !== id) : [id]
    );
    setSelectedDemandadoCheckboxes([]);
    setOtroNombreDemandado("");
  };

  const handleDemandadoCheckboxChange = (id) => {
    setSelectedDemandadoCheckboxes((prev) => 
      prev.includes(id) ? prev.filter((checkboxId) => checkboxId !== id) : [id]
    );
    setSelectedActorCheckboxes([]);
    setOtroNombreActor("");
  };

  const handleOtroNombreActorChange = (e) => {
    const value = onlyNames(e.target.value);
    setOtroNombreActor(value);
    if (value) {
      setOtroNombreDemandado("");
    }
  };

  const handleOtroNombreDemandadoChange = (e) => {
    const value = onlyNames(e.target.value);
    setOtroNombreDemandado(value);
    if (value) {
      setOtroNombreActor("");
    }
  };

  const actores = personas.filter(persona => persona.tipoPartesNombre === "Actor");
  const demandados = personas.filter(persona => persona.tipoPartesNombre === "Demandado");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const invalidAnexos = anexos.filter(anexo => anexo.length < 3);
    if (invalidAnexos.length > 0) {
      showSnackbar("Todos los anexos deben tener al menos 3 caracteres.", "error");
      return;
    }
    if (selectedActorCheckboxes.length === 0 && selectedDemandadoCheckboxes.length === 0) {
      showSnackbar("Debe seleccionar al menos un actor o demandado.", "error");
      return;
    }

    const selectedActors = selectedActorCheckboxes.map((id) => {
      const persona = personas.find((p) => p.tiposPartesId === id);
      return {
        nombre: persona.nombre,
        apellidoPaterno: persona.apellidoPaterno,
        apellidoMaterno: persona.apellidoMaterno,
        pseudonimo: "",
        tipoPersona: "fisica",
        tipoPartes: id,
      };
    });

    const data = {
      carpetaId: 51,
      apelacionPersonaRecords: selectedActors,
      anexos: anexos.map(anexo => ({ nombre: anexo })),
      otroNombreActor,
      otroNombreDemandado,
    };

    console.log("Datos enviados:", data);

    try {
      const result = await createApelacion(token, data);
      showSnackbar("Apelación generada con éxito", "success");

      const sello = await getSello(token, result.id);
      const blob = new Blob([sello], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.target = 'sello.pdf';
      link.click();
    } catch (error) {
      console.error("Error al enviar la apelación:", error);
    }
  };

  const isActorSelected = selectedActorCheckboxes.length > 0;
  const isDemandadoSelected = selectedDemandadoCheckboxes.length > 0;

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={1} sx={{ marginTop: 2 }}>
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="h6">Actor: </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={10}>
            <Typography variant="h6" style={{ color: 'gray' }}>{carpeta.actor}</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="h6">Demandado: </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={10}>
            <Typography variant="h6" style={{ color: 'gray' }}>{carpeta.demandado || ''}</Typography>
          </Grid>
        </Grid>

        <Box sx={{ marginTop: 2, marginBottom: 2 }}>
          <Divider />
        </Box>

        <Grid container spacing={2} sx={{ mt: 4 }}>
          <Grid item xs={6}>
            <Card>
              <Typography variant="h6" sx={{ padding: 2 }}>Actores</Typography>
              <List dense component="div" role="list">
                {actores.map((actor) => (
                  <ListItemButton key={actor.tiposPartesId}>
                    <ListItemIcon>
                      <Checkbox
                        checked={selectedActorCheckboxes.includes(actor.tiposPartesId)}
                        tabIndex={-1}
                        disableRipple
                        onChange={() => handleActorCheckboxChange(actor.tiposPartesId)}
                        disabled={isDemandadoSelected}
                      />
                    </ListItemIcon>
                    <ListItemText primary={`${actor.nombre} ${actor.apellidoPaterno} ${actor.apellidoMaterno}`} />
                  </ListItemButton>
                ))}
              </List>
            </Card>
          </Grid>
          
          <Grid item xs={6}>
            <Card>
              <Typography variant="h6" sx={{ padding: 2 }}>Demandados</Typography>
              <List dense component="div" role="list">
                {demandados.map((demandado) => (
                  <ListItemButton key={demandado.tiposPartesId}>
                    <ListItemIcon>
                      <Checkbox
                        checked={selectedDemandadoCheckboxes.includes(demandado.tiposPartesId)}
                        tabIndex={-1}
                        disableRipple
                        onChange={() => handleDemandadoCheckboxChange(demandado.tiposPartesId)}
                        disabled={isActorSelected}
                      />
                    </ListItemIcon>
                    <ListItemText primary={`${demandado.nombre} ${demandado.apellidoPaterno} ${demandado.apellidoMaterno}`} />
                  </ListItemButton>
                ))}
              </List>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Otro Nombre Actor"
              fullWidth
              value={otroNombreActor}
              onChange={handleOtroNombreActorChange}
              disabled={isDemandadoSelected || otroNombreDemandado}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Otro Nombre Demandado"
              fullWidth
              value={otroNombreDemandado}
              onChange={handleOtroNombreDemandadoChange}
              disabled={isActorSelected || otroNombreActor}
            />
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12}>
            <Typography variant="h6">Anexos</Typography>
            {anexos.map((anexo, index) => (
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
              sx={{ marginTop: 2 }}
            >
              Agregar Anexo
            </Button>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12}>
            <Button type="submit" variant="contained">Guardar Apelación</Button>
          </Grid>
        </Grid>
      </form>
    </div>
  );
}
