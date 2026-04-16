import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Button, Card, CardContent, Divider, FormControl, FormControlLabel, FormHelperText, FormLabel, Grid2, Radio, RadioGroup, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import { downloadPdf } from '@/shared/Util';
import FormModal from './FormModal';

const DigitalizarAcuseModal = ({
    isOpen,
    handleClose,
    fileInputRefAcuse,
    handleSaveAcuseFile,
    errors
}) => {
    const { showSnackbar } = useSnackbar();
    const [formDataTemp, setFormDataTemp] = useState({
        acuseFile: "",
        estatusAcuse: "",
        fechaEntregaOficio: "",
        acuseComentario: ""
    });

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (file.size > 50 * 1024 * 1024) {
            showSnackbar('El archivo debe ser menor a 50 MB', 'error');
            return;
        }
        if (file.type !== "application/pdf") {
            showSnackbar("Solo se permiten archivos PDF.", "error");
            return;
        }
        setFormDataTemp((prev) => ({ ...prev, acuseFile: file }));
    };

    const handleClose_ = () => {
        setFormDataTemp({ acuseFile: "", estatusAcuse: "", fechaEntregaOficio: "", acuseComentario: "" });
        handleClose();
    };

    return (
        <FormModal
            open={isOpen}
            onClose={handleClose_}
            title="Digitalizar acuse"
            maxWidth="620px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={() => handleSaveAcuseFile(formDataTemp)}>Guardar</Button>
                </>
            }
        >
            <Grid2 container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                    <Button component="label" className="button-save" startIcon={<CloudUploadIcon />} fullWidth>
                        Cargar acuse PDF
                        <input accept="application/pdf" type="file" hidden onChange={handleFileUpload} ref={fileInputRefAcuse} />
                    </Button>
                    {errors.acuseFile && <Typography color="error" variant="body2">{errors.acuseFile}</Typography>}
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
                                    onClick={() => downloadPdf(formDataTemp.acuseFile, 'acuse.pdf')}
                                >
                                    acuse.pdf
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid2>
                )}
            </Grid2>

            <Divider sx={{ my: 2 }} />

            <Grid2 container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                    <FormControl component="fieldset" fullWidth error={!!errors.estatusAcuse}>
                        <FormLabel component="legend">¿Se entregó el oficio?</FormLabel>
                        <RadioGroup
                            row
                            value={(formDataTemp.estatusAcuse === 'CREADO' ? "" : formDataTemp.estatusAcuse) || ""}
                            onChange={(e) => setFormDataTemp((prev) => ({ ...prev, estatusAcuse: e.target.value }))}
                        >
                            <FormControlLabel value="ENTREGADO" control={<Radio />} label="Sí" />
                            <FormControlLabel value="NOENTREGADO" control={<Radio />} label="No" />
                        </RadioGroup>
                        {errors.estatusAcuse && <FormHelperText>{errors.estatusAcuse}</FormHelperText>}
                    </FormControl>
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6 }}>
                    <TextField
                        label="Fecha de Entrega"
                        type="date"
                        value={formDataTemp.fechaEntregaOficio || ""}
                        error={!!errors.fechaEntregaOficio}
                        helperText={errors.fechaEntregaOficio}
                        InputLabelProps={{ shrink: true }}
                        onChange={(e) => setFormDataTemp((prev) => ({ ...prev, fechaEntregaOficio: e.target.value }))}
                        fullWidth
                    />
                </Grid2>
            </Grid2>

            <TextField
                label="Comentario"
                multiline
                rows={3}
                fullWidth
                value={formDataTemp.acuseComentario || ""}
                error={!!errors.acuseComentario}
                helperText={errors.acuseComentario}
                onChange={(e) => setFormDataTemp((prev) => ({ ...prev, acuseComentario: e.target.value }))}
            />
        </FormModal>
    );
};

export default DigitalizarAcuseModal;
