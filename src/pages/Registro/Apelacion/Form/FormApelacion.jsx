import React, { useState } from "react";
import {
  TextField, Divider, Typography, Grid2,
  Box, Card, List, ListItemButton, ListItemIcon, ListItemText, Checkbox,
} from "@mui/material";
import { onlyNames } from "@/components/Caracteres/caracteresEspeciales";
import Anexo from "@/pages/Registro/Demanda/Form/RegistrosDemanda/Anexo";
import { useAnexos } from "@/hooks/useAnexos";

export default function FormApelacion({
  carpeta,
  personas,
  selectedActorCheckboxes,
  setSelectedActorCheckboxes,
  selectedDemandadoCheckboxes,
  setSelectedDemandadoCheckboxes,
  otroNombreActor,
  setOtroNombreActor,
  otroNombreDemandado,
  setOtroNombreDemandado,
  anexos,
  setAnexos
}) {
  const {
    anexosErrors,
    previewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
  } = useAnexos(anexos, setAnexos);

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
  const isActorSelected = selectedActorCheckboxes.length > 0;
  const isDemandadoSelected = selectedDemandadoCheckboxes.length > 0;

  return (
    <div>
      <form>
        {/* Referencia del expediente */}
        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Datos del Expediente
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid2 container spacing={1}>
            <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
              <Typography fontWeight="bold">Actor</Typography>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6, md: 10 }}>
              <Typography sx={{ color: "var(--color-text-secondary)" }}>{carpeta.actor}</Typography>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
              <Typography fontWeight="bold">Demandado</Typography>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6, md: 10 }}>
              <Typography sx={{ color: "var(--color-text-secondary)" }}>{carpeta.demandado || ''}</Typography>
            </Grid2>
          </Grid2>
        </Box>

        {/* ¿Quién interpone la apelación? */}
        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            ¿Quién interpone la apelación?
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid2 container spacing={2}>
            {/* Columna Actor */}
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <Card>
                <Typography sx={{ padding: 2, fontWeight: 'bold' }}>Actores</Typography>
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
                      <ListItemText primary={`${actor.nombre} ${actor.apellidoPaterno || ''} ${actor.apellidoMaterno || ''}`.trim()} />
                    </ListItemButton>
                  ))}
                </List>
              </Card>
              <TextField
                label="Otro nombre actor"
                fullWidth
                sx={{ mt: 2 }}
                value={otroNombreActor}
                onChange={handleOtroNombreActorChange}
                disabled={isDemandadoSelected || otroNombreDemandado}
                helperText="Si ninguno de la lista aplica, escribe el nombre aquí."
              />
            </Grid2>

            {/* Columna Demandado */}
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <Card>
                <Typography sx={{ padding: 2, fontWeight: 'bold' }}>Demandados</Typography>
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
                      <ListItemText primary={`${demandado.nombre} ${demandado.apellidoPaterno || ''} ${demandado.apellidoMaterno || ''}`.trim()} />
                    </ListItemButton>
                  ))}
                </List>
              </Card>
              <TextField
                label="Otro nombre demandado"
                fullWidth
                sx={{ mt: 2 }}
                value={otroNombreDemandado}
                onChange={handleOtroNombreDemandadoChange}
                disabled={isActorSelected || otroNombreActor}
                helperText="Si ninguno de la lista aplica, escribe el nombre aquí."
              />
            </Grid2>
          </Grid2>
        </Box>

        {/* Documentos de soporte */}
        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Anexos
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid2 container spacing={2}>
            <Anexo
              anexos={anexos}
              handleAnexoChange={handleAnexoChange}
              handleRemoveAnexo={handleRemoveAnexo}
              handleAddAnexo={handleAddAnexo}
              anexosErrors={anexosErrors}
              anexoRefs={anexoRefs}
              isPreviewDemanda={false}
              handlePreviewAnexos={handlePreviewAnexos}
              isEditable={true}
            />

            {previewAnexos.length > 0 && (
              <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="subtitle1" color="textSecondary" fontWeight="bold" gutterBottom>
                  Vista previa de anexos:
                </Typography>
                <Grid2 container spacing={2}>
                  {previewAnexos.map((item, index) => (
                    <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                      <TextField
                        label={`Anexo ${index + 1}`}
                        fullWidth
                        InputProps={{ readOnly: true }}
                        value={item}
                        variant="filled"
                      />
                    </Grid2>
                  ))}
                </Grid2>
              </Grid2>
            )}
          </Grid2>
        </Box>
      </form>
    </div>
  );
}
