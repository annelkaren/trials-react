import React, { useState, useRef } from "react";
import {
  TextField, Divider, Select, MenuItem, FormHelperText,
  FormControl, Typography, Grid, Box, InputLabel, Checkbox,
  FormControlLabel
} from "@mui/material";
import Anexo from "pages/Registro/Demanda/Form/RegistrosDemanda/Anexo";
import DigitalizarDemanda from "pages/Registro/RegistrosAntiguos/DigitalizarDemanda";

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
  const [isButtonClicked, setIsButtonClicked] = useState(false);
  const anexoRefs = useRef([]);
  const [anexosErrors, setAnexosErrors] = useState([]);
  const [previewAnexos, setPreviewAnexos] = useState([]);


  const handleAddAnexo = () => {
    if (anexos.length === 0) {
      setAnexos([...anexos, ""]);

      setTimeout(() => {
        const lastAnexoRef = anexoRefs.current[anexos.length];
        if (lastAnexoRef) lastAnexoRef.focus();
      }, 0);
    }

  };

  const handleAnexoChange = (index, value) => {
    const newValue = value;
    const newAnexos = [...anexos];
    newAnexos[index] = newValue;
    setAnexos(newAnexos);

    const newAnexosErrors = [...anexosErrors];
    newAnexosErrors[index] = value.length >= 3 ? "" : `El anexo ${index + 1} debe tener al menos 3 caracteres.`;
    setAnexosErrors(newAnexosErrors);


  };
  const handleRemoveAnexo = (index) => {
    const newAnexos = anexos.filter((_, i) => i !== index);
    setAnexos(newAnexos);

    if (newAnexos.length === 0) {
      setIsButtonClicked(false);
    }
  };

  const handleChange = (event) => {
    setTipoPromocion((prev) => ({ ...prev, tipoPromocion: event.target.value, prioridad }));
  };

  const handleUrgenteChange = (event) => {
    const checked = event.target.checked;
    setPrioridad(checked);
    setTipoPromocion((prev) => ({ ...prev, urgente: checked }));
  };

  const handlePreviewAnexos = () => {
    const prevAnexos = anexos[0].split(",").map(part => part.trim()).filter(part => part !== '');
    setPreviewAnexos(prevAnexos);

  }

  return (
    <div>
      <form>
        <Grid container spacing={1} sx={{ marginTop: 2 }}>
          <Grid item xs={12} sm={6} md={2}>
            <Typography>Actor: </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={10}>
            <Typography style={{ color: "gray" }}>
              {carpeta.actor}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Typography>Demandado: </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={10}>
            <Typography style={{ color: "gray" }}>
              {carpeta.demandado || ""}
            </Typography>
          </Grid>
        </Grid>

        <Box sx={{ marginTop: 2, marginBottom: 2 }}>
          <Divider />
        </Box>

        <Grid container spacing={2} sx={{ marginTop: 2 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography sx={{ minWidth: "150px" }}>
                Tipo promoción
              </Typography>
              <FormControl
                fullWidth
                variant="outlined"
                error={!!errorMessages.tipoPromocion}
              >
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
                        <span style={{ color: "gray" }}>Selecciona uno</span>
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
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 5 }} />
        {/*  */}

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

          {anexos.length > 0 && (
            <Grid item xs >
              <p>Anexos precargados:</p>
              {previewAnexos.map((item, index) => (
                <TextField
                  sx={{ mt: 2 }}
                  label={`Anexo ${index + 1}`}
                  fullWidth
                  InputProps={{
                    readOnly: true,
                  }}
                  value={item}
                />
              ))}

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
