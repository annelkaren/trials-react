import { useState, useRef } from "react";
import { Button, Typography, Grid2, Card, CardContent, Box } from "@mui/material";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ConfirmationDialog from "@/components/Alert/ConfirmationDialog";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import FormModal from "@/components/Modal/FormModal";

const ActaMinimaModal = ({ isModalOpen, setModalOpen, handleAceptar, onClose, handleCargarArchivos }) => {
    const [formData, setFormData] = useState({ file: null });
    const { showSnackbar } = useSnackbar();
    const fileInputRef = useRef(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (file.size > 50 * 1024 * 1024) { showSnackbar('El archivo debe ser menor a 50 MB', 'error'); return; }
        if (file.type !== "application/pdf") { showSnackbar("Solo se permiten archivos PDF.", "error"); return; }
        setFormData({ file });
        handleCargarArchivos?.(file);
    };

    const handleSubmit = async () => {
        if (!formData.file) { showSnackbar('Por favor, cargue un archivo PDF antes de guardar.', 'error'); return; }
        try {
            showSnackbar('Archivo guardado con éxito', 'success');
            handleAceptar?.(formData.file);
            setModalOpen(false);
        } catch (error) {
            console.error(error);
            showSnackbar('¡Algo salió mal!', 'error');
        }
    };

    const handleDownloadPdf = () => {
        const blob = new Blob([formData.file], { type: "application/pdf" });
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.target = "digitalizacion.pdf";
        link.click();
    };

    return (
        <FormModal
            open={isModalOpen}
            onClose={onClose}
            title="Subir acta mínima"
            maxWidth="450px"
            actions={
                <>
                    <Button className="button-close" onClick={onClose}>Cancelar</Button>
                    <Button className="button-save" onClick={handleSubmit}>Guardar</Button>
                </>
            }
        >
            <Grid2 container spacing={3} alignItems="center">
                <Grid2 size={{ xs: 12 }}>
                    <Button className="button-save" component="label" startIcon={<CloudUploadIcon />} fullWidth>
                        Cargar acta mínima PDF
                        <input type="file" accept="application/pdf" hidden onChange={handleFileChange} ref={fileInputRef} />
                    </Button>
                </Grid2>

                {formData.file && (
                    <Card sx={{ maxWidth: 160, margin: "0 auto", position: "relative", mt: 1 }}>
                        <Typography
                            variant="body2"
                            sx={{ position: "absolute", top: 5, right: 5, cursor: "pointer", fontWeight: "bold", color: "error.main", zIndex: 1, fontSize: '16px' }}
                            onClick={() => setDialogOpen(true)}
                        >
                            X
                        </Typography>
                        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 80 }}>
                            <PictureAsPdfIcon sx={{ fontSize: 60 }} />
                        </Box>
                        <CardContent sx={{ padding: 1 }}>
                            <Typography
                                variant="body2"
                                sx={{ color: 'primary.main', textDecoration: 'underline', cursor: 'pointer', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                onClick={handleDownloadPdf}
                            >
                                {formData.file.name}
                            </Typography>
                        </CardContent>
                    </Card>
                )}
            </Grid2>

            <ConfirmationDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                onConfirm={() => { setFormData({ file: null }); if (fileInputRef.current) fileInputRef.current.value = null; setDialogOpen(false); }}
                message="¿Está seguro de eliminar este archivo?"
            />
        </FormModal>
    );
};

export default ActaMinimaModal;
