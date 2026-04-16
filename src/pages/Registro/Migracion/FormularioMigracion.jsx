
import { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "@/components/Breadcrumb/breadcrumbs";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { Autocomplete, Button, FormControl, Grid2, TextField, Typography, Box, Divider } from "@mui/material";
import { getJuzgadosMigracion, migrarExpediente, searchExpediente } from "@/shared/services/formularioMigracionService";

const FormularioMigracion = () => {
    const [errorMessages, setErrorMessages] = useState({});
    const { showSnackbar } = useSnackbar();
    const [juzgados, setJuzgados] = useState([]);
    const sortedJuzgados = useMemo(
        () => [...juzgados].sort((a, b) => a.descripcion.localeCompare(b.descripcion)),
        [juzgados]
    );
    const [datosValidacion, setDatosValidacion] = useState({
        expediente: "",
        year: "",
        juzgado: ""
    });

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
            const data = {
                "expediente": datosValidacion.expediente,
                "year": datosValidacion.year,
                "juzgado": datosValidacion.juzgado
            }

            const expediente = await searchExpediente(data);

            showSnackbar("Carpeta encontrada con éxito", "success");
            setExisteRegistro(true);
            setActores(expediente.actores);
            setJuicios(expediente.juicios);
            setUbicacion(expediente.ubicaciones);

        } catch (error) {
            const errorMessage = error?.response?.data?.[0]?.message ?? "Error al obtener la carpeta";
            showSnackbar(errorMessage, "error");

        }
    }

    const loadJuzgados = async () => {
        try {

            const juzgados = await getJuzgadosMigracion();
            setJuzgados(juzgados)

            setDatosValidacion((prevstate) => ({
                ...prevstate,
                juzgado: juzgados[0].codigo
            }));

        } catch (error) {
            const errorMessage = error?.response?.data?.[0]?.message ?? "No se puede determinar la clave de su juzgado";
            showSnackbar(errorMessage, "error", "Ha ocurrido un error");
        }

    };

    const handleValidateMigracion = async () => {

        try {
            const payload = {
                expediente: datosValidacion.expediente,
                year: datosValidacion.year,
                juzgado: datosValidacion.juzgado
            }

            await migrarExpediente(payload);
            setExisteRegistro(false);
            setDatosValidacion((prevState) => ({
                ...prevState,
                expediente: "",
                year: "",
            }));
            showSnackbar("Expediente migrado");

        } catch (error) {
            console.log(error);
            if (error.status === 500) {
                showSnackbar("Error al migrar el expediente, contacte con soporte por favor.", "error");
            }


        }
    }

    return (
        <>
            <Box sx={{ mb: 2, px: 1 }}>
                <Breadcrumbs mode="title" className="title2"></Breadcrumbs>
            </Box>
            <Box className="card-form">
                <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Búsqueda de Expediente a Migrar
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Grid2 container spacing={2} sx={{ mt: 1 }}>
                    <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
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
                    </Grid2>

                    <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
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
                    </Grid2>

                    <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                        <Autocomplete
                            options={sortedJuzgados}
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
                        />


                    </Grid2>
                </Grid2>

                <Grid2 container spacing={2} sx={{ mt: 2, mb: 1 }}>
                    <Grid2 size={{ xs: 12 }}>
                        <Button
                            className='button-validation'
                            variant="contained"
                            color="primary"
                            onClick={handleValidate}
                        >
                            Validar
                        </Button>
                    </Grid2>
                </Grid2>
            </Box>

            {existeRegistro && (
                <Box className="card-form">
                    <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                        Detalles del Expediente
                    </Typography>
                    <Divider sx={{ mb: 3 }} />

                    <Grid2 container spacing={2} sx={{ mb: 3 }}>
                        {actores.map((a, index) => (
                            <Grid2 size={{ xs: 12, sm: 6 }} key={`${a.tipo}-${a.nombre}-${index}`}>
                                {a.tipo === "A" && (
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary">Actor</Typography>
                                        <Typography variant="body1" fontWeight="bold">{a.nombre}</Typography>
                                    </Box>
                                )}
                                {a.tipo === "D" && (
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary">Demandado</Typography>
                                        <Typography variant="body1" fontWeight="bold">{a.nombre}</Typography>
                                    </Box>
                                )}
                            </Grid2>
                        ))}

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" color="textSecondary">Juicio</Typography>
                            <Typography variant="body1" fontWeight="bold">{juicios.descripcion}</Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" color="textSecondary">Ubicación</Typography>
                            <Typography variant="body1" fontWeight="bold">{ubicacion.estado}</Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" color="textSecondary">Entregó</Typography>
                            <Typography variant="body1" fontWeight="bold">{ubicacion.entrego}</Typography>
                        </Grid2>

                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <Typography variant="subtitle2" color="textSecondary">Recibió</Typography>
                            <Typography variant="body1" fontWeight="bold">{ubicacion.recibio}</Typography>
                        </Grid2>
                    </Grid2>

                    <Button
                        className='button-validation'
                        variant="contained"
                        color="primary"
                        onClick={handleValidateMigracion}
                        sx={{ mt: 1 }}
                    >
                        Migrar expediente
                    </Button>
                </Box>
            )}
        </>
    );
}

export default FormularioMigracion;
