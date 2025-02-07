import { Alert, AlertTitle, Autocomplete,  Button,  FormControl, Grid, TextField, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { fetchJuzgadoAllByEstatusInactiveOrActive } from "../../../shared/services/JuzgadosService";
import keycloakConf from "../../../api/keycloakConf";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import { fetchCarpetaActorDemandado } from "../../../shared/services/CarpetaService";
import { useToastAlertValidation } from "../../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import { useToastAlert } from "../../../components/Alert/ToastAlertSave/ToastAlertSave";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { fetchReasignarExpediente } from "./ReasignacionExpedienteService";

const ReasignacionExpediente = () => {
    const [errorMessages, setErrorMessages] = useState([]);
    const { showSnackbar } = useToastAlert();
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();
    const [modalOpen, setModalOpen] = useState(false);
    const [juzgados, setJuzgados] = useState([]);
    const { getToken } = useContext(keycloakConf);
    const [datosValidacion, setDatosValidacion] = useState({
        expediente: "",
        year: "",
        juzgado: ""
    });
    const [carpeta, setCarpeta] = useState({});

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
        try {
            const token = getToken();
            const data = {
                "numExpediente": datosValidacion.expediente,
                "year": datosValidacion.year,
                "idJuzgado": datosValidacion.juzgado.id
            }

            const carpeta = await fetchCarpetaActorDemandado(token, data);
            setCarpeta(carpeta);
            showSnackbar("Carpeta encontrada con éxito", "success");

        } catch (error) {
            console.log("Error al obtener la carpeta");
            showSnackbar("Error al obtener la carpeta", "error");

        }
    }

    const handleConfirmReasignarExpediente = async () => {
        setModalOpen(true);
    }

    const handleReasignarExpediente = async () => {
        const token = getToken();
        console.log(carpeta)
        const data = { carpetaParentId: carpeta.idCarpeta };
        
        const response = await fetchReasignarExpediente(token, data);

        console.log(response);
        
    }

    const loadJuzgados = async () => {
        try {
            const token = getToken();
            const juzgados = await fetchJuzgadoAllByEstatusInactiveOrActive(token);
            setJuzgados(juzgados)

        } catch (error) {
            console.log("Error al obtener los Juzgados");
        }
    };

    return <>
        <Grid className="box-sombra">
            <Breadcrumbs istitulo="true" className="title2"></Breadcrumbs>
            <Grid container spacing={1} sx={{ marginTop: 1 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined">
                        <TextField
                            name="expediente"
                            label="Expediente"
                            variant="outlined"
                            fullWidth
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
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Juzgado"
                                name="juzgado"
                                variant="outlined"
                                error={!!errorMessages.juzgado}
                                helperText={errorMessages.juzgado}
                            />
                        )}
                    />

                </Grid>
            </Grid>

            <Grid container spacing={1} sx={{ marginTop: 2, marginBottom: 6 }} >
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

            {Object.keys(carpeta).length > 0 && (<>
                <Grid container spacing={1} sx={{ marginTop: 2 }}>
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography>Actor: </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={10}>
                        <Typography style={{ color: "gray" }}>
                            {carpeta.actor}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography>Demandado: </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={10}>
                        <Typography style={{ color: "gray" }}>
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
                                onClick={handleValidate}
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
                                onClick={handleConfirmReasignarExpediente}
                            >
                                Reasignar
                            </Button>
                        )}

                        {/* Alerta de estatus */}
                        {(carpeta.estadoJuzgado === "ACTIVE" || (carpeta.estadoJuzgado === "ACTIVE" && carpeta.estadoCarpeta !== "Archivo judicial")) && (
                            <Grid item xs={12} >
                                <Alert severity="warning">
                                    <AlertTitle>SIn acciones</AlertTitle>
                                    <Typography variant="body1">
                                        No es posible relizar ninguna acción de reasignación o reactivación para este expediente.
                                    </Typography>
                                </Alert>
                            </Grid>
                        )}
                    </Grid>
                </Grid>

            </>)}


        </Grid>

        <ConfirmationModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            onConfirm={handleReasignarExpediente}
            title={"Reasignación de expediente " + datosValidacion.expediente}
            message={"¿Realmente desea reasignar este expediente?"}
            confirmationButton={"Sí, reasignar"}
            closeButton="No, cancelar"
        />
    </>
}

export default ReasignacionExpediente;