import React from "react";
import {
  TextField, Divider, Select, MenuItem, FormHelperText,
  FormControl, Typography, Grid, Box, InputLabel, Checkbox,
  FormControlLabel
} from "@mui/material";
import Anexo from "pages/Registro/Demanda/Form/RegistrosDemanda/Anexo";
import DigitalizarDemanda from "pages/Registro/RegistrosAntiguos/DigitalizarDemanda";
import { useAnexos } from "hooks/useAnexos";

export default function FormPromocion({
  carpeta,
  tipoPromocion,
  setTipoPromocion,
  errorMessages,
  anexos,
  setAnexos,
  prioridad,
  setPrioridad,
  onFileSelect,
  isOficialia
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

  const handleChange = (event) => {
    setTipoPromocion((prev) => ({ ...prev, tipoPromocion: event.target.value, prioridad }));
  };

  const handleUrgenteChange = (event) => {
    const checked = event.target.checked;
    setPrioridad(checked);
    setTipoPromocion((prev) => ({ ...prev, urgente: checked }));
  };

  return (
    <div>
      <form>
        <Grid container spacing={1} sx={{ marginTop: 2 }}>
          <Grid item xs={12} sm={6} md={2}>
            <Typography fontWeight="bold">Actor</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={10}>
            <Typography sx={{ color: "var(--color-text-secondary)" }}>
              {carpeta.actor}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Typography fontWeight="bold">Demandado</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={10}>
            <Typography sx={{ color: "var(--color-text-secondary)" }}>
              {carpeta.demandado || ""}
            </Typography>
          </Grid>
        </Grid>

        <Box sx={{ marginTop: 2, marginBottom: 2 }}>
          <Divider />
        </Box>

        <Grid container spacing={2} sx={{ marginTop: 2 }}>
          <Grid item xs={12} sm={6} md={4}>

              <Typography variant="body1" sx={{ mb:2 }}> Tipo promoción </Typography>

              <FormControl fullWidth variant="outlined" error={!!errorMessages.tipoPromocion}  sx={{ mb:2 }}>

                <InputLabel id="select-tipo-promocion-label"></InputLabel>
                <Select
                  labelId="select-tipo-promocion-label"
                  name="tipoPromocion"
                  value={tipoPromocion.tipoPromocion}
                  onChange={handleChange}
                  label=""
                  error={!!errorMessages.tipoPromocion}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span className="text-muted">Selecciona uno</span>
                      );
                    }
                    return selected === "ESCRITO" ? "Escrito" : "Oficio";
                  }}
                >
                  <MenuItem value="ESCRITO">Escrito</MenuItem>
                  <MenuItem value="OFICIO">Oficio</MenuItem>
                </Select>

                {errorMessages.tipoPromocion && (
                  <FormHelperText>{errorMessages.tipoPromocion}</FormHelperText>
                )}
              </FormControl>

              <FormControlLabel
                control={<Checkbox checked={prioridad} onChange={handleUrgenteChange} />}
                label="Urgente"
              />

          </Grid>
        </Grid>

        <Divider sx={{ my: 5 }} />

        {/* ANEXOS */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={1} mt={2}>
            <Typography>Anexos: </Typography>
          </Grid>

          <Anexo
            anexos={anexos}
            handleAnexoChange={handleAnexoChange}
            handleRemoveAnexo={handleRemoveAnexo}
            handleAddAnexo={handleAddAnexo}
            anexosErrors={anexosErrors}
            anexoRefs={anexoRefs}
            isPreviewDemanda={false}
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

          {!isOficialia && (
            <Grid container spacing={12} >
              <Grid item xs={12} sm={1} mt={2}>Documento expediente: </Grid>
              <DigitalizarDemanda onFileSelect={onFileSelect} />
            </Grid>
          )}


        </Grid>
      </form>
    </div>
  );
}
