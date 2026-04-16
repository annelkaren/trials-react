import { useRef, useState } from "react";
import { Button, Card, CardContent, Grid2, Typography } from "@mui/material";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "@/shared/Util";
import FormModal from "@/components/Modal/FormModal";

const emptyForm = { acuseFile: "", estatusAcuse: "", fechaEntregaOficio: "", acuseComentario: "" };

const ModalDigitalizacionOCP = ({ open, onClose, onConfirm }) => {
    const { showSnackbar } = useSnackbar();
    const [formDataTemp, setFormDataTemp] = useState(emptyForm);
    const fileInputRefAcuse = useRef(null);

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (file.size > 50 * 1024 * 1024) { showSnackbar('El archivo debe ser menor a 50 MB', 'error'); return; }
        if (file.type !== "application/pdf") { showSnackbar("Solo se permiten archivos PDF.", "error"); return; }
        setFormDataTemp((prev) => ({ ...prev, acuseFile: file }));
    };

    const handleConfirm_ = () => {
        onConfirm(formDataTemp.acuseFile);
        onClose();
        setFormDataTemp(emptyForm);
    };

    return (
        <FormModal
            open={open}
            onClose={onClose}
            title="Digitalización"
            maxWidth="700px"
            actions={
                <>
                    <Button className="button-close" onClick={onClose}>Cancelar</Button>
                    <Button className="button-save" onClick={handleConfirm_}>Digitalizar</Button>
                </>
            }
        >
            <Grid2 container spacing={2} alignItems="center">
                <Grid2 size={{ xs: 12, sm: 6 }}>
                    <Button component="label" className="button-save" startIcon={<CloudUploadIcon />} fullWidth>
                        Cargar acuse PDF
                        <input accept="application/pdf" type="file" hidden onChange={handleFileUpload} ref={fileInputRefAcuse} />
                    </Button>
                </Grid2>

                {formDataTemp.acuseFile && (
                    <Grid2 size={{ xs: 12, sm: 4 }}>
                        <Card sx={{ maxWidth: 130, position: 'relative', margin: '0 auto' }}>
                            <Typography
                                variant="body2"
                                sx={{ position: 'absolute', top: 4, right: 4, cursor: 'pointer', fontWeight: 'bold', color: 'error.main' }}
                                onClick={() => {
                                    setFormDataTemp((prev) => ({ ...prev, acuseFile: "" }));
                                    if (fileInputRefAcuse.current) fileInputRefAcuse.current.value = null;
                                }}
                            >
                                X
                            </Typography>
                            <Card sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 80 }}>
                                <PictureAsPdfIcon sx={{ fontSize: 50 }} />
                            </Card>
                            <CardContent sx={{ textAlign: 'center', padding: 1 }}>
                                <Typography
                                    variant="body1"
                                    sx={{ color: 'primary.main', textDecoration: 'underline', cursor: 'pointer', '&:hover': { textDecoration: 'none' } }}
                                    onClick={() => downloadPdf(formDataTemp.acuseFile)}
                                >
                                    acuse.pdf
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid2>
                )}
            </Grid2>
        </FormModal>
    );
};

export default ModalDigitalizacionOCP;
