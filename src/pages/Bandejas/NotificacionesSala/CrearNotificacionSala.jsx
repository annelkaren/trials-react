import { useMemo, useState } from "react";
import { Box, Button, Grid, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Editor } from "@tinymce/tinymce-react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { createNotificacionSala } from "../../../shared/services/NotificacionesSalaService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const emptyDestinatario = {
  nombreDestinatario: "",
  correoElectronico: "",
  tipoParte: "",
};

const CrearNotificacionSala = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    toca: "",
    nombreSala: "",
    tipoSala: "",
    fechaTermino: "",
    contenidoCorreo: "",
    archivo: null,
    destinatarios: [{ ...emptyDestinatario }],
  });
  const [errors, setErrors] = useState({});

  const previewUrl = useMemo(() => {
    if (!formData.archivo) return null;
    return URL.createObjectURL(formData.archivo);
  }, [formData.archivo]);

  const goBack = () => navigate("/api/bandeja/notificaciones/sala");

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleDestinatarioChange = (index, field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => {
      const next = [...prev.destinatarios];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, destinatarios: next };
    });
    setErrors((prev) => ({ ...prev, [`destinatario_${index}_${field}`]: undefined }));
  };

  const addDestinatario = () => {
    setFormData((prev) => ({ ...prev, destinatarios: [...prev.destinatarios, { ...emptyDestinatario }] }));
  };

  const removeDestinatario = (index) => {
    setFormData((prev) => {
      if (prev.destinatarios.length === 1) return prev;
      return {
        ...prev,
        destinatarios: prev.destinatarios.filter((_, i) => i !== index),
      };
    });
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > MAX_FILE_SIZE) {
      setErrors((prev) => ({ ...prev, archivo: "El archivo no debe exceder 50 MB." }));
      showSnackbar("El archivo no debe exceder 50 MB.", "error");
      return;
    }
    setFormData((prev) => ({ ...prev, archivo: file }));
    setErrors((prev) => ({ ...prev, archivo: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.toca.trim()) nextErrors.toca = "Numero de expediente obligatorio.";
    if (!formData.nombreSala.trim()) nextErrors.nombreSala = "Nombre de sala obligatorio.";
    if (!formData.tipoSala.trim()) nextErrors.tipoSala = "Tipo de sala obligatorio.";
    if (isEditorContentEmpty(formData.contenidoCorreo)) nextErrors.contenidoCorreo = "Contenido del correo obligatorio.";
    if (!formData.archivo) nextErrors.archivo = "Archivo obligatorio.";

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
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showSnackbar("Revisa los campos obligatorios.", "error");
      return;
    }

    const payloadJson = {
      numeroExpediente: formData.toca.trim(),
      nombreSala: formData.nombreSala.trim(),
      tipoSala: formData.tipoSala.trim(),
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
    payload.append("archivo", formData.archivo);

    setSubmitting(true);
    try {
      await createNotificacionSala(payload);
      showSnackbar("Notificacion creada correctamente.", "success");
      goBack();
    } catch (error) {
      showSnackbar("No se pudo crear la notificacion.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Button variant="text" startIcon={<ArrowBackIcon />} onClick={goBack}>
            Regresar
          </Button>
          <Typography variant="h6">Crear notificacion de sala</Typography>
        </Stack>

        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Datos de la notificacion
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="Numero de toca"
                value={formData.toca}
                onChange={handleChange("toca")}
                error={Boolean(errors.toca)}
                helperText={errors.toca}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="Nombre de sala"
                value={formData.nombreSala}
                onChange={handleChange("nombreSala")}
                error={Boolean(errors.nombreSala)}
                helperText={errors.nombreSala}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="Tipo de sala"
                value={formData.tipoSala}
                onChange={handleChange("tipoSala")}
                error={Boolean(errors.tipoSala)}
                helperText={errors.tipoSala}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Fecha de termino"
                value={formData.fechaTermino}
                onChange={handleChange("fechaTermino")}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={8}>
              <Button variant="outlined" component="label" fullWidth sx={{ height: "56px" }}>
                {formData.archivo ? "Cambiar archivo" : "Adjuntar archivo"}
                <input type="file" hidden onChange={handleFileChange} />
              </Button>
              <Typography variant="body2" color={errors.archivo ? "error" : "text.secondary"} sx={{ mt: 1 }}>
                {errors.archivo || formData.archivo?.name || "Adjunta un archivo (maximo 50 MB)."}
              </Typography>
            </Grid>
            {previewUrl && (
              <Grid item xs={12}>
                <Box sx={{ border: "1px solid #ddd", borderRadius: 1, overflow: "hidden", height: 280 }}>
                  <iframe title="Vista previa" src={previewUrl} width="100%" height="100%" />
                </Box>
              </Grid>
            )}
          </Grid>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Contenido del correo
          </Typography>
          <Editor
            apiKey="zb00d05qfmbbu6nyr7rvemq1siihfac4ehlonnhfjajbe589"
            value={formData.contenidoCorreo}
            onEditorChange={(newValue) => {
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
                "insertdatetime", "media", "table", "help", "wordcount"
              ],
              toolbar:
                "undo redo | print preview | blocks | bold italic forecolor | " +
                "alignleft aligncenter alignright alignjustify | " +
                "bullist numlist outdent indent | removeformat",
              statusbar: false,
              content_style: "body { font-family:Helvetica,Arial,sans-serif; font-size:14px }"
            }}
          />
          <Typography variant="body2" color={errors.contenidoCorreo ? "error" : "text.secondary"} sx={{ mt: 1 }}>
            {errors.contenidoCorreo || "Este contenido HTML se enviara como cuerpo del correo."}
          </Typography>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="subtitle1">Destinatarios</Typography>
            <Button variant="outlined" startIcon={<AddCircleOutlineIcon />} onClick={addDestinatario}>
              Agregar destinatario
            </Button>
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
                  <IconButton
                    onClick={() => removeDestinatario(index)}
                    disabled={formData.destinatarios.length === 1}
                  >
                    <DeleteOutlineIcon />
                  </IconButton>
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
                    />
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </Stack>
        </Paper>

        <Stack direction="row" justifyContent="flex-end" spacing={1}>
          <Button variant="outlined" onClick={goBack} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? "Guardando..." : "Crear notificacion"}
          </Button>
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
