import { Autocomplete, Box, Button, CircularProgress, FormControl, FormHelperText, FormLabel, Grid, TextField, ToggleButton, ToggleButtonGroup, Typography, Divider } from "@mui/material";
import Acciones from "../../../components/Acciones/Acciones";
import { useEffect, useState, useCallback, useRef } from "react";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { validateFields } from "../../../components/Alert/ValidationRequired/validationRequired";
import { onlyAlphaNumericSpace, onlyNumbers } from "../../../components/Caracteres/caracteresEspeciales";
import { fetchAllInstituciones } from "shared/services/institucionService";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import FormInstitucion from "../../Catalogos/Instituciones/Form/FormInstitucion";
import { generarFolio } from "shared/services/RegistroOficiosService";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchJuzgadosAutocomplete } from "shared/services/JuzgadosService";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useCarpetaSearch } from "../../../hooks/useCarpetaSearch";

const RegistroOficios = () => {
    const [instituciones, setInstituciones] = useState([]);
    const [loadingJuzgados, setLoadingJuzgados] = useState(false);
    const [loadingInstituciones, setLoadingInstituciones] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalOpenInstitucion, setModalOpenInstitucion] = useState(false);
    const [errors, setErrors] = useState({});
    const { showSnackbar } = useSnackbar();

    const { carpeta, setCarpeta, buscarCarpeta, resetCarpeta } = useCarpetaSearch(showSnackbar);
    const references = useRef(); //refierencias hacia las importaciones
    const [juzgados, setjuzgados] = useState([]);
    const location = useLocation();
    const navigate = useNavigate();
    const { item } = location.state || {};

    const [formdata, setFormData] = useState({
        tipoOficio: "",
        numeroExpediente: item?.expediente ? item.expediente.split("/")[0] : "",
        anioExpediente: item?.expediente ? item.expediente.split("/")[1] : "",
        institucionId: "",
        asunto: "",
        juzgado: "",
        fechaEmision: ""
    });

    const formatos = {
        'numeroExpediente': onlyNumbers,
        'anioExpediente': onlyNumbers,
        'asunto': onlyAlphaNumericSpace
    }

    useEffect(() => {
        loadInstituciones();
        loadJuzgados();

        todayDefault();
    }, []);


    const loadJuzgados = async () => {
        setLoadingJuzgados(true);
        const response = await fetchJuzgadosAutocomplete(0, 10, '', '').finally(() => setLoadingJuzgados(false));
        let tipoJuicio = "";

        setjuzgados(response);

        if (response.length === 1 || item) {
            handleJuzgadoChange('', response[0]);

            tipoJuicio = "jurisdiccional";
        } else {
            tipoJuicio = "administrativo";
        }

        setFormData((prevState) => ({
            ...prevState,
            tipoOficio: tipoJuicio
        }));

        if (item) { setCarpeta({ idCarpeta: item.carpetaId }) }

    }


    const todayDefault = () => {
        const today = new Date().toISOString().split('T')[0];
        setFormData((prevState) => ({
            ...prevState,
            fechaEmision: today
        }));
    }

    const limpiarFormulario = () => {
        setFormData((prevState) => ({
            ...prevState,
            numeroExpediente: "",
            anioExpediente: "",
            institucionId: "",
            asunto: "",
            fechaEmision: ""
        }));

        resetCarpeta();
    }

    const loadInstituciones = async () => {
        setLoadingInstituciones(true);
        try {
            let instituciones = await fetchAllInstituciones();
            setInstituciones(instituciones);
        } catch (error) {
            console.log("Error al obtener las instituciones");
        } finally {
            setLoadingInstituciones(false);
        }
    };

    const handleToggleChange = useCallback((event, newAlignment) => {

        if (newAlignment) {
            setFormData({
                ...formdata,
                tipoOficio: newAlignment
            });
            todayDefault();
        }

    }, [formdata]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name === "institucionId" && value === "otra") {
            setModalOpenInstitucion(true);
        }

        // Verificar si el campo es uno que necesita la función de limpieza
        const caracterValue = (formatos[name] || ((val) => val))(value);

        setFormData((prevState) => ({
            ...prevState,
            [name]: caracterValue,
        }));

        setErrors((prevErrors) => {
            const { [name]: _, ...rest } = prevErrors;
            return rest;
        });
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        if (!value || !value.trim()) {
            setErrors((prev) => ({ ...prev, [name]: "Este campo es requerido" }));
        }
    };

    const handlerSave = async () => {
        try {
            let dataSend = {
                institucionId: formdata.institucionId,
                fechaEmision: formdata.fechaEmision,
                asunto: formdata.asunto,
                carpetaId: carpeta.idCarpeta
            }

            let response = await generarFolio(dataSend);
            showSnackbar('Oficio generado con éxito con el número ' + response, 'success', '¡Excelente!');
            item ? navigate('/api/bandeja/expediente', {
                state: {
                    carpetaId: item?.carpetaId,
                    tabnav: 1,
                    from: location.pathname
                }
            }) : limpiarFormulario();
        } catch (error) {

        }
    };

    const handlerCancel = () => {
        // Implementar la lógica para cancelar
        item ? navigate('/api/bandeja/expediente', {
            state: {
                carpetaId: item?.carpetaId,
                tabnav: 1,
                from: location.pathname
            }
        }) : navigate('/api/bandeja/oficios');
    };

    const handleValidate = async (imprimirMensaje = true) => {
        let rulesExpediente = {
            numeroExpediente: { required: true },
            anioExpediente: { required: true },
            juzgado: { required: true }
        }

        const errores = validateFields(formdata, rulesExpediente, showSnackbar);
        setErrors(errores);

        if (Object.keys(errores).length === 0) {
            const result = await buscarCarpeta(
                {
                    numExpediente: formdata.numeroExpediente,
                    year: formdata.anioExpediente,
                    idJuzgado: formdata.juzgado.id,
                },
                { silent: !imprimirMensaje }
            );
            if (result && imprimirMensaje) {
                todayDefault();
            }
        }
    }

    const validacionCampos = () => {
        let rules = {
            tipoOficio: { required: true },
            numeroExpediente: { required: formdata.tipoOficio === "jurisdiccional" },
            anioExpediente: { required: formdata.tipoOficio === "jurisdiccional" },
            institucionId: { required: true },
            asunto: { required: true },
            fechaEmision: { required: true }
        }

        let validationErrors = validateFields(formdata, rules, showSnackbar);

        if (formdata.institucionId === "otra") {
            validationErrors.institucionId = "Seleccione una opción correcta"
        }

        setErrors(validationErrors);
        if (Object.keys(validationErrors).length === 0) {
            setErrors({});
            if (formdata.tipoOficio === "jurisdiccional") {
                handleValidate(false);
                handlerSave();
            } else {
                handlerSave();
            }

        }
    }

    const handleJuzgadoChange = (event, newValue) => {
        setFormData(prevFormData => ({
            ...prevFormData,
            juzgado: newValue
        }));
    };

    const handleCerrar = () => {
        //Aplicamos logica para ver si tiene información ingresada, de ser asi mandamos un modal advirtiendo.
        let informacionVacia = true;
        for (const key of Object.keys(formdata)) {
            if (key !== 'tipoOficio' && formdata[key] !== "") {
                informacionVacia = false;
            }
        }

        if (informacionVacia) {
            //evaluamos si la solicitud viene de la vista del expediente, de ser asi navegamos a esa vista si no nos dirigimos a oficios

            item ? navigate('/api/bandeja/expediente', {
                state: {
                    carpetaId: item?.carpetaId,
                    tabnav: 1,
                    from: location.pathname
                }
            }) : navigate('/api/bandeja/oficios');
        } else {
            setModalOpen(true);
        }
    }

    return (
        <>
            <Acciones accion1={validacionCampos} accion2={handleCerrar} />

            <Box className="card-form" sx={{ mt: 2 }}>
                <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Creación de oficios
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Grid container spacing={2}>

                    <Grid item xs={12} sm={12} mb={2}>
                        <FormControl component="fieldset" fullWidth error={!!errors.tipoOficio}>
                            {juzgados.length < 2 && (
                                <FormLabel component="legend" sx={{ mb: 1 }}>
                                    <Typography variant="body1" fontWeight="bold">Tipo de oficio:</Typography>
                                </FormLabel>
                            )}
                            <ToggleButtonGroup
                                color="primary"
                                value={formdata.tipoOficio}
                                exclusive
                                onChange={handleToggleChange}
                                aria-label="Tipo de oficio"
                                sx={{
                                    '& .MuiToggleButton-root.Mui-selected': {
                                        backgroundColor: 'var(--primary-gold)',
                                        color: '#fff',
                                        fontWeight: 'bold',
                                        borderColor: 'var(--primary-gold)',
                                        '&:hover': { backgroundColor: 'var(--primary-gold)', filter: 'brightness(0.92)' },
                                    },
                                }}
                            >
                                {juzgados.length < 2 && (
                                    <ToggleButton value="jurisdiccional">Jurisdiccional</ToggleButton>
                                )}
                                {!item && (
                                    <ToggleButton value="administrativo">Administrativo</ToggleButton>
                                )
                                }

                            </ToggleButtonGroup>
                            {errors.tipoOficio && <FormHelperText>{errors.tipoOficio}</FormHelperText>}
                        </FormControl>
                    </Grid>

                    {formdata.tipoOficio === "jurisdiccional" && (
                        <>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Número de expediente"
                                    variant="outlined"
                                    name="numeroExpediente"
                                    required
                                    value={formdata.numeroExpediente}
                                    onChange={handleInputChange}
                                    disabled={formdata.tipoOficio === "administrativo" || item}
                                    fullWidth
                                    error={!!errors.numeroExpediente}
                                    helperText={errors.numeroExpediente}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Año de expediente"
                                    variant="outlined"
                                    name="anioExpediente"
                                    required
                                    inputProps={{
                                        maxLength: 4,
                                    }}
                                    value={formdata.anioExpediente}
                                    onChange={handleInputChange}
                                    disabled={formdata.tipoOficio === "administrativo" || item}
                                    fullWidth
                                    error={!!errors.anioExpediente}
                                    helperText={errors.anioExpediente}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Autocomplete
                                    options={juzgados.sort((a, b) => a.materia.localeCompare(b.materia))}
                                    getOptionLabel={(option) => option.nombre}
                                    groupBy={(option) => option.materia}
                                    value={formdata?.juzgado || null}
                                    onChange={handleJuzgadoChange}
                                    disabled={juzgados.length === 1}
                                    loading={loadingJuzgados}
                                    loadingText="Cargando juzgados..."
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Juzgado"
                                            variant="outlined"
                                            required
                                            error={!!errors.juzgado}
                                            helperText={errors.juzgado}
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


                            <Grid item xs={12} mb={4}>
                                <Button
                                    className='button-validation'
                                    variant="contained"
                                    color="primary"
                                    onClick={handleValidate}
                                    disabled={item}
                                >
                                    Validar
                                </Button>
                            </Grid>
                        </>
                    )}

                </Grid>
            </Box>

            {(formdata.tipoOficio === "administrativo" || (formdata.tipoOficio === "jurisdiccional" && carpeta !== null)) && (
                <Box className="card-form">
                    <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                        Destino y Contenido del Oficio
                    </Typography>
                    <Divider sx={{ mb: 3 }} />
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={8}>
                            <Autocomplete
                                options={
                                    [...instituciones, { id: 'otra', nombre: 'Registrar nueva' }].filter(
                                        (option, index, self) =>
                                            index === self.findIndex((o) => o.id === option.id)
                                    )
                                }
                                getOptionLabel={(option) => option.nombre}
                                value={
                                    instituciones.find((institucion) => institucion.id === formdata.institucionId) || null
                                }
                                onChange={(event, newValue) => {
                                    handleInputChange({
                                        target: {
                                            name: 'institucionId',
                                            value: newValue ? newValue.id : ''
                                        }
                                    });
                                }}
                                filterOptions={(options, state) => {
                                    const filtered = options.filter((option) =>
                                        option.nombre.toLowerCase().includes(state.inputValue.toLowerCase())
                                    );

                                    if (!filtered.some((option) => option.id === 'otra')) {
                                        filtered.unshift({ id: 'otra', nombre: 'Registrar nueva' });
                                    }
                                    return filtered;
                                }}
                                loading={loadingInstituciones}
                                loadingText="Cargando dependencias..."
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Dependencia destinataria"
                                        variant="outlined"
                                        required
                                        error={!!errors.institucionId}
                                        helperText={errors.institucionId}
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {loadingInstituciones ? <CircularProgress size={18} /> : null}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                            />


                        </Grid>

                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Fecha de emisión"
                                type="date"
                                name="fechaEmision"
                                required
                                value={formdata.fechaEmision}
                                onChange={handleInputChange}
                                onBlur={handleBlur}
                                InputLabelProps={{
                                    shrink: true,
                                }}
                                error={!!errors.fechaEmision}
                                helperText={errors.fechaEmision}
                                fullWidth
                            />
                        </Grid>

                        <Grid item xs={12} >
                            <TextField
                                label="Asunto"
                                name="asunto"
                                required
                                fullWidth
                                variant="outlined"
                                value={formdata.asunto}
                                onChange={handleInputChange}
                                onBlur={handleBlur}
                                error={!!errors.asunto}
                                helperText={
                                    <Box display="flex" justifyContent="space-between">
                                        <span>{errors.asunto}</span>
                                        <span>{`${formdata.asunto.length}/150 caracteres`}</span>
                                    </Box>
                                }
                                inputProps={{ maxLength: 150 }}
                            />
                        </Grid>
                    </Grid>
                </Box>
            )}

            {  /*  Seccion de modales */}
            <ConfirmationDialog
                open={modalOpenInstitucion}
                onClose={() => setModalOpenInstitucion(false)}

                onConfirm={() => { references.current?.guardar() }}
                title="Agregar institución"
                message={
                    <FormInstitucion

                        onCancel={async () => {
                            await loadInstituciones();
                            setModalOpenInstitucion(false);

                        }
                        }
                        activeTitle={false}
                        ref={(el) => { references.current = el; }}
                    />
                }
                btnLeft="Cerrar"
                btnRight="Guardar"
                widthGeneric="90%"
                autoClose={false}
            ></ConfirmationDialog>


            <ConfirmationModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onConfirm={handlerCancel}
                title="¿Salir sin generar oficio?"
                message="Se perderán los datos del oficio"
                confirmationButton="Sí, salir"
                closeButton="No, cancelar"
            />
        </>
    );
};

export default RegistroOficios;
