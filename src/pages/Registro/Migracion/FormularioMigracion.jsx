
import { useContext, useEffect, useState } from "react";
import keycloakConf from "../../../api/keycloakConf";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { Autocomplete, Button, Chip, FormControl, Grid, TextField, Typography } from "@mui/material";
import { getJuzgadosMigracion, migrarExpediente, searchExpediente } from "./formularioMigracionService";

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
    const [actores, setActores] = useState({});
    const [juicios, setJuicios] = useState({});
    const [ubicacion, setUbicacion] = useState({});
    const [existeRegistro, setExisteRegistro] = useState(false);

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
                "expediente": datosValidacion.expediente,
                "year": datosValidacion.year,
                "juzgado": datosValidacion.juzgado
            }

            const expediente = await searchExpediente(token, data);


            showSnackbar("Carpeta encontrada con éxito", "success");

            setExisteRegistro(true);
            setActores(expediente.actores);
            setJuicios(expediente.juicios);
            setUbicacion(expediente.ubicaciones);

        } catch (error) {


            const errorMessage = error.response.data[0].message;

            showSnackbar(errorMessage ? errorMessage : "Error al obtener la carpeta", "error");

        }
    }

    const loadJuzgados = async () => {
        try {
            const token = getToken();
            const juzgados = await getJuzgadosMigracion(token);
            setJuzgados(juzgados)

            setDatosValidacion((prevstate) => ({
                ...prevstate,
                juzgado: juzgados[0].codigo
            }));

        } catch (error) {
            const errorMessage = error.response.data[0].message;
            if (errorMessage) {
                showSnackbar(errorMessage ? errorMessage : "No se puede determinar la clave de su juzgado", "error", "Ha ocurrido un error")
            }
            console.log("Error al obtener los Juzgados");
        }

    };

    const handleValidateMigracion = async () => {

        try {
            const payload = {
                expediente: datosValidacion.expediente,
                year: datosValidacion.year,
                juzgado: datosValidacion.juzgado
            }

            const request = await migrarExpediente(getToken(), payload);
            setExisteRegistro(false);
            setDatosValidacion((prevState) => ({
                ...prevState,
                expediente: "",
                year: "",
            }));
            showSnackbar("Expediente migrado");

        } catch (error) {
            const errorMessage = error.response.data[0].message;
            showSnackbar(errorMessage ? errorMessage : "No fue posible migrar el expediente", "error", "Ha ocurrido un error");
            console.log(error);

        }





    }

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
                        disabled={juzgados.length === 1}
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
            {existeRegistro && (<>
                {actores.map((a, index) => (
                    <div key={index}>
                        {a.tipo === "A" && (<>
                            <Typography variant="h5">Actor</Typography>
                            <Typography variant="body3">Nombre: {a.nombre}</Typography>

                        </>)}
                        {a.tipo === "D" && (<>
                            <Typography variant="h5">Demandado</Typography>
                            <Typography variant="body3">Nombre: {a.nombre}</Typography>
                        </>)}
                    </div>
                ))}
                <br />
                <div>
                    <Typography variant="h5">Juicio</Typography>
                    <Typography variant="body3">{juicios.descripcion}</Typography>
                </div>

                <br />
                <div>
                    <Typography variant="h5">Ubicación</Typography>
                    <Typography variant="body3">{ubicacion.estado}</Typography>

                </div>
                 <br/>

                 <div>
                    <Typography variant="h5">Entrego</Typography>
                    <Typography variant="body3">{ubicacion.entrego}</Typography>

                </div>
                <br/>
                
                 <div>
                    <Typography variant="h5">Recibio</Typography>
                    <Typography variant="body3">{ubicacion.recibio}</Typography>

                </div>
                <br />

                <Button
                    className='button-validation'
                    variant="contained"
                    color="primary"
                    onClick={handleValidateMigracion}
                >
                    Migrar expediente
                </Button>
            </>)
            }


        </Grid>


    </>
}

export default FormularioMigracion;