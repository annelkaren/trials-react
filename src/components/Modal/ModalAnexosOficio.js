import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Box, Button, Card, CardContent, Grid, Modal, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { useSnackbar } from '../../hooks/SnackbarProvider/SnackbarProvider';
import { downloadPdf } from '../../shared/Util';

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 700,
    bgcolor: 'background.paper',
    color: 'text.primary',
    borderRadius: '8px',
    boxShadow: 24,
    p: 4,
};

const ModalAnexosOficio = ({ isOpen, handleClose, handleSaveAnexosOficio }) => {
    const { showSnackbar } = useSnackbar();
    const inputRef = useRef(null);
    const [files, setFiles] = useState([]);

    const resetForm = () => {
        setFiles([]);
        if (inputRef.current) {
            inputRef.current.value = null;
        }
    };

    const handleUpload = (event) => {
        const selectedFiles = Array.from(event.target.files || []);
        if (selectedFiles.length === 0) return;

        const validFiles = [];
        for (const file of selectedFiles) {
            if (file.size > 50 * 1024 * 1024) {
                showSnackbar(`El archivo ${file.name} debe ser menor a 50 MB`, 'error');
                continue;
            }
            if (file.type !== 'application/pdf') {
                showSnackbar(`El archivo ${file.name} no es PDF`, 'error');
                continue;
            }
            validFiles.push(file);
        }

        setFiles((prev) => [...prev, ...validFiles]);
    };

    const removeFile = (index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const onSave = async () => {
        if (files.length === 0) {
            showSnackbar('Debes adjuntar al menos un PDF', 'error');
            return;
        }

        await handleSaveAnexosOficio(files);
        resetForm();
    };

    return (
        <Modal open={isOpen} onClose={(event, reason) => {
            if (reason !== "backdropClick") {
                resetForm();
                handleClose();
            }
        }}>
            <Box sx={style}>
                <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Cargar anexos del oficio
                </Typography>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} sm={6}>
                        <Button
                            component="label"
                            variant="contained"
                            startIcon={<CloudUploadIcon />}
                            fullWidth
                        >
                            Seleccionar PDF(s)
                            <input
                                accept="application/pdf"
                                type="file"
                                hidden
                                multiple
                                ref={inputRef}
                                onChange={handleUpload}
                            />
                        </Button>
                    </Grid>
                </Grid>

                {files.length > 0 && (
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        {files.map((file, index) => (
                            <Grid item xs={12} sm={4} key={`${file.name}-${index}`}>
                                <Card sx={{ maxWidth: 180, position: 'relative', margin: '0 auto' }}>
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            position: 'absolute',
                                            top: 4,
                                            right: 4,
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            color: 'red',
                                        }}
                                        onClick={() => removeFile(index)}
                                    >
                                        X
                                    </Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 80 }}>
                                        <PictureAsPdfIcon sx={{ fontSize: 50, color: 'black' }} />
                                    </Box>
                                    <CardContent sx={{ textAlign: 'center', padding: 1 }}>
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                color: "blue",
                                                textDecoration: "underline",
                                                cursor: "pointer",
                                                "&:hover": { textDecoration: "none" },
                                                wordBreak: "break-word"
                                            }}
                                            onClick={() => downloadPdf(file)}
                                        >
                                            {file.name}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        variant="outlined"
                        className="button-close"
                        onClick={() => {
                            resetForm();
                            handleClose();
                        }}
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="contained"
                        className="button-save"
                        style={{ marginLeft: '10px' }}
                        onClick={onSave}
                    >
                        Guardar
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
}

export default ModalAnexosOficio;
