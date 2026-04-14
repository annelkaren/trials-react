import React, { useEffect, useState } from "react";
import { TextField, Button, MenuItem, Select, FormControl, InputLabel, Grid, Typography, Divider, FormHelperText, Autocomplete, Box } from "@mui/material";
import { validateFields } from "../../../../components/Alert/ValidationRequired/validationRequired";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import { fetchCarpetaActorDemandado } from "../../../../shared/services/CarpetaService";
import { fetchJuzgadosAutocomplete } from "../../../../shared/services/JuzgadosService";
import Acciones from "../../../../components/Acciones/Acciones";
import { createAudiencia, getAgendaSala, getSalasAll, getTipoAudiencias } from "../../../../shared/services/BandejaAudienciasService";
import { useLocation, useNavigate } from "react-router-dom";
import { validateDisponibilidadSala } from "../../../../shared/services/BandejaAudienciasService";
import CalendarComponent from "../../../../components/Calendario/calendario";
import { checkDiaInhabil } from "../../../../shared/services/BandejaAudienciasService";
import Breadcrumbs from "../../../../components/Breadcrumb/breadcrumbs";
import { getAudienciaProgramada } from "shared/services/AudienciasService";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { TimePicker } from "@mui/x-date-pickers";



const FormularioAudiencia = () => {
    const { showSnackbar } = useSnackbar();
    const [errorMessages, setErrorMessages] = useState({});
    const [juzgados, setJuzgados] = useState([]);
    const [salas, setSalas] = useState([]);
    const [audiencias, setTipoAudiencias] = useState([]);
    const location = useLocation();
    const navigate = useNavigate();
    const { item } = location.state || {};
    const returnFrom = location.state?.from || "/api/bandeja/audiencias";
    const [conflict, setConflict] = useState(false);

    const [events, setEvents] = useState([]);

    const [formData, setFormData] = useState({
        expediente: "",
        year: "",
        juzgado: "",
        tipo: "",
        sala: "",
        fecha: null,
        hora: null,
        duracion: "",
        descripcion: "",
    });

    const duraciones = [
        { id: 30, label: "30 minutos" },
        { id: 60, label: "1 hora" },
        { id: 90, label: "1 hora y 30 minutos" },
        { id: 120, label: "2 horas" },
        { id: 150, label: "2 horas y 30 minutos" },
        { id: 180, label: "3 horas" },
        { id: 210, label: "3 horas y 30 minutos" },
        { id: 240, label: "4 horas" },
        { id: 270, label: "4 horas y 30 minutos" },
        { id: 300, label: "5 horas" }
    ];


    const [carpeta, setCarpeta] = useState({
        idCarpeta: 0,
        actor: '',
        demandado: ''
    });

    useEffect(() => {
        loadDataJuzgados();
        loadDataTipoAudiencias();
        loadDataSalas();
    }, [])

    useEffect(() => {
        if (juzgados.length === 1 && item && !formData.juzgado) { asignarData(); }
        if (item && formData.juzgado && formData.expediente && formData.year) { handleValidate(false); }
    }, [juzgados, formData.juzgado]);

    useEffect(() => {
        if (!formData.sala || !formData.fecha || !formData.hora || !formData.duracion) return;

        let cancelled = false;

        validateDisponibilidadSala(formData.sala, formData.fecha, formData.hora, formData.duracion)
            .then((response) => {
                if (cancelled) return;
                if (response.error || response.conflict) {
                    setConflict(true);
                    showSnackbar("Audiencia en conflicto: ajuste la fecha/hora de la audiencia", "error");
                } else {
                    setConflict(false);
                }
            })
            .catch((error) => {
                if (cancelled) return;
                console.error("Error al validar disponibilidad de la sala:", error);
                showSnackbar("Hubo un problema al validar la disponibilidad de la sala", "error");
                setConflict(true);
            });

        return () => { cancelled = true; };
    }, [formData.sala, formData.fecha, formData.hora, formData.duracion]);

    useEffect(() => {
        const today = new Date().toISOString().split("T")[0];
        setFormData(prevFormData => ({
            ...prevFormData,
            fecha: today,
        }));
    }, []);

    useEffect(() => {
        const defaultTime = "08:00:00";
        setFormData(prevFormData => ({
            ...prevFormData,
            hora: defaultTime,
        }));
    }, []);

    const getAgenda = async (salaId) => {
        const response = await getAgendaSala(salaId);
        const events = response.map((item) => ({
            start: new Date(item.horaInicio),
            end: new Date(item.horaFin),
            title: item.titulo
        }));

        setEvents(events);
    };

    const asignarData = () => {
        if (item) {
            let arrayExpediente = item.expediente.split("/");

            setFormData(prevData => ({
                ...prevData,
                expediente: arrayExpediente[0],
                year: arrayExpediente[1],
                juzgado: juzgados[0]
            }));
        }
    }

    // Carga para selects de juzgados:
    const loadDataJuzgados = async () => {
        try {
            const response = await fetchJuzgadosAutocomplete(0, 10, '', '');
            setJuzgados(response);
        } catch (error) {
            // error silenciado
        }
    }

    // Carga para tipo de audiencias:
    const loadDataTipoAudiencias = async () => {
        try {
            const response = await getTipoAudiencias();
            setTipoAudiencias(response);

        } catch (error) {
            // error silenciado
        }
    }

    // Carga de salas:
    const loadDataSalas = async () => {
        try {
            const response = await getSalasAll();
            setSalas(response);
        } catch (error) {
            // error silenciado
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));

        if (name === "sala") {
            getAgenda(value);
        }
    };

    const handleJuzgadoChange = (event, newValue) => {
        setFormData(prevFormData => ({
            ...prevFormData,
            juzgado: newValue
        }));
    };

    const handleValidate = async (imprimirMensaje = true) => {
        let rulesExpediente = {
            expediente: { required: true },
            year: { required: true },
            juzgado: { required: true }
        }

        const errores = validateFields(formData, rulesExpediente, showSnackbar);

        setErrorMessages(errores);

        if (Object.keys(errores).length === 0) {
            const data = {
                "numExpediente": formData.expediente,
                "year": formData.year,
                "idJuzgado": formData.juzgado.id
            }

            try {
                const response = await fetchCarpetaActorDemandado(data)


                if (imprimirMensaje) {
                    showSnackbar("Expediente encontrado", "success", "Validación exitosa");
                }

                const audienciaProgramada = await getAudienciaProgramada(response.idCarpeta);

                if (audienciaProgramada.length > 0) {
                    const audiencia = audienciaProgramada[0];
                    const texto = `Fecha: ${new Date(audiencia.fechaAudiencia).toLocaleDateString()}  ${new Date(audiencia.fechaAudiencia).toLocaleTimeString()}\nJuez: ${audiencia.juez}
                    Tipo audiencia: ${audiencia.tipoAudiencia}`;

                    showSnackbar(texto, 'error', 'Error, ya existe una audiencia programada');
                    setCarpeta({ idCarpeta: 0, actor: '', demandado: '' });
                    return;
                }

                setCarpeta({
                    idCarpeta: response.idCarpeta,
                    actor: response.actor,
                    demandado: response.demandado
                });

            } catch (error) {
                setCarpeta({ idCarpeta: 0, actor: '', demandado: '' });
                showSnackbar('Expediente inexistente.', 'error', 'Error en la validación');
            }
        }
    }

    const handleCancel = () => {
        item ? navigate('/api/bandeja/expediente', {
            state: {
                carpetaId: item?.carpetaId || item?.idCarpeta,
                tabnav: 3,
                from: returnFrom
            }
        }) : navigate('/api/bandeja/audiencias');
    }

    const validarDiaInhabil = async (fecha, juzgadoId) => {
        try {
            const response = await checkDiaInhabil(fecha, juzgadoId);
            if (response) {
                showSnackbar("El día seleccionado es un día inhabil, por favor elija otra fecha.", "error");
                return true;
            }
            return false;
        } catch (error) {
            console.error("Error al verificar el día inhabil:", error);
        }
    };

    const handleCreateAudiencia = async () => {
        let rules = {
            expediente: { required: true },
            year: { required: true },
            juzgado: { required: true },
            tipo: { required: true },
            sala: { required: true },
            fecha: { required: true },
            hora: { required: true },
            duracion: { required: true }
        }



        const errores = validateFields(formData, rules, showSnackbar);
        const isDiaInhabil = await validarDiaInhabil(formData.fecha, formData.juzgado.id);

        if (isDiaInhabil) {
            showSnackbar("El día seleccionado es inhabil. Por favor elija otro día.", "error");
            return;
        }

        const today = new Date();
        const todayStr = today.toISOString().split("T")[0];
        if (formData.fecha === todayStr && formData.hora) {
            const [h, m] = formData.hora.split(":").map(Number);
            const selectedTime = new Date();
            selectedTime.setHours(h, m, 0, 0);
            if (selectedTime <= today) {
                showSnackbar("No se puede programar una audiencia en un horario que ya pasó. Seleccione una hora válida para hoy.", "error");
                return;
            }
        }

        if (conflict) {
            showSnackbar("No se puede guardar la audiencia debido a un conflicto en la fecha y hora. Horarios traslapados.", "error");
            return;
        }

        setErrorMessages(errores);
        if (Object.keys(errores).length === 0) {
            const dataSend = {
                carpetaId: carpeta.idCarpeta,
                tipoAudiencia: formData.tipo,
                salaId: formData.sala,
                fecha: formData.fecha,
                hora: formData.hora,
                duracion: formData.duracion,
                descripcion: formData.descripcion
            }
            try {

                const response = await createAudiencia(dataSend);
                if (response.audienciaId) {
                    showSnackbar("Audiencia creada exitosamente.", "success", "Audiencia creada");
                    handleCancel();
                }

            } catch (error) {
                showSnackbar('Ocurrio un error.', 'error', 'Error en la creación de la audiencia.');
            }

        }
    }

    const handleSalaClick = () => {
        if (salas.length === 0) {
            showSnackbar("Debe existir una sala asociada al juzgado de la persona logueada", "error");
        }
    };


    return (
        <>
            <Acciones accion1={handleCreateAudiencia} accion2={handleCancel} textoBoton1="Guardar" />
            <Grid className="box-sombra">
                <Breadcrumbs mode="title" className="title2" />
                <Grid container spacing={3} sx={{ marginTop: 2, marginBottom: 4 }}>
                    {/* Primera mitad - Formulario */}
                    <Grid item xs={12} sm={12} md={12} lg={6} xl={6} sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                        { /* TARJETA: Datos Base del Expediente */}
                        <Box className="card-form" sx={{ mt: 0 }}>
                            <Box sx={{ mb: 2 }}>
                                <Typography
                                    variant="h6"
                                    className="text-primary"
                                    sx={{ fontWeight: 700, letterSpacing: 0.5 }}
                                >
                                    Búsqueda de Expediente
                                </Typography>
                                <Divider sx={{ mt: 1.5 }} />
                            </Box>

                            <Grid container spacing={2} sx={{ gap: 0 }}>
                                <Grid item xs={12} sm={12} md={6} lg={4}>
                                    <FormControl fullWidth variant="outlined">
                                        <TextField
                                            name="expediente"
                                            label="Expediente"
                                            variant="outlined"
                                            fullWidth
                                            value={formData?.expediente || ''}
                                            disabled={item != null}
                                            onChange={handleChange}
                                            error={!!errorMessages.expediente}
                                            helperText={item != null ? "Pre-cargado desde el expediente seleccionado." : errorMessages.expediente}
                                            onInput={(e) => {
                                                e.target.value = e.target.value.replace(/[^0-9a-zA-Z]/g, '');
                                            }}
                                        />
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} sm={12} md={6} lg={4}>
                                    <FormControl fullWidth variant="outlined">
                                        <TextField
                                            name="year"
                                            label="Año"
                                            variant="outlined"
                                            disabled={item != null}
                                            fullWidth
                                            value={formData?.year || ''}
                                            onChange={handleChange}
                                            error={!!errorMessages.year}
                                            helperText={item != null ? "Pre-cargado desde el expediente seleccionado." : errorMessages.year}
                                            onInput={(e) => {
                                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                                            }}
                                            inputProps={{ maxLength: 4 }}
                                        />
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} sm={12} md={12} lg={4}>
                                    <Autocomplete
                                        options={juzgados.sort((a, b) => a.materia.localeCompare(b.materia))}
                                        getOptionLabel={(option) => option.nombre || ''}
                                        groupBy={(option) => option.materia}
                                        disabled={item != null}
                                        value={formData?.juzgado || null}
                                        onChange={handleJuzgadoChange}
                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Juzgado"
                                                variant="outlined"
                                                error={!!errorMessages.juzgado}
                                                helperText={item != null ? "Pre-cargado desde el expediente seleccionado." : errorMessages.juzgado}
                                            />
                                        )}
                                    />
                                </Grid>

                                { /* Botón de validación */}
                                <Grid item xs={12} sm={12} md={12} lg={12} sx={{ mt: 2 }}>
                                    <Button
                                        variant="contained"
                                        className='button-validation'
                                        disabled={item}
                                        onClick={handleValidate}
                                        fullWidth
                                    >
                                        Validar Expediente
                                    </Button>
                                </Grid>
                            </Grid>
                        </Box>

                        { /* TARJETA: Partes Involucradas - SIEMPRE VISIBLE */}
                        <Box
                            className="card-form"
                            sx={{
                                mt: 4,
                                opacity: carpeta.idCarpeta !== 0 ? 1 : 0.6,
                                transition: 'opacity 0.3s ease',
                                pointerEvents: carpeta.idCarpeta !== 0 ? 'auto' : 'none'
                            }}
                        >
                            <Box sx={{ mb: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography
                                        variant="h6"
                                        className="text-primary"
                                        sx={{ fontWeight: 700, letterSpacing: 0.5 }}
                                    >
                                        Partes Involucradas
                                    </Typography>
                                    {carpeta.idCarpeta === 0 && (
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                backgroundColor: 'rgba(212,175,55,0.2)',
                                                color: 'var(--primary-gold)',
                                                px: 1.5,
                                                py: 0.5,
                                                borderRadius: '4px',
                                                fontWeight: 600,
                                                fontSize: '11px'
                                            }}
                                        >
                                            Validar expediente primero
                                        </Typography>
                                    )}
                                </Box>
                                <Divider sx={{ mt: 1.5 }} />
                            </Box>

                            {carpeta.idCarpeta !== 0 ? (
                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <Typography variant="subtitle2" sx={{ color: 'var(--color-text-secondary)', mb: 0.5, fontWeight: 600 }}>
                                            Actor
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>
                                            {carpeta.actor}
                                        </Typography>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <Typography variant="subtitle2" sx={{ color: 'var(--color-text-secondary)', mb: 0.5, fontWeight: 600 }}>
                                            Demandado
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>
                                            {carpeta.demandado}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            ) : (
                                <Box sx={{ py: 4, textAlign: 'center' }}>
                                    <Typography variant="body2" sx={{ color: 'var(--color-text-secondary)' }}>
                                        Los datos se mostrarán aquí después de validar el expediente
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        { /* Resto del formulario CONDICIONAL */}
                        {carpeta.idCarpeta !== 0 && (
                            <>


                                { /* TARJETA: Configuración de Audiencia */}
                                <Box className="card-form" sx={{ mt: 4 }}>
                                    <Box sx={{ mb: 2 }}>
                                        <Typography
                                            variant="h6"
                                            className="text-primary"
                                            sx={{ fontWeight: 700, letterSpacing: 0.5 }}
                                        >
                                            Configuración de la Audiencia
                                        </Typography>
                                        <Divider sx={{ mt: 1.5 }} />
                                    </Box>

                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={12} md={6}>
                                            <Autocomplete
                                                options={audiencias}
                                                getOptionLabel={(option) => option.nombre || ""}
                                                value={audiencias.find((a) => a.id === formData.tipo) || null}
                                                onChange={(event, newValue) => {
                                                    setFormData((prevData) => ({
                                                        ...prevData,
                                                        tipo: newValue ? newValue.id : "",
                                                    }));
                                                }}
                                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label="Tipo de Audiencia"
                                                        variant="outlined"
                                                        error={!!errorMessages.tipo}
                                                        helperText={errorMessages.tipo}
                                                    />
                                                )}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={12} md={6}>
                                            <FormControl fullWidth error={!!errorMessages.sala}>
                                                <InputLabel id="select-sala-label">Sala</InputLabel>
                                                <Select
                                                    name="sala"
                                                    labelId="select-sala-label"
                                                    value={formData.sala || ""}
                                                    onChange={handleChange}
                                                    label="Sala"
                                                    onClick={handleSalaClick}
                                                >
                                                    {salas.map(item => (
                                                        <MenuItem key={item.id} value={item.id}>
                                                            {item.nombre}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                                <FormHelperText>{errorMessages["sala"] || ''}</FormHelperText>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                </Box>

                                { /* TARJETA: Fecha, Hora y Duración */}
                                <Box className="card-form" sx={{ mt: 4 }}>
                                    <Box sx={{ mb: 2 }}>
                                        <Typography
                                            variant="h6"
                                            className="text-primary"
                                            sx={{ fontWeight: 700, letterSpacing: 0.5 }}
                                        >
                                            Programación de la Audiencia
                                        </Typography>
                                        <Divider sx={{ mt: 1.5 }} />
                                    </Box>

                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={12} md={4}>
                                            <FormControl fullWidth error={!!errorMessages.fecha}>
                                                <TextField
                                                    name="fecha"
                                                    type="date"
                                                    label="Fecha"
                                                    variant="outlined"
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}
                                                    value={formData.fecha || ""}
                                                    onChange={handleChange}
                                                    error={!!errorMessages.fecha}
                                                    inputProps={{
                                                        min: new Date().toISOString().split("T")[0]
                                                    }}
                                                />
                                                <FormHelperText>{errorMessages["fecha"] || ''}</FormHelperText>
                                            </FormControl>
                                        </Grid>

                                        <Grid item xs={12} sm={12} md={4}>
                                            <FormControl fullWidth error={!!errorMessages.hora}>
                                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                    <TimePicker
                                                        label="Hora"
                                                        minutesStep={30}
                                                        value={formData.hora ? dayjs(formData.hora, "HH:mm") : null}
                                                        onChange={(v) =>
                                                            setFormData((p) => ({ ...p, hora: v ? v.format("HH:mm") : "" }))
                                                        }
                                                        minTime={
                                                            formData.fecha === new Date().toISOString().split("T")[0]
                                                                ? dayjs()
                                                                : dayjs().hour(0).minute(0)
                                                        }
                                                        slotProps={{
                                                            textField: {
                                                                fullWidth: true,
                                                                error: !!errorMessages.hora,
                                                                helperText: errorMessages.hora || "",
                                                            },
                                                        }}
                                                    />
                                                </LocalizationProvider>
                                            </FormControl>
                                        </Grid>

                                        <Grid item xs={12} sm={12} md={4}>
                                            <FormControl fullWidth error={!!errorMessages.duracion}>
                                                <InputLabel id="select-duracion-label">Duración estimada</InputLabel>
                                                <Select
                                                    name="duracion"
                                                    labelId="select-duracion-label"
                                                    value={formData.duracion || ""}
                                                    onChange={handleChange}
                                                    label="Duración estimada"
                                                >
                                                    {duraciones.map(item => (
                                                        <MenuItem key={item.id} value={item.id}>
                                                            {item.label}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                                <FormHelperText>{errorMessages["duracion"] || ''}</FormHelperText>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                </Box>

                                { /* TARJETA: Descripción y Notas */}
                                <Box className="card-form" sx={{ mt: 4 }}>
                                    <Box sx={{ mb: 2 }}>
                                        <Typography
                                            variant="h6"
                                            className="text-primary"
                                            sx={{ fontWeight: 700, letterSpacing: 0.5 }}
                                        >
                                            Descripción y Notas
                                        </Typography>
                                        <Divider sx={{ mt: 1.5 }} />
                                    </Box>

                                    <Grid container spacing={2}>
                                        <Grid item xs={12}>
                                            <TextField
                                                name="descripcion"
                                                multiline
                                                rows={4}
                                                label="Notas adicionales (Opcional)"
                                                placeholder="Añade observaciones relevantes sobre esta audiencia..."
                                                variant="outlined"
                                                fullWidth
                                                error={!!errorMessages.descripcion}
                                                helperText={errorMessages.descripcion || ""}
                                                value={formData.descripcion || ""}
                                                onChange={handleChange}
                                            />
                                        </Grid>
                                    </Grid>
                                </Box>
                            </>
                        )}

                    </Grid>

                    {/* Segunda mitad - Calendario */}
                    <Grid item xs={12} sm={12} md={12} lg={6} xl={6} sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                        {formData.sala ? (
                            <Box sx={{ mt: 0 }}>
                                <Box sx={{ mb: 2 }}>
                                    <Typography
                                        variant="h6"
                                        className="text-primary"
                                        sx={{ fontWeight: 700, letterSpacing: 0.5 }}
                                    >
                                        Disponibilidad de la Sala
                                    </Typography>
                                    <Divider sx={{ mt: 1.5 }} />
                                </Box>
                                <Box
                                    sx={{
                                        p: 3,
                                        borderRadius: '12px',
                                        backgroundColor: 'rgba(255,255,255,0.02)',
                                        border: '1px solid rgba(212,175,55,0.1)',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        '&:hover': {
                                            borderColor: 'rgba(212,175,55,0.2)',
                                            boxShadow: '0 2px 8px rgba(212,175,55,0.05)'
                                        }
                                    }}
                                >
                                    <CalendarComponent events={events} />
                                </Box>
                            </Box>
                        ) : (
                            <Box
                                className="card-form"
                                sx={{
                                    mt: 0,
                                    minHeight: '400px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    textAlign: 'center',
                                    flexDirection: 'column',
                                    gap: 2
                                }}
                            >
                                <Box
                                    sx={{
                                        width: '64px',
                                        height: '64px',
                                        borderRadius: '50%',
                                        backgroundColor: 'rgba(212,175,55,0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontSize: '32px',
                                            color: 'var(--primary-gold)'
                                        }}
                                    >
                                        📅
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography
                                        variant="subtitle1"
                                        sx={{ fontWeight: 600, mb: 1 }}
                                    >
                                        Selecciona una Sala
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        sx={{ color: 'var(--color-text-secondary)' }}
                                    >
                                        Elige una sala para visualizar el calendario de disponibilidad y evitar conflictos de horario
                                    </Typography>
                                </Box>
                            </Box>
                        )}
                    </Grid>
                </Grid>
            </Grid>
        </>);
};

export default FormularioAudiencia;
