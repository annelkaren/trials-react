import { useState, useRef, useEffect } from "react";
import {
  Modal, Box, Button, Typography, Grid2, Card,
  CardContent, Tooltip, Radio, RadioGroup, FormControlLabel,
  FormControl, InputLabel, Select, MenuItem, TextField
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ConfirmationDialog from "../Alert/ConfirmationDialog";
import { updateEstadoDomicilio } from "@/shared/services/NotificacionService";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";

const ModalCrearActa = ({
  isModalOpen,
  setModalOpen,
  handleAceptar,
  onClose,
  item,
  refreshData
}) => {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [notificationStatus, setNotificationStatus] = useState("");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { showSnackbar } = useSnackbar();
  const reasonsList = [
    { value: "No se encontró el domicilio", label: "No se encontró el domicilio" },
    { value: "No se encontró a la persona", label: "No se encontró a la persona" }
  ];

  useEffect(() => {
    setFile(null);
  }, [isModalOpen]);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.size > 50 * 1024 * 1024) {
      showSnackbar("El archivo debe ser menor a 50 MB", "error");
      return;
    }
    if (selectedFile.type !== "application/pdf") {
      showSnackbar("Solo se permiten archivos PDF.", "error");
      return;
    }

    setFile(selectedFile);
  };

  const handleRadioChange = (event) => setNotificationStatus(event.target.value);

  const handleConfirmSave = async () => {
    if (!file) {
      showSnackbar("Por favor, cargue un archivo PDF antes de guardar.", "error");
      return;
    }
    if (!notificationStatus) {
      showSnackbar("Por favor, seleccione el estatus de notificación.", "error");
      return;
    }

    // Crear el objeto JSON para "notificacionActaJson"
    const notificacionActa = {
      id: item?.id,
      estadoNotificacion: notificationStatus,
      nota: note,
      razon: reason,
      urlDocumento: file.name, // Solo el nombre del archivo aquí
    };


    try {
      // Hacer la solicitud con el FormData
      await updateEstadoDomicilio(notificacionActa, file);
      showSnackbar('Datos guardados con éxito', 'success');
      handleAceptar?.(notificacionActa);
      setModalOpen(false);
      refreshData();
    } catch (error) {
      console.error("Error al guardar:", error);
      showSnackbar("¡Algo salió mal al guardar los datos!", "error");
    }
  };

  const handleDownloadPdf = () => {
    const blob = new Blob([file], { type: "application/pdf" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = file.name || "documento.pdf";
    link.click();
  };

  const handleCloseDialog = () => setModalOpen(false);;

  const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 400,
    bgcolor: 'background.paper',
    color: 'text.primary',
    borderRadius: "8px",
    boxShadow: 24,
    p: 4,
  };

  return (
    <Modal open={isModalOpen} onClose={onClose} aria-labelledby="modal-notificacion-expediente">
      <Box sx={style}>
        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
          Notificando Expediente: {item?.expediente || "N/A"}
        </Typography>
        <Grid2 container spacing={2}>
          {/* Información de la persona */}
          <Grid2 size={{ xs: 12 }}>
            <Typography variant="body1" sx={{ fontWeight: "bold" }}>
              Parte: {item?.parte || "N/A"}
            </Typography>
            <Typography variant="body1">
              Nombre: {item?.nombrePersonaNotificado || "N/A"}
            </Typography>
          </Grid2>

          {/* Estatus de la notificación */}
          <Grid2 size={{ xs: 12 }}>
            <Typography variant="body1" sx={{ fontWeight: "bold", mb: 1 }}>
              Estatus
            </Typography>
            <FormControl>
              <RadioGroup row value={notificationStatus} onChange={handleRadioChange}>
                <FormControlLabel value="NOTIFICADOS" control={<Radio />} label="Sí notificado" />
                <FormControlLabel value="NO_NOTIFICACION" control={<Radio />} label="No notificado" />
              </RadioGroup>
            </FormControl>
          </Grid2>

          {/* Razón y nota (si no notificado) */}
          {notificationStatus === "NO_NOTIFICACION" && (
            <>
              <Grid2 size={{ xs: 12 }}>
                <FormControl fullWidth>
                  <InputLabel id="razon-label">Razón</InputLabel>
                  <Select
                    labelId="razon-label"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  >
                    {reasonsList.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid2>
              <Grid2 size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Nota (opcional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  multiline
                  rows={3}
                />
              </Grid2>
            </>
          )}

          {/* Carga de archivo */}
          <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
            <Button variant="contained" component="label" startIcon={<CloudUploadIcon />}>
              Adjuntar acta
              <input
                type="file"
                accept="application/pdf"
                hidden
                onChange={handleFileChange}
                ref={fileInputRef}
              />
            </Button>
          </Grid2>
          {file && (
            <Card sx={{ mt: 2, position: "relative" }}>
              <Typography
                sx={{ position: "absolute", top: 5, right: 5, cursor: "pointer", color: "red" }}
                onClick={() => setDialogOpen(true)}
              >
                X
              </Typography>
              <CardContent>
                <Tooltip title={file.name}>
                  <Typography
                    variant="body2"
                    sx={{ textDecoration: "underline", cursor: "pointer" }}
                    onClick={handleDownloadPdf}
                  >
                    {file.name}
                  </Typography>
                </Tooltip>
              </CardContent>
            </Card>
          )}
        </Grid2>

        {/* Botones de acción */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
          <Button variant="outlined" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={handleConfirmSave}>
            Guardar
          </Button>
        </Box>

        <ConfirmationDialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          onConfirm={handleCloseDialog}
          message="¿Está seguro de eliminar este archivo?"
        />
      </Box>
    </Modal>
  );
};

export default ModalCrearActa;
