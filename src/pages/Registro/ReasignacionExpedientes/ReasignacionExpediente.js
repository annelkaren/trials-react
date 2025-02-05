import { Alert, AlertTitle, Autocomplete, Box, Button, Divider, FormControl, Grid, Stack, TextField, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { fetchJuzgadosAutocomplete } from "../../../shared/services/JuzgadosService";
import keycloakConf from "../../../api/keycloakConf";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import { fetchCarpetaActorDemandado, fetchPersonasByCarpetaId } from "../../../shared/services/CarpetaService";
import { useToastAlertValidation } from "../../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import { useToastAlert } from "../../../components/Alert/ToastAlertSave/ToastAlertSave";

const ReasignacionExpediente = () => {
    const [errorMessages, setErrorMessages] = useState([]);
    const { showSnackbar } = useToastAlert();
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();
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

    const loadJuzgados = async () => {
        try {
            const token = getToken();
            const juzgados = await fetchJuzgadosAutocomplete(token, 0, 20);
            setJuzgados(juzgados)

            return


        } catch (error) {
            console.log("Error al obtener los Juzgados");
        }
    };

    return <>
        <Grid className="box-sombra">
            <Breadcrumbs istitulo="true" className="title2"></Breadcrumbs>
            <Grid container spacing={2} sx={{ marginTop: 1 }}>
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

                <Grid container spacing={2} sx={{ marginTop: 2, marginBottom: 6, marginLeft: 1 }} >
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
            </Grid>

            {Object.keys(carpeta).length > 0 && (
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

                    <Box sx={{ marginTop: 2, marginBottom: 2 }}>
                        <Divider />
                    </Box>
                    <Grid item xs={12} sm={6} md={6}>
                        <Alert severity="error">
                            <AlertTitle>Estatus del juzgado</AlertTitle>
                            {datosValidacion.juzgado.nombre + ' ' + carpeta.estadoJuzgado === 'ACTIVE' ? datosValidacion.juzgado.nombre + "Activo" : "Inactivo"}
                        </Alert>

                    </Grid>


                    <Grid container spacing={2} sx={{ marginTop: 2, marginBottom: 6, marginLeft: 1 }} >
                        <Grid item xs={12}>
                            <Button
                                className='button-validation'
                                variant="contained"
                                color="primary"
                                onClick={handleValidate}
                            >
                                Reactivar
                            </Button>
                        </Grid>

                        <Grid item xs={12}>
                            <Button

                                className='button-validation'
                                variant="contained"
                                color="primary"
                                onClick={handleValidate}
                            >
                                Reasignar
                            </Button>
                        </Grid>
                    </Grid>


                    <Stack direction="row" spacing={2} sx={{ marginTop: 2, marginBottom: 6, marginLeft: 1 }} >
                        <Button className='button-validation'
                            variant="contained"
                            color="primary" onClick={handleValidate}>
                            Reactivar
                        </Button>
                        <Button className='button-validation'
                            variant="contained"
                            color="primary" onClick={handleValidate}>
                            Reasignar
                        </Button>
                    </Stack>


                </Grid>
            )}


        </Grid>
    </>
}

export default ReasignacionExpediente;