import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Button, Card, CardContent, Grid2, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import { downloadPdf } from '@/shared/Util';
import FormModal from './FormModal';

const ModalAnexosOficio = ({ isOpen, handleClose, handleSaveAnexosOficio }) => {
    const { showSnackbar } = useSnackbar();
    const inputRef = useRef(null);
    const [files, setFiles] = useState([]);

    const resetForm = () => {
        setFiles([]);
        if (inputRef.current) inputRef.current.value = null;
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

    const handleClose_ = () => {
        resetForm();
        handleClose();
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
        <FormModal
            open={isOpen}
            onClose={handleClose_}
            title="Cargar anexos del oficio"
            maxWidth="720px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={onSave}>Guardar</Button>
                </>
            }
        >
            <Grid2 container spacing={2} sx={{ mb: 2 }}>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                    <Button component="label" className="button-save" startIcon={<CloudUploadIcon />} fullWidth>
                        Seleccionar PDF(s)
                        <input accept="application/pdf" type="file" hidden multiple ref={inputRef} onChange={handleUpload} />
                    </Button>
                </Grid2>
            </Grid2>

            {files.length > 0 && (
                <Grid2 container spacing={2}>
                    {files.map((file, index) => (
                        <Grid2 size={{ xs: 12, sm: 4 }} key={`${file.name}-${index}`}>
                            <Card sx={{ maxWidth: 180, position: 'relative', margin: '0 auto' }}>
                                <Typography
                                    variant="body2"
                                    sx={{ position: 'absolute', top: 4, right: 4, cursor: 'pointer', fontWeight: 'bold', color: 'error.main' }}
                                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                                >
                                    X
                                </Typography>
                                <Card sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 80 }}>
                                    <PictureAsPdfIcon sx={{ fontSize: 50 }} />
                                </Card>
                                <CardContent sx={{ textAlign: 'center', padding: 1 }}>
                                    <Typography
                                        variant="body1"
                                        sx={{ color: 'primary.main', textDecoration: 'underline', cursor: 'pointer', '&:hover': { textDecoration: 'none' }, wordBreak: 'break-word' }}
                                        onClick={() => downloadPdf(file)}
                                    >
                                        {file.name}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid2>
                    ))}
                </Grid2>
            )}
        </FormModal>
    );
};

export default ModalAnexosOficio;
