import React, { useState, useEffect } from "react";
import { TextField, Grid, MenuItem, Select, InputLabel, FormControl, Typography } from "@mui/material";
import { fetchEtapasProcesales } from "@/shared/services/EtapaProcesalService";
import { getPonenciasDisponibles } from "@/shared/services/JuzgadosService";

const DetalleFamiliarOralidad = ({
  formData,
  setFormData,
  tiposJuicio,
  general,
  isConsulta
}) => {
  const [etapaProcesal, setEtapaProcesal] = useState([]);
  const [etapaFlag, setEtapaFlag] = useState(false);
  const [ponencias, setPonencias] = useState([]);

  useEffect(() => {
    if (formData.tipoJuicioId) {
      loadEtapasProcesales();
      loadPonencias();
    }
  }, [formData.tipoJuicioId]);

  const loadEtapasProcesales = async () => {
    try {
      const response = await fetchEtapasProcesales(formData.tipoJuicioId);
      setEtapaProcesal(response);
      setEtapaFlag(true);
    } catch (error) {
      console.error("Error al obtener las etapas procesales");
    }
  };

  useEffect(() => {
    if (!isValueInListTipoJuicio(tiposJuicio, formData.tipoJuicioHijoId)) {
      setFormData((prevData) => ({
        ...prevData,
        tipoJuicioHijoId: ""
      }));
    }
  }, [tiposJuicio]);

  const isValueInList = (list, value) => {
    return list.some((item) => JSON.stringify(item) === JSON.stringify(value));
  };

  const isValueInListTipoJuicio = (list, value) => {
    return list.some((item) => item.id === value);
  };

  const loadPonencias = async () => {
    if (formData.tipoCarpeta === "APELACION") {
      try {
        const response = await getPonenciasDisponibles(formData.materiaId);
        setPonencias(response);
      } catch (error) {
        console.error("Error al obtener las ponencias");
      }
    }
  };

  useEffect(() => {
    if (!isValueInList(etapaProcesal, formData.etapaProcesal) && etapaFlag) {
      setFormData((prevData) => ({
        ...prevData,
        etapaProcesal: ""
      }));
    }
    if (etapaProcesal && formData.etapaProcesal && formData.etapaProcesal.id) {
      const selectedEtapa = etapaProcesal.find(
        (etapa) => etapa.id === formData.etapaProcesal.id
      );
      if (selectedEtapa) {
        setFormData((prevData) => ({
          ...prevData,
          etapaProcesal: selectedEtapa,
        }));
      }
    }
  }, [etapaProcesal]);

  useEffect(() => {
    if (ponencias.length > 0 && formData.ponencia && typeof formData.ponencia === "number") {

      const selectedPonencia = ponencias.find(
        p => p.id === formData.ponencia
      );

      if (selectedPonencia) {
        setFormData(prev => ({
          ...prev,
          ponencia: selectedPonencia
        }));
      }
    }
  }, [ponencias]);

  useEffect(() => {
    if (formData.tipoCarpeta !== "APELACION" && formData.ponencia) {
      setFormData(prev => ({
        ...prev,
        ponencia: ""
      }));
    }
  }, [formData.tipoCarpeta]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const generateMenuItems = (items, key, labelKey = "name") => {
    return items.map((item) => (
      <MenuItem key={item[key]} value={item}>
        {item[labelKey]}
      </MenuItem>
    ));
  };

  return (
    <Grid container spacing={2} sx={{ marginTop: 1 }}>
      <Grid size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Juez"}>
        <Typography sx={{ fontWeight: "bold", mb: 1 }}>
          {"Juez"}:
        </Typography>
        <Typography>{general.juezAsignado || ""}</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Materia"}>
        <Typography sx={{ fontWeight: "bold", mb: 1 }}>
          {"Materia"}:
        </Typography>
        <Typography>{general.materia || ""}</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Fecha de presentación"}>
        <Typography sx={{ fontWeight: "bold", mb: 1 }}>
          {"Fecha de presentación"}:
        </Typography>
        <Typography>{general.fechaPresentacion || ""}</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Ubicación"}>
        <Typography sx={{ fontWeight: "bold", mb: 1 }}>
          {"Ubicación"}:
        </Typography>
        <Typography>{formData.ubicacion || ""}</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <FormControl
          fullWidth
          variant="outlined"
        >
          <InputLabel id="determinacion-label">Determinación</InputLabel>
          <Select
            labelId="determinacion-label"
            name="determinacion"
            value={formData.determinacion || "PRESENTACION"}
            onChange={handleChange}
            label="Determinación"
            disabled={isConsulta}
          >
            <MenuItem key={"PRESENTACION"} value={"PRESENTACION"}>{"Presentación"}</MenuItem>
            <MenuItem key={"ADMITIDA"} value={"ADMITIDA"}>{"Admitida"}</MenuItem>
            <MenuItem key={"ADMITIDA_CON_PREVENCION"} value={"ADMITIDA_CON_PREVENCION"}>{"Admitida con prevención"}</MenuItem>
            <MenuItem key={"DESECHADA"} value={"DESECHADA"}>{"Desechada"}</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"fechaAdmision"}>
        <Typography sx={{ fontWeight: "bold", mb: 1 }}>
          {"Fecha admisión"}:
        </Typography>
        <Typography>{formData.fechaAdmision || "-"}</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <FormControl fullWidth variant="outlined">
          <InputLabel id="tipoJuicioHijoId-label">Tipo de juicio</InputLabel>
          <Select
            labelId="tipoJuicioHijoId-label"
            name="tipoJuicioHijoId"
            value={formData.tipoJuicioHijoId || ""}
            onChange={(e) => {
              const selectedId = e.target.value;
              setFormData((prevData) => ({
                ...prevData,
                tipoJuicioHijoId: selectedId,
              }));
            }}
            label="Tipo de juicio"
            disabled={isConsulta}
          >
            <MenuItem value="">Seleccionar</MenuItem>
            {tiposJuicio.map((tipo) => (
              <MenuItem key={tipo.id} value={tipo.id}>
                {tipo.nombre}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      {formData.sentencia ?
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Typography sx={{ fontWeight: 'bold', mb: 1 }}>
            {"Sentencia"}:
          </Typography>
          <Typography>{general.sentencia}</Typography>
        </Grid>
        : <></>
      }
      {formData.fechaDesechado ?
        <Grid size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Fecha desechada"}>
          <Typography sx={{ fontWeight: "bold", mb: 1 }}>
            {"Fecha de desechada"}:
          </Typography>
          <Typography>{formData.fechaDesechado || ""}</Typography>
        </Grid>
        :
        <></>
      }
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <FormControl fullWidth variant="outlined">
          <InputLabel id="tipo-label">Etapa procesal</InputLabel>
          <Select
            labelId="etapa-label"
            name="etapaProcesal"
            value={formData.etapaProcesal || ""}
            onChange={handleChange}
            label="Etapa Procesal"
            disabled={isConsulta}
          >
            <MenuItem value="">Seleccionar</MenuItem>
            {generateMenuItems(etapaProcesal, "id", "etapaProcesal")}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="numeroHijos"
          label="Número de hijos"
          variant="outlined"
          fullWidth
          value={formData.numeroHijos || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="numeroHijosMenoresEdad"
          label="Número de hijos menores de edad"
          variant="outlined"
          fullWidth
          value={formData.numeroHijosMenoresEdad || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="actaMatrimonio"
          label="Número de acta de Matrimonio"
          variant="outlined"
          fullWidth
          value={formData.actaMatrimonio || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="lugarRegistroMatrimonio"
          label="Lugar de registro del Matrimonio"
          variant="outlined"
          fullWidth
          value={formData.lugarRegistroMatrimonio || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="entidad"
          label="Entidad de registro del matrimonio"
          variant="outlined"
          fullWidth
          value={formData.entidad || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="municipio"
          label="Municipio de registro del matrimonio"
          variant="outlined"
          fullWidth
          value={formData.municipio || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="localidad"
          label="Localidad de registro del matrimonio"
          variant="outlined"
          fullWidth
          value={formData.localidad}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="fechaRegistro"
          label="Fecha de Registro de registro del matrimonio"
          variant="outlined"
          InputLabelProps={{ shrink: true }}
          type="date"
          fullWidth
          value={formData.fechaRegistro || ""}
          onChange={handleChange}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="ultimoDomicilioFamiliar"
          label="Último domicilio familiar"
          variant="outlined"
          fullWidth
          value={formData.ultimoDomicilioFamiliar || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="domicilioAcreedor"
          label="Domicilio del Acreedor"
          variant="outlined"
          fullWidth
          value={formData.domicilioAcreedor}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="domicilioFamiliar"
          label="Domicilio Familiar"
          variant="outlined"
          fullWidth
          value={formData.domicilioFamiliar || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="domicilioDemandado"
          label="Domicilio del Demandado"
          variant="outlined"
          fullWidth
          value={formData.domicilioDemandado || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          name="domicilioMenorEdad"
          label="Domicilio del niño, niña o adolescente"
          variant="outlined"
          fullWidth
          value={formData.domicilioMenorEdad || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 8 }}>
        <TextField
          name="observaciones"
          label="Observaciones"
          variant="outlined"
          fullWidth
          value={formData.observaciones || ""}
          onChange={handleChange}
          disabled={isConsulta}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <TextField
          label="Fecha ejecutoria"
          name="fechaEjecutoria"
          fullWidth
          value={formData.fechaEjecutoria || ""}
          type="date"
          InputLabelProps={{ shrink: true }}
          onChange={handleChange}
        />
      </Grid>
      {formData.tipoCarpeta === "APELACION" && (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <FormControl
            fullWidth
            variant="outlined"
          >
            <InputLabel id="tipo-label">Ponencia</InputLabel>
            <Select
              labelId="ponencia-label"
              name="ponencia"
              value={formData.ponencia || ""}
              onChange={handleChange}
              label="Ponencia"
              disabled={isConsulta}
            >
              <MenuItem value="">Seleccionar</MenuItem>
              {generateMenuItems(ponencias, "id", "nombre")}
            </Select>
          </FormControl>
        </Grid>
      )}
    </Grid>
  );
};

export default DetalleFamiliarOralidad;
