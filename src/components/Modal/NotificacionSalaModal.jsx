import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useSnackbar } from "../../hooks/SnackbarProvider/SnackbarProvider";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialForm = {
  numeroExpediente: "",
  tipoSala: "",
  nombreDestinatario: "",
  correoElectronico: "",
  fechaTermino: "",
  archivo: null,
};

const formatDate = (dateValue) => {
  if (!dateValue) return "No disponible";
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? "No disponible" : date.toLocaleString();
};

const NotificacionSalaModal = ({
  open,
  mode = "create",
  data = null,
  onClose,
  onSubmit,
  onDownload,
  submitting = false,
}) => {
  const { showSnackbar } = useSnackbar();
  const isDetail = mode === "detail";

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open || isDetail) return;
    setFormData(initialForm);
    setErrors({});
  }, [open, isDetail]);

  const previewUrl = useMemo(() => {
    if (!formData.archivo) return null;
    return URL.createObjectURL(formData.archivo);
  }, [formData.archivo]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.numeroExpediente.trim()) {
      nextErrors.numeroExpediente = "Numero de expediente obligatorio.";
    }
    if (!formData.tipoSala.trim()) {
      nextErrors.tipoSala = "Tipo de sala obligatorio.";
    }
    if (!formData.nombreDestinatario.trim()) {
      nextErrors.nombreDestinatario = "Nombre del destinatario obligatorio.";
    }
    if (!formData.correoElectronico.trim()) {
      nextErrors.correoElectronico = "Correo electronico obligatorio.";
    } else if (!EMAIL_REGEX.test(formData.correoElectronico.trim())) {
      nextErrors.correoElectronico = "Formato de correo electronico invalido.";
    }
    if (!formData.archivo) {
      nextErrors.archivo = "El archivo es obligatorio.";
    } else if (formData.archivo.size > MAX_FILE_SIZE) {
      nextErrors.archivo = "El archivo no debe exceder 50 MB.";
    }

    return nextErrors;
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > MAX_FILE_SIZE) {
      setFormData((prev) => ({ ...prev, archivo: null }));
      setErrors((prev) => ({ ...prev, archivo: "El archivo no debe exceder 50 MB." }));
      showSnackbar("El archivo no debe exceder 50 MB.", "error");
      return;
    }

    setFormData((prev) => ({ ...prev, archivo: file }));
    setErrors((prev) => ({ ...prev, archivo: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showSnackbar("Revisa los campos obligatorios y el formato del correo.", "error");
      return;
    }

    const payload = new FormData();
    payload.append("numeroExpediente", formData.numeroExpediente.trim());
    payload.append("tipoSala", formData.tipoSala.trim());
    payload.append("nombreDestinatario", formData.nombreDestinatario.trim());
    payload.append("correoElectronico", formData.correoElectronico.trim());
    if (formData.fechaTermino) payload.append("fechaTermino", formData.fechaTermino);
    payload.append("archivo", formData.archivo);

    await onSubmit(payload);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {isDetail ? "Detalle de notificacion" : "Crear notificacion de sala"}
      </DialogTitle>
      <DialogContent>
        {isDetail ? (
          <Stack spacing={1} sx={{ mt: 1 }}>
            <Typography>
              <strong>Numero de expediente:</strong> {data?.numeroExpediente || "-"}
            </Typography>
            <Typography>
              <strong>Tipo de sala:</strong> {data?.tipoSala || "-"}
            </Typography>
            <Typography>
              <strong>Destinatario:</strong> {data?.nombreDestinatario || "-"}
            </Typography>
            <Typography>
              <strong>Correo:</strong> {data?.correoElectronico || "-"}
            </Typography>
            <Typography>
              <strong>Archivo adjunto:</strong> {" "}
              {data?.nombreArchivo || "Sin adjunto"}
            </Typography>
            {!!data?.idNotificacionSala && (
              <Box sx={{ mt: 1 }}>
                <Button variant="outlined" onClick={() => onDownload?.(data)}>
                  Descargar archivo
                </Button>
              </Box>
            )}
            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle1">Seguimiento</Typography>
            <Typography>
              <strong>Fecha de envio:</strong> {formatDate(data?.fechaEnvio)}
            </Typography>
            <Typography>
              <strong>Fecha de lectura:</strong> {formatDate(data?.fechaLectura)}
            </Typography>
            <Typography>
              <strong>Fecha de entrega:</strong> {formatDate(data?.fechaEntrega)}
            </Typography>
            <Typography>
              <strong>Fecha de termino:</strong> {formatDate(data?.fechaTermino)}
            </Typography>
          </Stack>
        ) : (
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Numero de expediente"
                  value={formData.numeroExpediente}
                  onChange={handleInputChange("numeroExpediente")}
                  error={Boolean(errors.numeroExpediente)}
                  helperText={errors.numeroExpediente}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Tipo de sala"
                  value={formData.tipoSala}
                  onChange={handleInputChange("tipoSala")}
                  error={Boolean(errors.tipoSala)}
                  helperText={errors.tipoSala}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Nombre del destinatario"
                  value={formData.nombreDestinatario}
                  onChange={handleInputChange("nombreDestinatario")}
                  error={Boolean(errors.nombreDestinatario)}
                  helperText={errors.nombreDestinatario}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Correo electronico"
                  value={formData.correoElectronico}
                  onChange={handleInputChange("correoElectronico")}
                  error={Boolean(errors.correoElectronico)}
                  helperText={errors.correoElectronico}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Fecha de termino"
                  value={formData.fechaTermino}
                  onChange={handleInputChange("fechaTermino")}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Button variant="outlined" component="label" fullWidth sx={{ height: "56px" }}>
                  {formData.archivo ? "Cambiar archivo" : "Adjuntar archivo"}
                  <input type="file" hidden onChange={handleFileChange} />
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color={errors.archivo ? "error" : "text.secondary"}>
                  {errors.archivo || formData.archivo?.name || "Adjunta un archivo (obligatorio, maximo 50 MB)."}
                </Typography>
              </Grid>
              {previewUrl && (
                <Grid item xs={12}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    Vista previa del archivo seleccionado
                  </Typography>
                  <Box sx={{ border: "1px solid #ddd", borderRadius: 1, overflow: "hidden", height: 320 }}>
                    <iframe title="Vista previa" src={previewUrl} width="100%" height="100%" />
                  </Box>
                </Grid>
              )}
            </Grid>
            <DialogActions sx={{ px: 0, pt: 2 }}>
              <Button onClick={onClose} disabled={submitting}>Cancelar</Button>
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? "Enviando..." : "Enviar"}
              </Button>
            </DialogActions>
          </Box>
        )}
      </DialogContent>
      {isDetail && (
        <DialogActions>
          <Button onClick={onClose}>Cerrar</Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default NotificacionSalaModal;
