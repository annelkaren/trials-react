import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Paper, Stack, Typography } from "@mui/material";

const formatDate = (dateValue) => {
  if (!dateValue) return "No disponible";
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? "No disponible" : date.toLocaleString();
};

const NotificacionSalaModal = ({ open, data = null, onClose, onDownload }) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Detalle de notificacion de sala</DialogTitle>
      <DialogContent>
        <Stack spacing={1} sx={{ mt: 1 }}>
          <Typography>
            <strong>Numero de expediente:</strong> {data?.numeroExpediente || "-"}
          </Typography>
          <Typography>
            <strong>Nombre de sala:</strong> {data?.nombreSala || "-"}
          </Typography>
          <Typography>
            <strong>Tipo de sala:</strong> {data?.tipoSala || "-"}
          </Typography>
          <Typography>
            <strong>Archivo adjunto:</strong> {data?.nombreArchivo || "Sin adjunto"}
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
            <strong>Fecha de termino:</strong> {formatDate(data?.fechaTermino)}
          </Typography>

          <Divider sx={{ my: 1 }} />
          <Typography variant="subtitle1">Destinatarios</Typography>
          {(data?.destinatarios || []).length === 0 && (
            <Typography color="text.secondary">Sin destinatarios registrados.</Typography>
          )}

          {(data?.destinatarios || []).map((destinatario) => (
            <Paper key={destinatario.id} variant="outlined" sx={{ p: 1.5 }}>
              <Typography><strong>Nombre:</strong> {destinatario.nombreDestinatario || "-"}</Typography>
              <Typography><strong>Correo:</strong> {destinatario.correoElectronico || "-"}</Typography>
              <Typography><strong>Tipo de parte:</strong> {destinatario.tipoParte || "-"}</Typography>
              <Typography><strong>Estado:</strong> {destinatario.estado || "-"}</Typography>
              <Typography><strong>Estado envio:</strong> {destinatario.estadoEnvioCorreo || "FALLIDO"}</Typography>
              <Typography><strong>Fecha entrega:</strong> {formatDate(destinatario.fechaEntrega)}</Typography>
              <Typography><strong>Fecha lectura:</strong> {formatDate(destinatario.fechaLectura)}</Typography>
            </Paper>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default NotificacionSalaModal;
