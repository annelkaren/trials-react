import React, { useState, useEffect } from "react";
import { Box, Grid2, TextField, Typography, Autocomplete } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";

import ConfirmationModal from "@/components/Modal/ConfirmationModal";
import Acciones from "@/components/Acciones/Acciones";
import DigitalizarDemanda from "@/pages/Registro/RegistrosAntiguos/DigitalizarDemanda";
import { fetchInstitucionesAutoComplete } from "@/shared/services/institucionService";
import { fetchJuzgadosAutocomplete } from "@/shared/services/JuzgadosService";
import { createExhortoSalida } from "@/shared/services/DocumentoService";
import { validateFields } from "@/components/Alert/ValidationRequired/validationRequired";


function FormularioExhortoSalida() {
  const location = useLocation();
  const { item } = location.state || {}; //item es la info de bandejaAsignado y General es la info de tabGeneral
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [destino, setDestino] = useState({});
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    exhorto: "",
    numeroExpediente: "",
    year: "",
    juzgado: "",
    destino: "",
    tipoDestino: "",
    fechaEntrega: "",
    fechaDevolucion: "",
    tramite: "",
    observaciones: "",
    archivo: null,
  });

  const [errors, setErrors] = useState({
    destino: false,
    fechaEntrega: false,
    tramite: false,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  const [fechaHoraActual, setFechaHoraActual] = useState({
    fecha: "",
    hora: "",
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setFechaHoraActual({
        fecha: now.toLocaleDateString(),
        hora: now.toLocaleTimeString(),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    mapInfoExpediente();
    loadDestino();
  }, []);

  const loadDestino = async () => {

    try {
      const [juzgados, instituciones] = await Promise.all([
        fetchJuzgadosAutocomplete(),
        fetchInstitucionesAutoComplete(0, 20),
      ]);

      const juzgadosConTipo = juzgados.map((juzgado) => ({
        ...juzgado,
        tipo: "juzgado",
      }));

      const institucionesConTipo = instituciones.content.map((institucion) => ({
        ...institucion,
        tipo: "institucion",
      }));

      const destino = [...juzgadosConTipo, ...institucionesConTipo];
      setDestino(destino);
      setLoading(false);
    } catch (error) {
      console.error("Error cargando Juzgados e Instituciones:", error);
    }
  };

  const mapInfoExpediente = async () => {
    const [expediente, year] = item.expediente.split("/");
    setFormData((prev) => ({
      ...prev,
      numeroExpediente: expediente,
      year: year,
      juzgado: item.juzgadoNombre,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: value ? false : true,
      }));
    }
  };

  const handleSaveButton = async (e) => {
    e.preventDefault();
    let rulesExpediente = {
      destino: { required: true },
      fechaEntrega: { required: true },
      tramite: { required: true }
    }

    const errores = validateFields(formData, rulesExpediente, showSnackbar);
    setErrors(errores);

    if (Object.keys(errores).length === 0) {
      setModalOpen(true);
    }
  };

  //Guardar exhorto de salida
  const handleConfirm = async () => {
    try {

      const nuevoDocumento = {
        carpetaId: item.carpetaId,
        destino: formData.destino,
        tramite: formData.tramite,
        observaciones: formData.observaciones,
        fechaEntrega: formData.fechaEntrega,
        fechaDevolucion: formData.fechaDevolucion,
      };

      const response = await createExhortoSalida(nuevoDocumento, formData.archivo);

      showSnackbar("Exhorto de salida generado con éxito", "success");

      navigate("/api/bandeja/expediente/", {
        state: { carpetaId: item?.carpetaId, tabnav: 1, from: location.pathname }
      });
    } catch (error) {
      if (error.response && error.response.data[0]) {
        showSnackbar(error.response.data[0].message, "error");
      } else {
        showSnackbar("¡Algo salió mal!", "error");
      }
    } finally {
      setModalOpen(false);
    }
  };

  //VERIFICAR SI AUN SE USA SWEETALERT:
  const handleSubmit = async () => {

  };

  const handleClose = async () => {
    //Campos a revisar si tienen algun campo lleno muestra modal
    const fieldsToCheck = [
      formData.exhorto,
      formData.destino,
      formData.fechaEntrega,
      formData.fechaDevolucion,
      formData.tramite,
      formData.observaciones,
      formData.archivo,
    ];
    //Revisa si tiene algun campo algo diferente de null
    const hasAnyField = fieldsToCheck.some((field) => field !== "" && field !== null);
    if (hasAnyField) {
      setConfirmClose(true);
    } else {
      navigate("/api/bandeja/expediente/", {
        state: { carpetaId: item?.carpetaId, tabnav: 1, from: location.pathname }
      });
    }
  };

  const handleFileSelect = (selectedFile) => {
    setFormData((prev) => ({
      ...prev,
      archivo: selectedFile,
    }));
  };

  return (
    <form onSubmit={handleSubmit}>
      {loading ? <p>Cargando ... </p> : (
        <Grid2 container>
          <Acciones accion1={handleSaveButton} accion2={handleClose} />

          <Grid2>
            <Box sx={{ p: 3, mx: "auto" }}>
              <Grid2 container spacing={8}>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Numero de expediente"} >
                  <Typography sx={{ fontWeight: "bold", mb: 1 }}>
                    {"Número de expediente:"}
                  </Typography>
                  <Typography>{formData.numeroExpediente || ""}</Typography>
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Anio"}>
                  <Typography sx={{ fontWeight: "bold", mb: 1 }}>
                    {"Año:"}
                  </Typography>
                  <Typography>{formData.year || ""}</Typography>
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }} sx={{ mb: 2 }} key={"Juzgado"}>
                  <Typography sx={{ fontWeight: "bold", mb: 1 }}>
                    {"Juzgado:"}
                  </Typography>
                  <Typography>{formData.juzgado || ""}</Typography>
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6, md: 8 }}>
                  <Autocomplete
                    options={[...destino].filter(
                      (option, index, self) =>
                        index === self.findIndex(
                          (o) => o.id === option.id && o.tipo === option.tipo
                        )
                    )}
                    getOptionLabel={(option) => `${option.nombre} (${option.tipo})`}
                    value={
                      destino.find(
                        (dest) =>
                          dest.nombre === formData.destino &&
                          dest.tipo === formData.tipoDestino
                      ) || null
                    }
                    onChange={(event, newValue) => {
                      handleChange({
                        target: {
                          name: "destino",
                          value: newValue ? newValue.nombre : "",
                        },
                      });
                      handleChange({
                        target: {
                          name: "tipoDestino",
                          value: newValue ? newValue.tipo : "",
                        },
                      });
                    }}
                    filterOptions={(options, state) => {
                      const filtered = options.filter((option) =>
                        option.nombre.toLowerCase().includes(state.inputValue.toLowerCase())
                      );
                      return filtered;
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Seleccione un destino"
                        variant="outlined"
                        error={!!errors.destino}
                        helperText={errors.destino}
                      />
                    )}
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField
                    name="fechaEntrega"
                    label="Fecha de entrega"
                    type="date"
                    variant="outlined"
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    value={formData.fechaEntrega}
                    onChange={handleChange}
                    error={!!errors.fechaEntrega}
                    helperText={errors.fechaEntrega}
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 12, md: 8 }}>
                  <TextField
                    name="tramite"
                    label="Trámite"
                    variant="outlined"
                    fullWidth
                    value={formData.tramite || ""}
                    onChange={handleChange}
                    error={!!errors.tramite}
                    helperText={errors.tramite}
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField
                    name="fechaDevolucion"
                    label="Fecha de devolución"
                    type="date"
                    variant="outlined"
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    value={formData.fechaDevolucion}
                    onChange={handleChange}
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 12, md: 8 }}>
                  <TextField
                    name="observaciones"
                    label="Observaciones"
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={3}
                    value={formData.observaciones || ""}
                    onChange={handleChange}
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 12, md: 12 }}>
                  <Typography sx={{ fontWeight: "bold", mb: 1 }}>
                    {"Archivo:"}
                  </Typography>
                  <DigitalizarDemanda onFileSelect={handleFileSelect} />
                </Grid2>
              </Grid2>
            </Box>
          </Grid2>
        </Grid2>
      )}
      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Generar exhorto de salida?"
        message="Se generará un nuevo exhorto de salida en el sistema."
        confirmationButton="Sí, generar exhorto"
        closeButton="No, cancelar"
      />

      <ConfirmationModal
        open={confirmClose}
        onClose={() => setConfirmClose(false)}
        onConfirm={() => navigate("/api/bandeja/expediente/", {
          state: { carpetaId: item?.carpetaId, tabnav: 1, from: location.pathname }
        })}
        title="¿Salir sin generar exhorto de salida?"
        message="Se perderan los datos del exhorto de salida"
        confirmationButton="Sí, salir"
        closeButton="No, cancelar"
      />

    </form>
  );
}

export default FormularioExhortoSalida;
