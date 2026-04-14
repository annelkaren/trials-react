import { Alert, AlertTitle, Autocomplete, Button, CircularProgress, FormControl, Grid, TextField, Typography, Box, Divider } from "@mui/material";
import { useEffect, useState } from "react";
import { fetchJuzgadoAllByEstatusInactiveOrActive } from "shared/services/JuzgadosService";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { fetchReactivacionExpediente, fetchReasignarExpediente } from "shared/services/ReasignacionExpedienteService";
import { useCarpetaSearch } from "../../../hooks/useCarpetaSearch";

const ReasignacionExpediente = () => {
    const [errorMessages, setErrorMessages] = useState({});
    const { showSnackbar } = useSnackbar();
    const [modalOpen, setModalOpen] = useState(false);
    const [juzgados, setJuzgados] = useState([]);
    const [loadingJuzgados, setLoadingJuzgados] = useState(false);
    const [accion, setAccion] = useState();
    const [datosValidacion, setDatosValidacion] = useState({
        expediente: "",
        year: "",
        juzgado: ""
    });
    const { carpeta, setCarpeta, buscarCarpeta } = useCarpetaSearch(showSnackbar);

    useEffect(() => {
        loadJuzgados();
    }, [])

    const handleChangeFieldsValidation = (e) => {

        const { name, value } = e.target;

        setDatosValidacion(prevData => ({
            ...prevData,
            [name]: value
        }));

    }

    const handleValidate = async () => {
        if (!datosValidacion.juzgado?.id) {
            showSnackbar("Seleccione un juzgado antes de validar.", "error");
            return;
        }
        await buscarCarpeta({
            numExpediente: datosValidacion.expediente,
            year: datosValidacion.year,
            idJuzgado: datosValidacion.juzgado.id,
        });
    }

    const handleConfirmReasignarExpediente =  (e) => {
        setAccion(e.target.name)
        setModalOpen(true);
    }

    const handleReasignarExpediente = async () => {
       
        const data = { carpetaParentId: carpeta.idCarpeta };
        try{
            const response = await fetchReasignarExpediente(data);
            if(response.carpetaId !== null){
                showSnackbar("Se ha reasignado el expediente exitosamente", "success");
            }

        }catch(e){
            let textError = e.response.data.detail ? e.response.data.detail : "Ha ocurrido un error";
            showSnackbar(textError, "error");
        }
       
    }

    const handleReactivacionExpediente = async () => {
        
        try {
            const response = await fetchReactivacionExpediente(carpeta.idCarpeta);
            if(response.carpetaId !== null){
                setCarpeta((prevState) => ({
                    ...prevState,
                    estadoCarpeta: "Recepción"
                  }));
                  showSnackbar("Se ha reasignado el expediente exitosamente", "success");
            }
        } catch (e) {
            let textError = e.response.data.detail ? e.response.data.detail : "Ha ocurrido un error";
            showSnackbar(textError, "error");
        }
    }

    const loadJuzgados = async () => {
        setLoadingJuzgados(true);
        try {
            const juzgados = await fetchJuzgadoAllByEstatusInactiveOrActive();
            setJuzgados(juzgados);
        } catch (error) {
            console.log("Error al obtener los Juzgados");
        } finally {
            setLoadingJuzgados(false);
        }
    };

    return <>
            <Box sx={{ mb: 2, px: 1 }}>
                <Breadcrumbs mode="title" className="title2"></Breadcrumbs>
            </Box>

        <Box className="card-form">
            <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                Búsqueda de Expediente
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={2} sx={{ marginTop: 1 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined">
                        <TextField
                            name="expediente"
                            label="Número de expediente"
                            variant="outlined"
                            fullWidth
                            required
                            value={datosValidacion?.expediente || ''}
                            onChange={handleChangeFieldsValidation}
                            error={!!errorMessages?.expediente}
                            helperText={errorMessages?.expediente}
                            onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9a-zA-Z]/g, ''); }}
                        />
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined">
                        <TextField
                            name="year"
                            label="Año"
                            variant="outlined"
                            fullWidth
                            required
                            value={datosValidacion?.year || ''}
                            onChange={handleChangeFieldsValidation}
                            error={!!errorMessages.year}
                            helperText={errorMessages.year}
                            onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }}
                            inputProps={{ maxLength: 4 }}
                        />
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>

                    <Autocomplete
                        options={juzgados.sort((a, b) => a.materia.localeCompare(b.materia))}
                        getOptionLabel={(option) => option.nombre || ''}
                        groupBy={(option) => option.materia}
                        value={datosValidacion?.juzgado || null}
                        onChange={(e, value) => handleChangeFieldsValidation({
                            target: {
                                name: "juzgado",
                                value: value
                            }
                        })}
                        loading={loadingJuzgados}
                        loadingText="Cargando juzgados..."
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Juzgado"
                                name="juzgado"
                                variant="outlined"
                                required
                                error={!!errorMessages.juzgado}
                                helperText={errorMessages.juzgado}
                                InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                        <>
                                            {loadingJuzgados ? <CircularProgress size={18} /> : null}
                                            {params.InputProps.endAdornment}
                                        </>
                                    ),
                                }}
                            />
                        )}
                    />

                </Grid>
            </Grid>

            <Grid container spacing={2} sx={{ marginTop: 2, marginBottom: 1 }} >
                <Grid item xs={12}>
                    <Button
                        className='button-validation'
                        variant="contained"
                        color="primary"
                        onClick={handleValidate}
                    >
                        Validar
                    </Button>
                </Grid>
            </Grid>
        </Box>

        {carpeta !== null && (
            <Box className="card-form">
                <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Información y Acciones del Expediente
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Grid container spacing={2} sx={{ marginTop: 1, alignItems: 'center' }}>
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography fontWeight="bold">Actor</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={10}>
                        <Typography color="textSecondary">
                            {carpeta.actor}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography fontWeight="bold">Demandado</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={10}>
                        <Typography color="textSecondary">
                            {carpeta.demandado || ""}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} sm={6} md={6}>
                        <Alert severity={carpeta.estadoJuzgado === 'ACTIVE' ? "success" : "warning"}>
                            <AlertTitle>Estatus del juzgado</AlertTitle>
                            {carpeta.estadoJuzgado === 'ACTIVE' ? datosValidacion.juzgado.nombre + " activo" : datosValidacion.juzgado.nombre + " inactivo"}
                        </Alert>
                    </Grid>

                    <Grid item xs={12} sm={6} md={6}>
                        <Alert severity={carpeta.estadoCarpeta !== 'Archivo judicial' ? "success" : "warning"}>
                            <AlertTitle>Estatus del expediente</AlertTitle>
                            {carpeta.estadoCarpeta}
                        </Alert>
                    </Grid>

                </Grid>

                <Grid container spacing={2} sx={{ marginTop: 2 }}>
                    <Grid item xs={12}>
                        {/* Botón Reactivar */}
                        {carpeta.estadoJuzgado === "ACTIVE" && carpeta.estadoCarpeta === "Archivo judicial" && (
                            <Button
                                className="button-validation"
                                variant="contained"
                                color="primary"
                                name="reactivar"
                                onClick={handleConfirmReasignarExpediente}
                                sx={{ marginRight: 1 }}
                            >
                                Reactivar
                            </Button>
                        )}

                        {/* Botón Reasignar */}
                        {carpeta.estadoJuzgado === "INACTIVE" && (
                            <Button
                                className="button-validation"
                                variant="contained"
                                color="primary"
                                name="reasignar"
                                onClick={handleConfirmReasignarExpediente}
                            >
                                Reasignar
                            </Button>
                        )}

                       
                    </Grid>
                </Grid>

            </Box>
        )}

        <ConfirmationModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            onConfirm={ 
                accion === "reasignar" ? handleReasignarExpediente
                                       : handleReactivacionExpediente
            }
            title={
                accion === "reasignar" ? "Reasignación de expediente " + datosValidacion.expediente
                                       : "Reactivación de expediente " + datosValidacion.expediente }
            message={
                accion === "reasignar" ? "¿Realmente desea reasignar este expediente?"
                                       : "¿Realmente desea reactivar este expediente?"
            }
            confirmationButton={
                accion === "reasignar" ? "Sí, reasignar" : "Sí, reactivar"
            }
            closeButton="No, cancelar"
        />
    </>
}

export default ReasignacionExpediente;
