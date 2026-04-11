import React, { useState, useEffect } from "react";
import {
  TextField, Divider, Radio, RadioGroup, FormHelperText, FormControl, Typography, Grid,
  Box, FormControlLabel, FormLabel, Autocomplete
} from "@mui/material";
import { useLocation } from "react-router-dom";

export default function FormAmparo({
  carpeta,
  formAmparoData,
  setFormAmparoData,
  tribunalesFederales,
  tribunalesColegiados,
  sentidoAmparo,
  sentidoImpugnacion,
  handleRadioTipoAmparo,
  errorMessages,
}) {
  const location = useLocation();
  const [tipoAmparo, setTipoAmparo] = useState({ tipoAmparo: '' });
  const [numeroAmparo, setNumeroAmparo] = useState([]);
  const [listTribunales, setListTribunales] = useState([]);
  const [tribunalSelect, setTribunalSelect] = useState("");
  const [errorFechaTermino, setErrorFechaTermino] = useState("");
  const [errorfechaPresentacion, setErrorFechaPresentacion] = useState("");
  const [quejosoTouched, setQuejosoTouched] = useState(false);
  const { isEdit } = location.state || {};

  useEffect(() => {
    if (isEdit) return;
    if (formAmparoData.fechaPresentacion) return;

    const today = new Date().toISOString().split("T")[0];
    setFormAmparoData((prevData) => ({
      ...prevData,
      fechaPresentacion: today,
    }));
  }, [isEdit, formAmparoData.fechaPresentacion, setFormAmparoData]);

  useEffect(() => {
    if (isEdit && formAmparoData.tipoAmparo) {
      handleRadioTipoAmparo(
        { carpetaId: carpeta.idCarpeta, clavePieza: formAmparoData.tipoAmparo },
        setNumeroAmparo
      );
    }
  }, [isEdit, formAmparoData.tipoAmparo]);

  useEffect(() => {
    if (formAmparoData.tipoAmparo === "AD") {
      setListTribunales(tribunalesFederales || []);
      return;
    }

    if (formAmparoData.tipoAmparo === "AM") {
      setListTribunales(tribunalesColegiados || []);
      return;
    }

    setListTribunales([]);
  }, [formAmparoData.tipoAmparo, tribunalesFederales, tribunalesColegiados]);

  useEffect(() => {
    if (formAmparoData.tipoAmparo === "AD") {
      setTribunalSelect(formAmparoData.tribunalId || "");
      return;
    }

    if (formAmparoData.tipoAmparo === "AM") {
      setTribunalSelect(formAmparoData.salaId || "");
      return;
    }

    setTribunalSelect("");
  }, [formAmparoData.tipoAmparo, formAmparoData.tribunalId, formAmparoData.salaId]);


  const handleChange = (event) => {
    const { name, value } = event.target;



    if (name === 'tipoAmparo') {

      setTipoAmparo({ tipoAmparo: event.target.value });
      handleRadioTipoAmparo({ carpetaId: carpeta.idCarpeta, clavePieza: value }, setNumeroAmparo);

      setListTribunales([]);
      setTribunalSelect('');

      if (value === 'AD') {
        setListTribunales(tribunalesFederales);
      }

      if (value === 'AM') {
        setListTribunales(tribunalesColegiados);
      }


      setFormAmparoData((prevData) => ({
        ...prevData,
        tipoAmparo: value,
        tribunalId: null,
        salaId: null,
        impugnacion: null,
        sentidoAmparo: '',
        sentidoImpugnacion: '',
      }));
    }

    if (name === 'fechaPresentacion') {
      const fechaTermino = new Date(formAmparoData.fechaTermino);
      const fechaPresentacion = new Date(value);
      if (fechaPresentacion > fechaTermino) {
        setErrorFechaPresentacion("La fecha de presentación no puede ser posterior a la de término.");
      } else {
        setErrorFechaPresentacion("");
        setFormAmparoData((prevData) => ({
          ...prevData,
          fechaPresentacion: value,
        }));
      }
    }

    if (name === "fechaTermino") {
      const fechaPresentacion = new Date(formAmparoData.fechaPresentacion);
      const fechaTermino = new Date(value);

      if (fechaTermino < fechaPresentacion) {
        setErrorFechaTermino("La fecha de término no puede ser anterior a la de presentación.");
      } else {
        setErrorFechaTermino("");
        setFormAmparoData((prevData) => ({
          ...prevData,
          fechaTermino: value,
        }));
      }
    }

    if (name === 'impugnacion') {
      setFormAmparoData((prevData) => ({
        ...prevData,
        impugnacion: value
      }));

      if (value === '0') {
        setFormAmparoData((prevData) => ({
          ...prevData,
          sentidoImpugnacion: ''
        }));
      }
    }

    if (name === 'tribunal') {
      setTribunalSelect(value);

      const tipoAmparoActual = tipoAmparo.tipoAmparo || formAmparoData.tipoAmparo;

      if (tipoAmparoActual === 'AD') {
        setFormAmparoData((prevData) => ({
          ...prevData,
          salaId: null,
          tribunalId: value
        }));
      }

      if (tipoAmparoActual === 'AM') {
        setFormAmparoData((prevData) => ({
          ...prevData,
          salaId: value,
          tribunalId: null
        }));
      }
    }

    if (name === 'sentidoAmparo') {
      setFormAmparoData((prevData) => ({
        ...prevData,
        sentidoAmparo: value
      }));
    }

    if (name === 'sentidoImpugnacion') {
      setFormAmparoData((prevData) => ({
        ...prevData,
        sentidoImpugnacion: value
      }));
    }
  };

  const handleInputChange = (e) => {
    const { value } = e.target;

    setFormAmparoData((prevData) => ({
      ...prevData,
      quejoso: value
    }));
  };

  const handleBlurQuejoso = () => {
    setQuejosoTouched(true);
  };

  const handleTribunalChange = (event, selectedOption) => {
    const value = selectedOption?.id || '';
    setTribunalSelect(value);

    const tipoAmparoActual = tipoAmparo.tipoAmparo || formAmparoData.tipoAmparo;

    if (tipoAmparoActual === 'AD') {
      setFormAmparoData((prevData) => ({
        ...prevData,
        salaId: null,
        tribunalId: value
      }));
    }

    if (tipoAmparoActual === 'AM') {
      setFormAmparoData((prevData) => ({
        ...prevData,
        salaId: value,
        tribunalId: null
      }));
    }
  }

  const handleSentidoAmparoChange = (event, selectedOption) => {
    setFormAmparoData((prevData) => ({
      ...prevData,
      sentidoAmparo: selectedOption?.clave || ''
    }));
  }

  const handleSentidoImpugnacionChange = (event, selectedOption) => {
    setFormAmparoData((prevData) => ({
      ...prevData,
      sentidoImpugnacion: selectedOption?.clave || ''
    }));
  }

  return (
    <div>
      <form>
        {/* Card 1: Datos del Amparo */}
        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Datos del Amparo
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={1} sx={{ mb: 2 }}>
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

          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl
                fullWidth
                variant="outlined"
                error={!!errorMessages.tipoAmparo}
              >
                <FormLabel id="radio-tipo-amparo-label">Tipo de amparo</FormLabel>
                <RadioGroup
                  labelId="radio-tipo-amparo-label"
                  name="tipoAmparo"
                  value={formAmparoData.tipoAmparo}
                  onChange={handleChange}
                  label=""
                  error={!!errorMessages.tipoAmparo}
                >
                  <FormControlLabel value="AD" control={<Radio />} label="Directo" />
                  <FormControlLabel value="AM" control={<Radio />} label="Indirecto" />
                </RadioGroup>
                {errorMessages.tipoAmparo && (
                  <FormHelperText>{errorMessages.tipoAmparo}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <TextField
                name="numero-amparo"
                label="Número"
                variant="outlined"
                fullWidth
                value={numeroAmparo}
                InputProps={{ readOnly: true }}
                helperText="Se genera automáticamente según el tipo de amparo."
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Grid container direction="column" spacing={2}>
                <Grid item>
                  <TextField
                    label="Fecha de presentación"
                    name="fechaPresentacion"
                    fullWidth
                    required
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={errorMessages.fechaPresentacion}
                    value={formAmparoData.fechaPresentacion}
                    onChange={handleChange}
                  />
                  {errorMessages.fechaPresentacion && (
                    <FormHelperText>{errorMessages.fechaPresentacion}</FormHelperText>
                  )}
                  {errorfechaPresentacion && (
                    <FormHelperText error>{errorfechaPresentacion}</FormHelperText>
                  )}
                </Grid>
                <Grid item>
                  <TextField
                    label="Fecha término"
                    name="fechaTermino"
                    fullWidth
                    required
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={!!errorFechaTermino}
                    value={formAmparoData.fechaTermino}
                    onChange={handleChange}
                  />
                  {errorFechaTermino && (
                    <FormHelperText error>{errorFechaTermino}</FormHelperText>
                  )}
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Box>

        {/* Card 2: Demandante */}
        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Demandante
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={6}>
              <TextField
                label="Quejoso"
                name="quejoso"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                error={errorMessages.quejoso || (quejosoTouched && !formAmparoData.quejoso)}
                helperText={
                  errorMessages.quejoso ||
                  (quejosoTouched && !formAmparoData.quejoso ? "Este campo es requerido" : `${(formAmparoData.quejoso || '').length}/150 caracteres`)
                }
                inputProps={{ maxLength: 150 }}
                value={formAmparoData.quejoso}
                onChange={(e) => handleInputChange(e)}
                onBlur={handleBlurQuejoso}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Card 3: Tribunal y Resolución */}
        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Tribunal y Resolución
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth variant="outlined">
                <Autocomplete
                  options={listTribunales || []}
                  getOptionLabel={(option) => option?.nombre || ''}
                  isOptionEqualToValue={(option, value) => option?.id === value?.id}
                  value={listTribunales.find((tribunal) => tribunal.id === tribunalSelect) || null}
                  onChange={handleTribunalChange}
                  name="tribunal-autocomplete"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Tribunal"
                      error={!!errorMessages.tribunal}
                      required
                    />
                  )}
                />
                <FormHelperText>{errorMessages.tribunal || ''}</FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth variant="outlined">
                <Autocomplete
                  options={sentidoAmparo || []}
                  getOptionLabel={(option) => option?.etiqueta || ''}
                  isOptionEqualToValue={(option, value) => option?.clave === value?.clave}
                  value={sentidoAmparo.find((e) => e.clave === formAmparoData?.sentidoAmparo) || null}
                  onChange={handleSentidoAmparoChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Sentido de amparo"
                      error={!!errorMessages.sentidoAmparo}
                      required
                    />
                  )}
                />
                <FormHelperText>{errorMessages.sentidoAmparo || ''}</FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl
                fullWidth
                variant="outlined"
                error={!!errorMessages.impugnacion}
              >
                <FormLabel id="radio-impugnacion-label">Impugnación</FormLabel>
                <RadioGroup
                  labelId="radio-impugnacion-label"
                  name="impugnacion"
                  value={formAmparoData.impugnacion}
                  label=""
                  error={!!errorMessages.impugnacion}
                  onChange={handleChange}
                >
                  <FormControlLabel value="1" control={<Radio />} label="Sí" />
                  <FormControlLabel value="0" control={<Radio />} label="No" />
                </RadioGroup>
                {errorMessages.impugnacion && (
                  <FormHelperText>{errorMessages.impugnacion}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth variant="outlined">
                <Autocomplete
                  options={sentidoImpugnacion || []}
                  getOptionLabel={(option) => option?.etiqueta || ''}
                  isOptionEqualToValue={(option, value) => option?.clave === value?.clave}
                  value={sentidoImpugnacion.find((e) => e.clave === formAmparoData?.sentidoImpugnacion) || null}
                  onChange={handleSentidoImpugnacionChange}
                  disabled={formAmparoData.impugnacion === '0'}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Sentido de la impugnación"
                      error={!!errorMessages.sentidoImpugnacion}
                      required={formAmparoData.impugnacion === '1'}
                    />
                  )}
                />
                <FormHelperText>{errorMessages.sentidoImpugnacion || ''}</FormHelperText>
              </FormControl>
            </Grid>
          </Grid>
        </Box>
      </form>
    </div>
  );
}
