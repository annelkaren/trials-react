import { Box, Button, FormControl, Grid, IconButton, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useRef, useState } from "react";
import DeleteIcon from '@mui/icons-material/Delete';

export default function General({ formData, handleInputChange, setFormData }) {
    const [anexosErrors, setAnexosErrors] = useState([]);
    const anexoRefs = useRef([]);
    const handleAddAnexo = () => {

        setFormData(prevState => ({
            ...prevState,
            general: {
                ...prevState.general,
                anexos: [...prevState.general.anexos, '']
            }
        }));


        setTimeout(() => {
            const lastAnexoRef = anexoRefs.current[formData.general.anexos.length];
            if (lastAnexoRef) lastAnexoRef.focus();
        }, 0);
    }

    const handleAnexoChange = (index, value) => {
        const newValue = value
        const newAnexo = formData.general.anexos;

        newAnexo[index] = newValue;

        setFormData(prevState => ({
            ...prevState,
            general: {
                ...prevState.general,
                anexos: newAnexo
            }

        }));

        const newAnexosErrors = [...anexosErrors];
        newAnexosErrors[index] = value.length >= 3 ? "" : `El anexo ${index + 1} debe tener al menos 3 caracteres.`;
        setAnexosErrors(newAnexosErrors);

    }
    const handleRemoveAnexo = (index) => {
        const newAnexos = formData.general.anexos.filter((_, i) => i !== index);

        setFormData(prevState => ({
            ...prevState,
            general: {
                ...prevState.general,
                anexos: newAnexos
            }
        }));
    }

    return (<>
        { /* formulario principal */}
        <Grid container spacing={2} rowSpacing={4}>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.nombrePromovente || ""}
                        name="general.nombrePromovente"
                        label="Nombre del promovente"
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.apellidoPaternoPromovente || ""}
                        label="Apellido paterno"
                        name="general.apellidoPaternoPromovente"
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.apellidoMaternoPromovente || ""}
                        label="Apellido materno"
                        name="general.apellidoMaternoPromovente"
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>


            <Grid item xs={4}>
                <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Tipo Juzgado</InputLabel>
                    <Select
                        labelId="demo-simple-select-label"
                        id="demo-simple-select"
                        value={formData?.general?.tipoJuzgado || ""}
                        name="general.tipoJuzgado"
                        label="Tipo Juzgado"
                        onChange={handleInputChange}
                    >
                        <MenuItem value="Ejecución">Ejecución</MenuItem>
                        <MenuItem value="Enjuiciamiento">Enjuiciamiento</MenuItem>
                    </Select>
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.numOficio || ""}
                        name="general.numOficio"
                        label="Número de Oficio"
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.numCarpetaInv || ""}
                        label="Número de Carpeta de Investigación"
                        name="general.numCarpetaInv"
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.lugarHecho || ""}
                        label="Lugar del hecho"
                        name="general.lugarHecho"
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.fechaHecho || ""}
                        label="Fecha del hecho"
                        type="date"
                        name="general.fechaHecho"
                        InputLabelProps={{ shrink: true }}
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.fechaPresentacion || ""}
                        label="Fecha de presentación"
                        type="date"
                        name="general.fechaPresentacion"
                        InputLabelProps={{ shrink: true }}
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.horaFormal || ""}
                        label="Hora formal"
                        name="general.horaFormal"
                        type="time"
                        InputLabelProps={{ shrink: true }}
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.horaMaterial || ""}
                        label="Hora material"
                        name="general.horaMaterial"
                        type="time"
                        InputLabelProps={{ shrink: true }}
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formData?.general?.lugarDisposicion || ""}
                        name="general.lugarDisposicion"
                        label="Lugar del disposición"
                        onChange={handleInputChange}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Tipo de solicitud de audiencia</InputLabel>
                    <Select
                        labelId="tipo-solicitud-select-label"
                        id="select-tipo-solicitud"
                        value={formData?.general?.tipoSolAudiencia || ""}
                        name="general.tipoSolAudiencia"
                        label="Tipo de solicitud de audiencia"
                        onChange={handleInputChange}
                    >
                        <MenuItem value="porEscrito">Por escrito</MenuItem>
                        <MenuItem value="privada">Privada</MenuItem>
                    </Select>
                </FormControl>
            </Grid>


            { /* ANEXOS */}
            <Grid item xs={12}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography >Anexos</Typography>
                    <Box sx={{ flexGrow: 2 }}>
                        {formData.general.anexos.map((anexo, index) => (
                            <Grid
                                container
                                alignItems="center"
                                key={index}
                                sx={{ mb: 2 }}
                            >
                                <Grid item xs={11}>
                                    <TextField
                                        label={`Anexo ${index + 1}`}
                                        fullWidth
                                        value={anexo}
                                        onChange={(e) => handleAnexoChange(index, e.target.value)}
                                        inputRef={(el) => (anexoRefs.current[index] = el)}
                                        helperText={anexosErrors[index] && "El anexo debe tener al menos 3 caracteres"}
                                        FormHelperTextProps={{
                                            style: {
                                                color: anexosErrors[index] !== "" ? "#d32f2f" : "inherit",
                                            },
                                        }}
                                    />
                                </Grid>
                                <Grid item>
                                    <IconButton
                                        onClick={() => handleRemoveAnexo(index)}
                                    >
                                        <DeleteIcon className='icon-color' />
                                    </IconButton>
                                </Grid>
                            </Grid>
                        ))}
                    </Box>
                </Box>
            </Grid>

        </Grid>

        <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-start" mt={2}>
                <Button
                    className='button-validation'
                    startIcon={<AddCircleOutlineIcon />}
                    variant="contained"
                    name="general.anexos"
                    onClick={handleAddAnexo}
                >
                    Agregar Anexo
                </Button>
            </Box>
        </Grid>

    </>);
}
