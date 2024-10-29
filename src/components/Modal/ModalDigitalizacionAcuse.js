import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Box, Button, Card, CardContent, FormControl, FormControlLabel, FormLabel, Grid, Modal, Radio, RadioGroup, TextField, Typography } from '@mui/material';
import { useState } from 'react';

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'white',
    borderRadius: '8px',
    boxShadow: 24,
    p: 4,
};

const DigitalizarAcuseModal = ({ isOpen, handleClose }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [entregoOficio, setEntregoOficio] = useState(null);
    const [fechaEntrega, setFechaEntrega] = useState('');
    const [comentario, setComentario] = useState('');

    const handleFileUpload = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
    };

    return (
        <Modal open={isOpen} onClose={handleClose}>
            <Box sx={style}>
                <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Digitalizar Acuse
                </Typography>

                <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={12} sm={8}>
                        <Button
                            component="label"
                            variant="contained"
                            startIcon={<CloudUploadIcon />}
                            fullWidth
                        >
                            Cargar acuse PDF
                            <input type="file" hidden onChange={handleFileUpload} />
                        </Button>
                    </Grid>

                    {selectedFile && (
                        <Grid item xs={12} sm={4}>
                            <Card sx={{ maxWidth: 130, position: 'relative', margin: '0 auto' }}>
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
                                    onClick={handleRemoveFile}
                                >
                                    X
                                </Typography>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        height: 80,
                                    }}
                                >
                                    <PictureAsPdfIcon sx={{ fontSize: 50, color: 'black' }} />
                                </Box>
                                <CardContent sx={{ textAlign: 'center', padding: 1 }}>
                                    <Typography variant="body2" component="a" href="#">
                                        {selectedFile.name}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    )}
                </Grid>

                <FormControl component="fieldset" sx={{ mb: 2 }}>
                    <FormLabel component="legend">¿Se entregó el oficio?</FormLabel>
                    <RadioGroup
                        row
                        value={entregoOficio}
                        onChange={(e) => setEntregoOficio(e.target.value)}
                    >
                        <FormControlLabel value="si" control={<Radio />} label="Sí" />
                        <FormControlLabel value="no" control={<Radio />} label="No" />
                    </RadioGroup>
                </FormControl>

                <Box display="flex" alignItems="center" mb={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                    <Typography variant="body1" sx={{ mr: { sm: 2 }, mb: { xs: 1, sm: 0 } }}>
                        Fecha de Entrega:
                    </Typography>
                    <TextField
                        type="date"
                        value={fechaEntrega}
                        onChange={(e) => setFechaEntrega(e.target.value)}
                        InputProps={{
                            endAdornment: <CalendarTodayIcon />,
                        }}
                        fullWidth
                    />
                </Box>

                <TextField
                    label="Comentario"
                    multiline
                    rows={3}
                    fullWidth
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    sx={{ mb: 3 }}
                />

                <Box display="flex" justifyContent="space-between">
                    <Button variant="contained" color="primary" onClick={() => alert('Guardar')}>
                        Guardar
                    </Button>
                    <Button variant="outlined" color="secondary" onClick={handleClose}>
                        Cancelar
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default DigitalizarAcuseModal;