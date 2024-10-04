import React, { useState, useContext, useEffect } from "react";
import {
  TextField, Divider, IconButton, Select, MenuItem, FormHelperText,
  FormControl, Typography, Grid, Button, Box, InputLabel } from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import KeycloakConf from "../../../api/keycloakConf";
import { useLocation, useNavigate } from "react-router-dom";
import { onlyAlphaNumericSpace } from "../../../components/Caracteres/caracteresEspeciales";
import { useToastAlert } from "../../../components/Alert/ToastAlertSave/ToastAlertSave";
import { useToastAlertValidation } from "../../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import DeleteIcon from "@mui/icons-material/Delete";

export default function FormPromocion({
  carpeta,
  tipoPromocion,
  setTipoPromocion,
  errorMessages
}) {

  const location = useLocation();
  const [anexos, setAnexos] = useState([]);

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

  const handleChange = (event) => {
    setTipoPromocion({tipoPromocion: event.target.value});
  };

  return (
    <div>
      <form>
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

        <Box sx={{ marginTop: 2, marginBottom: 2}}>
            <Divider/>
        </Box>

      <Grid container>
        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth variant="outlined" error={!!errorMessages.tipoPromocion}>
            <InputLabel id="select-tipo-promocion-label">Tipo Promoción</InputLabel>
            <Select
              labelId="select-tipo-promocion-label"
              name="tipoPromocion"
              value={tipoPromocion.tipoPromocion}
              onChange={handleChange}
              label="Tipo Promocion"
              error={!!errorMessages.tipoPromocion}
            >
              <MenuItem value={"Escrito"}>Escrito</MenuItem>
              <MenuItem value={"Oficio"}>Oficio</MenuItem>
            </Select>
            {errorMessages.tipoPromocion && <FormHelperText>{errorMessages.tipoPromocion}</FormHelperText>}
          </FormControl>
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

      </form>
    </div>
  );
}
