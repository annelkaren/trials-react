import { Box, Button, Divider, FormControl, Grid, InputLabel, MenuItem, Select, TextField } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

export default function General({ formdata, onChangeInput }) {

    const handleAddAnexo = () => {

    }

    return (<>
        { /* formulario principal */}
        <Grid container spacing={2} rowSpacing={4}>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.nombrePromovente || ""}
                        label="Nombre del promovente"
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.apellidoPaternoPromovente || ""}
                        label="Apellido paterno"
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.apellidoMaternoPromovente || ""}
                        label="Apellido materno"
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>


            <Grid item xs={4}>
                <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Tipo Juzgado</InputLabel>
                    <Select
                        labelId="demo-simple-select-label"
                        id="demo-simple-select"
                        value={formdata?.general?.tipoJuzgado || ""}
                        label="Tipo Juzgado"
                        onChange={onChangeInput}
                    >
                        <MenuItem value={"Ejecución"}>Ejecución</MenuItem>
                        <MenuItem value={"Enjuiciamiento"}>Enjuiciamiento</MenuItem>
                    </Select>
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.numOficio || ""}
                        label="Número de Oficio"
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.numCarpetaInv || ""}
                        label="Número de Carpeta de Investigación"
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.lugarHecho || ""}
                        label="Lugar del hecho"
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.fechaHecho || ""}
                        label="Fecha del hecho"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.fechaPresentacion || ""}
                        label="Fecha de presentación"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.horaFormal || ""}
                        label="Hora formal"
                        type="time"
                        InputLabelProps={{ shrink: true }}
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={2}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.horaMaterial || ""}
                        label="Hora material"
                        type="time"
                        InputLabelProps={{ shrink: true }}
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <TextField
                        value={formdata?.general?.lugarDisposicion || ""}
                        label="Lugar del disposición"
                        onChange={onChangeInput}
                    />
                </FormControl>
            </Grid>

            <Grid item xs={4}>
                <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Tipo de solicitud de audiencia</InputLabel>
                    <Select
                        labelId="tipo-solicitud-select-label"
                        id="select-tipo-solicitud"
                        value={formdata?.general?.tipoSolAudiencia || ""}
                        label="Tipo de solicitud de audiencia"
                        onChange={onChangeInput}
                    >
                        <MenuItem value={"porEscrito"}>Por escrito</MenuItem>
                        <MenuItem value={"privada"}>Privada</MenuItem>
                    </Select>
                </FormControl>
            </Grid>

        </Grid>

        { /* ANEXOS */}
        <Divider mb={2} />
        <Grid container spacing={2} rowSpacing={4}>
            <Grid item xs={12}>
                <Box display="flex" justifyContent="flex-start" mt={2}>
                    <Button
                        className='button-validation'
                        startIcon={<AddCircleOutlineIcon />}
                        variant="contained"
                        onClick={handleAddAnexo}
                    >
                        Agregar Anexo
                    </Button>
                </Box>
            </Grid>
        </Grid>
    </>);
}
