
import { useContext, useEffect, useState } from "react";
import { fetchJuzgadoAllByEstatusInactiveOrActive } from "../../../shared/services/JuzgadosService";
import keycloakConf from "../../../api/keycloakConf";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import { fetchCarpetaActorDemandado } from "../../../shared/services/CarpetaService";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { Autocomplete, Button, FormControl, Grid, TextField } from "@mui/material";
import { getJuzgadosMigracion, searchExpediente } from "./formularioMigracionService";

const FormularioMigracion = () => {
    const [errorMessages, setErrorMessages] = useState([]);
    const { showSnackbar } = useSnackbar();
    const [modalOpen, setModalOpen] = useState(false);
    const [juzgados, setJuzgados] = useState([]);
    const { getToken } = useContext(keycloakConf);
    const [accion, setAccion] = useState();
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

        console.log(name);
        console.log(value);



        setDatosValidacion(prevData => ({
            ...prevData,
            [name]: value
        }));

    }

    const handleValidate = async () => {
        try {
            const token = getToken();
            const data = {
                "expediente": datosValidacion.expediente,
                "year": datosValidacion.year,
                "juzgado": datosValidacion.juzgado
            }

            console.log(data);
            

            const expediente = await searchExpediente(token, data);
            console.log(expediente);

            showSnackbar("Carpeta encontrada con éxito", "success");

        } catch (error) {
            console.log("Error al obtener la carpeta");
            showSnackbar("Error al obtener la carpeta", "error");

        }
    }

    const loadJuzgados = async () => {
        try {
            const token = getToken();
            const juzgados = await getJuzgadosMigracion(token);
            console.log(juzgados);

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
                        options={juzgados.sort((a, b) => a.descripcion.localeCompare(b.descripcion))}
                        getOptionLabel={(option) => option.descripcion || ''}
                        isOptionEqualToValue={(option, value) => option.codigo === value?.codigo}
                        value={juzgados.find(j => j.codigo === datosValidacion?.juzgado) || null}
                        onChange={(e, value) => {
                            handleChangeFieldsValidation({
                                target: {
                                    name: "juzgado",
                                    value: value?.codigo ?? null,
                                },
                            });
                        }}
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
                        getOptionKey={(option) => option.idJuzgado} // Este es solo si usas un lib personalizado; React lo maneja internamente en MUI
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

        </Grid>
    </>
}

export default FormularioMigracion;