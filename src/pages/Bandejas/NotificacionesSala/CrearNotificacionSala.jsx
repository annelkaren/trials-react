import { useEffect, useState } from "react";
import { Box, Button, CircularProgress, FormControl, Grid, IconButton, InputLabel, MenuItem, Paper, Select, Stack, TextField, Tooltip, Typography } from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DownloadIcon from "@mui/icons-material/Download";
import SyncIcon from "@mui/icons-material/Sync";
import { Editor } from "@tinymce/tinymce-react";
import { useNavigate, useParams } from "react-router-dom";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "../../../shared/Util";
import {
  createNotificacionSala,
  downloadAcuseNotificacionSala,
  downloadAcuseNotificacionNoEntregada,
  downloadNotificacionSalaArchivo,
  fetchNotificacionSalaDetalle,
  fetchSalasNotificaciones,
  verifyNotificacionSalaEstatus,
  verifyDiaInhabil,
} from "../../../shared/services/NotificacionesSalaService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const emptyDestinatario = {
  nombreDestinatario: "",
  correoElectronico: "",
  tipoParte: "",
};

const CrearNotificacionSala = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showSnackbar } = useSnackbar();
  const isDetail = Boolean(id);

  const [submitting, setSubmitting] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [verifyingDestinatarioId, setVerifyingDestinatarioId] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [formData, setFormData] = useState({
    toca: "",
    salaId: "",
    fechaTermino: "",
    contenidoCorreo: "",
    archivos: [],
    destinatarios: [{ ...emptyDestinatario }],
  });
  const [salas, setSalas] = useState([]);
  const [errors, setErrors] = useState({});

  const goBack = () => navigate("/api/bandeja/notificaciones/sala");

  const formatDate = (dateValue) => {
    if (!dateValue) return "No disponible";
    const date = new Date(dateValue);
    return Number.isNaN(date.getTime()) ? "No disponible" : date.toLocaleString();
  };

  useEffect(() => {
    const loadSalas = async () => {
      try {
        const data = await fetchSalasNotificaciones();
        setSalas(data);
      } catch (error) {
        showSnackbar("No se pudo cargar el catalogo de salas.", "error");
      }
    };

    loadSalas();
  }, []);

  useEffect(() => {
    const loadDetalle = async () => {
      if (!isDetail) return;
      setLoadingDetail(true);
      try {
        const data = await fetchNotificacionSalaDetalle(id);
        setDetalle(data);
        setFormData({
          toca: data?.numeroToca || data?.toca || "",
          salaId: data?.salaId || "",
          fechaTermino: toDateInputValue(data?.fechaTermino),
          contenidoCorreo: data?.contenidoCorreo || "",
          archivos: [],
          destinatarios:
            Array.isArray(data?.destinatarios) && data.destinatarios.length > 0
              ? data.destinatarios.map((d) => ({
                id: d.id,
                nombreDestinatario: d.nombreDestinatario || "",
                correoElectronico: d.correoElectronico || "",
                tipoParte: d.tipoParte || "",
                estadoEnvioCorreo: d.estadoEnvioCorreo || "",
                fechaEntrega: d.fechaEntrega ? formatDate(d.fechaEntrega) : null,
                fechaLectura: d.fechaLectura ? formatDate(d.fechaLectura) : null,
                fechaVisualizacion: d.fechaVisualizacion ? formatDate(d.fechaVisualizacion) : null,
              }))
              : [{ ...emptyDestinatario }],
        });
      } catch (error) {
        showSnackbar("No se pudo cargar el detalle de la notificacion.", "error");
        goBack();
      } finally {
        setLoadingDetail(false);
      }
    };

    loadDetalle();
  }, [id, isDetail]);

  const rawLoadDetalle = async () => {
    try {
      const data = await fetchNotificacionSalaDetalle(id);
      setDetalle(data);
      setFormData((prev) => ({
        ...prev,
        destinatarios:
          Array.isArray(data?.destinatarios) && data.destinatarios.length > 0
            ? data.destinatarios.map((d) => ({
              id: d.id,
              nombreDestinatario: d.nombreDestinatario || "",
              correoElectronico: d.correoElectronico || "",
              tipoParte: d.tipoParte || "",
              estadoEnvioCorreo: d.estadoEnvioCorreo || "",
              fechaEntrega: d.fechaEntrega ? formatDate(d.fechaEntrega) : null,
              fechaLectura: d.fechaLectura ? formatDate(d.fechaLectura) : null,
              fechaVisualizacion: d.fechaVisualizacion ? formatDate(d.fechaVisualizacion) : null,
            }))
            : [{ ...emptyDestinatario }],
      }));
    } catch (error) {
      showSnackbar("No se pudo actualizar el detalle tras la verificacion.", "error");
    }
  };

  const handleChange = (field) => async (event) => {
    if (isDetail) return;
    const value = event.target.value;

    if (field === "fechaTermino" && value) {
      if (value < getTodayDateInputValue()) {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
        return;
      }
      try {
        const esInhabil = await verifyDiaInhabil(value);
        if (esInhabil) {
          showSnackbar("El día seleccionado es un día inhábil, debe de seleccionar otro.", "info");
          setFormData((prev) => ({ ...prev, [field]: "" }));
          return;
        }
      } catch (error) {
        showSnackbar("Error al verificar si la fecha es día inhábil.", "error");
      }
    }

    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleDestinatarioChange = (index, field) => (event) => {
    if (isDetail) return;
    const value = event.target.value;
    setFormData((prev) => {
      const next = [...prev.destinatarios];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, destinatarios: next };
    });
    setErrors((prev) => ({ ...prev, [`destinatario_${index}_${field}`]: undefined }));
  };

  const addDestinatario = () => {
    if (isDetail) return;
    setFormData((prev) => ({ ...prev, destinatarios: [...prev.destinatarios, { ...emptyDestinatario }] }));
  };

  const removeDestinatario = (index) => {
    if (isDetail) return;
    setFormData((prev) => {
      if (prev.destinatarios.length === 1) return prev;
      return {
        ...prev,
        destinatarios: prev.destinatarios.filter((_, i) => i !== index),
      };
    });
  };

  const handleFileChange = (event) => {
    if (isDetail) return;
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    const validFiles = [];
    selectedFiles.forEach((file) => {
      if (file.type !== "application/pdf") {
        showSnackbar(`El archivo ${file.name} no es PDF.`, "error");
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        showSnackbar(`El archivo ${file.name} no debe exceder 50 MB.`, "error");
        return;
      }

      validFiles.push(file);
    });

    if (validFiles.length > 0) {
      setFormData((prev) => ({ ...prev, archivos: [...prev.archivos, ...validFiles] }));
      setErrors((prev) => ({ ...prev, archivos: undefined }));
    }

    event.target.value = null;
  };

  const moveArchivo = (index, direction) => {
    if (isDetail) return;
    setFormData((prev) => {
      const next = [...prev.archivos];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return { ...prev, archivos: next };
    });
  };

  const removeArchivo = (index) => {
    if (isDetail) return;
    setFormData((prev) => {
      const next = prev.archivos.filter((_, i) => i !== index);
      return { ...prev, archivos: next };
    });
  };

  const handleOpenArchivoPreview = (file) => (event) => {
    event.preventDefault();
    if (!file) return;
    const fileUrl = window.URL.createObjectURL(file);
    window.open(fileUrl, "_blank", "noopener,noreferrer");
    window.setTimeout(() => window.URL.revokeObjectURL(fileUrl), 30000);
  };

  const handleOpenArchivoDetalle = async (event) => {
    event.preventDefault();
    const notificacionId = detalle?.idNotificacionSala || id;
    if (!notificacionId) return;

    try {
      const file = await downloadNotificacionSalaArchivo(notificacionId);
      const fileBlob = new Blob([file], { type: "application/pdf" });
      const fileUrl = window.URL.createObjectURL(fileBlob);
      window.open(fileUrl, "_blank", "noopener,noreferrer");

      window.setTimeout(() => window.URL.revokeObjectURL(fileUrl), 30000);
    } catch (error) {
      showSnackbar("No se pudo abrir el archivo.", "error");
    }
  };

  const validate = () => {
    const nextErrors = {};
    const tocaValue = formData.toca.trim();
    const fechaTermino = formData.fechaTermino;

    if (!fechaTermino) {
      nextErrors.fechaTermino = "Fecha de termino obligatoria.";
    }

    if (!tocaValue) {
      nextErrors.toca = "Número de toca obligatorio.";
    }
    if (!formData.salaId) nextErrors.salaId = "Sala obligatoria.";
    if (formData.fechaTermino && formData.fechaTermino < getTodayDateInputValue()) {
      nextErrors.fechaTermino = "La fecha de termino no puede ser menor al dia de hoy.";
    }
    if (isEditorContentEmpty(formData.contenidoCorreo)) nextErrors.contenidoCorreo = "Contenido del correo obligatorio.";
    if (!Array.isArray(formData.archivos) || formData.archivos.length === 0) {
      nextErrors.archivos = "Debe adjuntar al menos un archivo.";
    }

    if (!Array.isArray(formData.destinatarios) || formData.destinatarios.length === 0) {
      nextErrors.destinatarios = "Debe registrar al menos un destinatario.";
    } else {
      formData.destinatarios.forEach((destinatario, index) => {
        if (!destinatario.nombreDestinatario.trim()) {
          nextErrors[`destinatario_${index}_nombreDestinatario`] = "Nombre obligatorio.";
        }
        if (!destinatario.correoElectronico.trim()) {
          nextErrors[`destinatario_${index}_correoElectronico`] = "Correo obligatorio.";
        } else if (!EMAIL_REGEX.test(destinatario.correoElectronico.trim())) {
          nextErrors[`destinatario_${index}_correoElectronico`] = "Correo invalido.";
        }
        if (!destinatario.tipoParte.trim()) {
          nextErrors[`destinatario_${index}_tipoParte`] = "Tipo de parte obligatorio.";
        }
      });
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isDetail || submitting) return;

    setSubmitting(true);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showSnackbar("Revisa los campos obligatorios.", "error");
      setSubmitting(false);
      return;
    }

    if (formData.fechaTermino) {
      try {
        const esInhabil = await verifyDiaInhabil(formData.fechaTermino);
        if (esInhabil) {
          showSnackbar("La fecha de termino seleccionada es un día inhábil. Por favor seleccione otra.", "error");
          setErrors((prev) => ({ ...prev, fechaTermino: "Día inhábil" }));
          setSubmitting(false);
          return;
        }
      } catch (error) {
        showSnackbar("No se pudo verificar si la fecha es día inhábil.", "error");
        setSubmitting(false);
        return;
      }
    }

    const payloadJson = {
      toca: formData.toca.trim(),
      salaId: Number(formData.salaId),
      fechaTermino: formData.fechaTermino || null,
      contenidoCorreo: formData.contenidoCorreo,
      destinatarios: formData.destinatarios.map((destinatario) => ({
        nombreDestinatario: destinatario.nombreDestinatario.trim(),
        correoElectronico: destinatario.correoElectronico.trim(),
        tipoParte: destinatario.tipoParte.trim(),
      })),
    };

    const payload = new FormData();
    payload.append(
      "notificacionSalaJson",
      new Blob([JSON.stringify(payloadJson)], { type: "application/json" })
    );
    formData.archivos.forEach((archivo) => {
      payload.append("archivos", archivo);
    });

    try {
      await createNotificacionSala(payload);
      showSnackbar("Notificacion creada correctamente.", "success");
      goBack();
    } catch (error) {
      showSnackbar("No se pudo crear la notificacion.", "error");
      setSubmitting(false);
    }
  };

  const handleDownloadAcuseVisualizacion = async (participante) => {
    const destinatarioId = participante?.id;
    if (!destinatarioId) {
      showSnackbar("No se encontro el id del destinatario para descargar el acuse.", "error");
      return;
    }

    try {
      const acuse = await downloadAcuseNotificacionSala(destinatarioId);
      downloadPdf(acuse, `${destinatarioId}_acuse_notificacion.pdf`);
    } catch (error) {
      showSnackbar("No se pudo descargar el acuse.", "error");
    }
  };



  const handleDownloadAcuseNoEntregada = async (participante) => {
    const destinatarioId = participante?.id;
    if (!destinatarioId) {
      showSnackbar("No se encontro el id del destinatario para descargar el acuse.", "error");
      return;
    }

    try {
      const acuse = await downloadAcuseNotificacionNoEntregada(destinatarioId);
      downloadPdf(acuse, `${destinatarioId}_acuse_no_entregada.pdf`);
    } catch (error) {
      showSnackbar("No se pudo descargar el acuse.", "error");
    }
  };

  const handleVerifyStatus = async (participante) => {
    const destinatarioId = participante?.id;
    if (!destinatarioId) return;

    setVerifyingDestinatarioId(destinatarioId);
    try {
      await verifyNotificacionSalaEstatus(destinatarioId);
      showSnackbar("Estatus verificado correctamente.", "success");
      await rawLoadDetalle();
    } catch (error) {
      showSnackbar(error?.response?.data?.message || "No se pudo verificar el estatus.", "error");
    } finally {
      setVerifyingDestinatarioId(null);
    }
  };

  if (loadingDetail) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 280 }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Button variant="text" startIcon={<ArrowBackIcon />} onClick={goBack}>
            Regresar
          </Button>
          <Typography variant="h6">
            {isDetail ? "Detalle de notificación de sala" : "Crear notificación de sala"}
          </Typography>
        </Stack>

        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Datos de la notificación
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="Número de toca"
                value={formData.toca}
                onChange={handleChange("toca")}
                error={Boolean(errors.toca)}
                helperText={errors.toca}
                InputProps={{ readOnly: isDetail }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              {isDetail ? (
                <TextField
                  fullWidth
                  label="Sala"
                  value={detalle?.nombreSala || ""}
                  InputProps={{ readOnly: true }}
                />
              ) : (
                <FormControl fullWidth required error={Boolean(errors.salaId)}>
                  <InputLabel id="sala-id-label">Sala</InputLabel>
                  <Select
                    labelId="sala-id-label"
                    label="Sala"
                    value={formData.salaId}
                    onChange={handleChange("salaId")}
                  >
                    {salas.map((sala) => (
                      <MenuItem key={sala.id} value={sala.id}>
                        {sala.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.salaId && (
                    <Typography variant="caption" color="error">
                      {errors.salaId}
                    </Typography>
                  )}
                </FormControl>
              )}
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Fecha de termino"
                value={formData.fechaTermino}
                onChange={handleChange("fechaTermino")}
                error={Boolean(errors.fechaTermino)}
                helperText={errors.fechaTermino}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: isDetail }}
                inputProps={{ min: getTodayDateInputValue() }}
              />
            </Grid>
            <Grid item xs={12} md={8}>
              {isDetail ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  {!!detalle?.idNotificacionSala ? (
                    <a
                      href="#"
                      onClick={handleOpenArchivoDetalle}
                      style={{ color: "primary.main", textDecoration: "underline" }}
                    >
                      {detalle?.nombreArchivo || "Ver archivo adjunto"}
                    </a>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Sin archivo adjunto
                    </Typography>
                  )}
                </Stack>
              ) : (
                <>
                  <Button variant="outlined" component="label" fullWidth sx={{ height: "56px" }}>
                    {formData.archivos.length > 0 ? "Agregar archivos" : "Adjuntar archivos"}
                    <input type="file" hidden multiple accept="application/pdf" onChange={handleFileChange} />
                  </Button>
                  <Typography variant="body2" color={errors.archivos ? "error" : "text.secondary"} sx={{ mt: 1 }}>
                    {errors.archivos || "Adjunta uno o mas PDFs (maximo 50 MB por archivo)."}
                  </Typography>
                  <Stack spacing={1} sx={{ mt: 1 }}>
                    {formData.archivos.map((archivo, index) => (
                      <Stack
                        key={`${archivo.name}-${archivo.size}-${index}`}
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        alignItems={{ xs: "flex-start", sm: "center" }}
                      >
                        <a
                          href="#"
                          onClick={handleOpenArchivoPreview(archivo)}
                          style={{ color: "#1976d2", textDecoration: "underline" }}
                        >
                          {`${index + 1}. ${archivo.name}`}
                        </a>
                        <Stack direction="row" spacing={1}>
                          <Tooltip title="Subir">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => moveArchivo(index, -1)}
                                disabled={index === 0}
                                aria-label="subir archivo"
                              >
                                <ArrowUpwardIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title="Bajar">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => moveArchivo(index, 1)}
                                disabled={index === formData.archivos.length - 1}
                                aria-label="bajar archivo"
                              >
                                <ArrowDownwardIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => removeArchivo(index)}
                              aria-label="eliminar archivo"
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </Stack>
                    ))}
                  </Stack>
                </>
              )}
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="subtitle1">Destinatarios</Typography>
            {!isDetail && (
              <Button variant="outlined" startIcon={<AddCircleOutlineIcon />} onClick={addDestinatario}>
                Agregar destinatario
              </Button>
            )}
          </Stack>

          {!!errors.destinatarios && (
            <Typography color="error" sx={{ mb: 1 }}>
              {errors.destinatarios}
            </Typography>
          )}

          <Stack spacing={2}>
            {formData.destinatarios.map((destinatario, index) => (
              <Paper key={`destinatario-${index}`} variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="body1">Destinatario {index + 1}</Typography>
                  {!isDetail && (
                    <IconButton
                      onClick={() => removeDestinatario(index)}
                      disabled={formData.destinatarios.length === 1}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  )}
                </Stack>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      required
                      label="Nombre destinatario"
                      value={destinatario.nombreDestinatario}
                      onChange={handleDestinatarioChange(index, "nombreDestinatario")}
                      error={Boolean(errors[`destinatario_${index}_nombreDestinatario`])}
                      helperText={errors[`destinatario_${index}_nombreDestinatario`]}
                      InputProps={{ readOnly: isDetail }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      required
                      label="Correo electronico"
                      value={destinatario.correoElectronico}
                      onChange={handleDestinatarioChange(index, "correoElectronico")}
                      error={Boolean(errors[`destinatario_${index}_correoElectronico`])}
                      helperText={errors[`destinatario_${index}_correoElectronico`]}
                      InputProps={{ readOnly: isDetail }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      required
                      label="Tipo de parte"
                      value={destinatario.tipoParte}
                      onChange={handleDestinatarioChange(index, "tipoParte")}
                      error={Boolean(errors[`destinatario_${index}_tipoParte`])}
                      helperText={errors[`destinatario_${index}_tipoParte`]}
                      InputProps={{ readOnly: isDetail }}
                    />
                  </Grid>

                  {isDetail && destinatario.fechaEntrega && (
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Fecha entrega"
                        value={destinatario.fechaEntrega}
                        InputProps={{ readOnly: true }}
                      />
                    </Grid>
                  )}

                  {isDetail && destinatario.fechaLectura && (
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Fecha lectura"
                        value={destinatario.fechaLectura}
                        InputProps={{ readOnly: true }}
                      />
                    </Grid>
                  )}

                  {isDetail && destinatario.fechaVisualizacion && (
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Fecha visualizacion enlace"
                        value={destinatario.fechaVisualizacion}
                        InputProps={{ readOnly: true }}
                      />
                    </Grid>
                  )}

                  {isDetail && (
                    <Grid item xs={12} md={4}>
                      <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={() => handleDownloadAcuseVisualizacion(destinatario)}
                      >
                        Descargar acuse
                      </Button>
                    </Grid>
                  )}

                  {isDetail && destinatario.estadoEnvioCorreo === "NO_ENTREGADO" && !destinatario.fechaLectura && (
                    <Grid item xs={12} md={4}>
                      <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={() => handleDownloadAcuseNoEntregada(destinatario)}
                      >
                        Descargar acuse no entregada
                      </Button>
                    </Grid>
                  )}

                  {isDetail && (
                    <Grid item xs={12} md={4}>
                      <Button
                        variant="outlined"
                        startIcon={verifyingDestinatarioId === destinatario.id ? <CircularProgress size={20} /> : <SyncIcon />}
                        onClick={() => handleVerifyStatus(destinatario)}
                        disabled={verifyingDestinatarioId === destinatario.id}
                      >
                        {verifyingDestinatarioId === destinatario.id ? "Verificando..." : "Verificar estatus"}
                      </Button>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            ))}
          </Stack>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Contenido del correo
          </Typography>
          <Editor
            apiKey="zb00d05qfmbbu6nyr7rvemq1siihfac4ehlonnhfjajbe589"
            value={formData.contenidoCorreo}
            disabled={isDetail}
            onEditorChange={(newValue) => {
              if (isDetail) return;
              setFormData((prev) => ({ ...prev, contenidoCorreo: newValue }));
              setErrors((prev) => ({ ...prev, contenidoCorreo: undefined }));
            }}
            init={{
              height: 360,
              width: "100%",
              menubar: "edit insert view format table",
              language: "es",
              plugins: [
                "advlist", "autolink", "lists", "link", "image", "charmap",
                "preview", "print",
                "anchor", "searchreplace", "visualblocks", "code", "fullscreen",
                "insertdatetime", "media", "table", "help", "wordcount",
              ],
              toolbar:
                "undo redo | print preview | blocks | bold italic forecolor | " +
                "alignleft aligncenter alignright alignjustify | " +
                "bullist numlist outdent indent | removeformat",
              statusbar: false,
              content_style: "body { font-family:Helvetica,Arial,sans-serif; font-size:14px }",
            }}
          />
          <Typography variant="body2" color={errors.contenidoCorreo ? "error" : "text.secondary"} sx={{ mt: 1 }}>
            {errors.contenidoCorreo || "Este contenido HTML se enviara como cuerpo del correo."}
          </Typography>
        </Paper>

        <Stack direction="row" justifyContent="flex-end" spacing={1}>
          <Button variant="outlined" onClick={goBack} disabled={submitting}>
            {isDetail ? "Cerrar" : "Cancelar"}
          </Button>
          {!isDetail && (
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? "Guardando..." : "Crear notificacion"}
            </Button>
          )}
        </Stack>
      </Stack>
    </Box>
  );
};

export default CrearNotificacionSala;

function isEditorContentEmpty(html) {
  if (!html) return true;
  const plainText = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .trim();
  return plainText.length === 0;
}

function toDateInputValue(dateValue) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function getTodayDateInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
