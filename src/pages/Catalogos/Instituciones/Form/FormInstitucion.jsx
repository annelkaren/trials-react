import { Checkbox, FormControl, FormControlLabel, FormHelperText, Grid, InputLabel, MenuItem, Select, TextField } from "@mui/material"
import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { fetchEstados, fetchMunicipiosByEstadoId } from "@/shared/services/EstadosService";
import { validateFields } from "@/components/Alert/ValidationRequired/validationRequired";
import { create, fetchById, update } from "@/shared/services/institucionService";
import Acciones from "@/components/Acciones/Acciones";
import Breadcrumbs from "@/components/Breadcrumb/breadcrumbs";
import { formatPhoneCelNumbers } from "@/shared/Util";

const createDefaultFormData = () => ({
    id: '',
    nombre: '',
    estado: 'ACTIVE',
    telefono: '',
    extension: '',
    tipoInstitucion: '',
    domicilio: {
        id: '',
        calle: '',
        exterior: '',
        interior: '',
        idEstado: '',
        municipio: '',
        localidad: '',
        colonia: '',
        codigoPostal: '',
        estadoRepublica: '',
        referencia: '',
    }
});

const normalizeInstitutionData = (institucion = {}) => {
    const domicilio = institucion.domicilio || {};

    return {
        ...createDefaultFormData(),
        ...institucion,
        estado: institucion.estado ?? 'ACTIVE',
        telefono: institucion.telefono ?? '',
        extension: institucion.extension ?? '',
        tipoInstitucion: institucion.tipoInstitucion ?? '',
        domicilio: {
            ...createDefaultFormData().domicilio,
            ...domicilio,
            id: domicilio.id ?? '',
            calle: domicilio.calle ?? '',
            exterior: domicilio.exterior ?? '',
            interior: domicilio.interior ?? '',
            idEstado: domicilio.idEstado ?? '',
            municipio: domicilio.municipio ?? '',
            localidad: domicilio.localidad ?? '',
            colonia: domicilio.colonia ?? '',
            codigoPostal: domicilio.codigoPostal ?? '',
            estadoRepublica: domicilio.estadoRepublica ?? '',
            referencia: domicilio.referencia ?? '',
        }
    };
};

const getSafeSelectValue = (value, options) => {
    if (value === '' || value === null || value === undefined) {
        return '';
    }

    const normalizedValue = String(value);
    return options.includes(normalizedValue) ? normalizedValue : '';
};

const normalizeText = (value) =>
    String(value ?? '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

const findEstadoByName = (estadosData, estadoNombre) =>
    estadosData.find(
        (estado) => normalizeText(estado?.name) === normalizeText(estadoNombre)
    );

const FormInstitucion = ({ onAdd, institucionId, onCancel, activeTitle = true }) => {
    const navigate = useNavigate();
    const { showSnackbar } = useSnackbar();
    const [estados, setEstados] = useState([]);
    const [municipios, setMunicipios] = useState([]);
    const [errorMessages, setErrorMessages] = useState({});

    const [formData, setFormData] = useState(() => createDefaultFormData());

    useEffect(() => {
        if (institucionId) {
            getById(institucionId);
        } else {
            loadEstados();
            resetForm();
            setFormData((prevData) => ({
                ...prevData,
                estado: 'ACTIVE',
                tipoInstitucion: prevData.tipoInstitucion ?? '',
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [institucionId]);

    const getById = async (id) => {
        try {
            // Obtener institución
            const institucion = await fetchById(id);
            institucion.domicilio = { ...institucion.domicilio, audit: {} };
            setFormData(normalizeInstitutionData(institucion));

            // Obtener estados (en paralelo a la actualización de form data)
            const estadosData = await fetchEstados();
            setEstados(estadosData);

            // Buscar el estado correspondiente
            const estadoEncontrado = findEstadoByName(estadosData, institucion.domicilio.estadoRepublica);

            if (estadoEncontrado) {
                // Obtener municipios del estado encontrado
                const municipiosData = await fetchMunicipiosByEstadoId(estadoEncontrado.id);
                setMunicipios(municipiosData);
            } else {
                setMunicipios([]);
            }
        } catch (error) {
            console.error('Error al cargar los datos:', error);
            // Ejemplo: mostrar un mensaje al usuario o redirigir a una página de error
            showSnackbar("Ocurrió un error al cargar los datos.", "error", "¡Error!");
        }
    };


    const fetchMunicipios = function (event) {
        setFormData((prevData) => ({
            ...prevData,
            domicilio: {
                ...prevData.domicilio,
                municipio: ''
            }
        }));

        const loadMunicipios = async () => {
            try {
                const estadoData = findEstadoByName(estados, event.target.value);
                if (!estadoData) {
                    setMunicipios([]);
                    return;
                }

                const municipiosData = await fetchMunicipiosByEstadoId(estadoData.id);
                setMunicipios(municipiosData);
            } catch (error) {
                console.error('Error al obtener municipios:', error);
            }
        };
        loadMunicipios();
        handleChange(event);
    };

    const loadEstados = async () => {
        try {
            const estadosData = await fetchEstados();
            setEstados(estadosData);

            const estadoPuebla = findEstadoByName(estadosData, 'Puebla');
            if (estadoPuebla) {
                const municipiosData = await fetchMunicipiosByEstadoId(estadoPuebla.id);
                setMunicipios(municipiosData);
            }
        } catch (error) {
            console.error('Error al obtener estados:', error);
        }
    };

    const handleSubmit = async (e) => {

        const rules = {
            nombre: { required: true },
            estado: { required: true },
            telefono: { pattern: /^\(\d{3}\) \d{3} \d{4}$/ },
            'domicilio.calle': { required: true },
            'domicilio.estadoRepublica': { required: true },
            'domicilio.municipio': { required: true },
            'tipoInstitucion': { required: true }
        }
        const errors = validateFields(formData, rules, showSnackbar);

        if (formData.telefono.replace(/\D/g, '').length !== 10 && formData.telefono.replace(/\D/g, '').length > 0) {
            setErrorMessages((prevErrors) => ({
                ...prevErrors,
                telefono: 'El número de telefono debe tener 10 dígitos.'
            }));
            return;
        }

        if (Object.keys(errors).length > 0) {
            setErrorMessages(errors);
            return;
        }

        let formDataToSubmit = {
            ...formData,
            audit: {}
        };

        try {
            if (formData.id) {
                await update(formDataToSubmit);
                showSnackbar('Registro actualizado con éxito', 'success');
            } else {
                await create(formDataToSubmit);
                showSnackbar('Registro guardado con éxito', 'success');
            }

            if (onAdd) {
                onAdd();
            }

            resetForm();

            if (onCancel) {
                onCancel();
            }


        } catch (error) {
            console.error('Error al guardar el registro:', error);
            if (error.response && error.response.status === 409) {
                showSnackbar("No pueden existir 2 instituciones con el mismo nombre", 'error');
                setErrorMessages({ ...errorMessages, nombre: 'Nombre de institucion ya existe' });
            } else {
                showSnackbar('¡Algo salió mal!', 'error');
            }
        }

    };

    const resetForm = () => {
        setFormData(createDefaultFormData());
        setErrorMessages({});
    };

    const handleCancel = () => {
        if (onCancel) {
            onCancel();
        } else {
            navigate('/api/core/instituciones');
        }

    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'telefono') {
            const formattedValue = formatPhoneCelNumbers(value);
            const numericValue = value.replace(/\D/g, '');

            setFormData((prevData) => ({
                ...prevData,
                telefono: numericValue
            }));
            e.target.value = formattedValue;
        } else if (name.startsWith('domicilio.')) {
            const fieldName = name.split('.')[1];
            setFormData((prevData) => ({
                ...prevData,
                domicilio: {
                    ...prevData.domicilio,
                    [fieldName]: value
                }
            }));
        } else {
            setFormData((prevData) => ({
                ...prevData,
                [name]: value
            }));
        }

        setErrorMessages({
            ...errorMessages,
            [name]: '',
        });

    };


    return (
        <form>
            {onCancel == null && (
                <Acciones accion1={handleSubmit} accion2={handleCancel} hasDateAndTime={false} />
            )}

            <Grid className="box-sombra">
                {activeTitle && (<Breadcrumbs mode="title" className="title2" />)}
                <Grid container spacing={2} sx={{ marginTop: 1 }} >
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="nombre"
                            inputProps={{ minLength: 3, maxLength: 100 }}
                            label="Nombre de la institución"
                            variant="outlined"
                            fullWidth
                            value={formData.nombre ?? ''}
                            onChange={handleChange}
                            error={!!errorMessages.nombre}
                        />
                        {errorMessages.nombre && <FormHelperText error>{errorMessages.nombre}</FormHelperText>}
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.calle"
                            inputProps={{ minLength: 3, maxLength: 100 }}
                            label="Calle"
                            variant="outlined"
                            fullWidth
                            value={formData.domicilio.calle ?? ''}
                            onChange={handleChange}
                            error={!!errorMessages['domicilio.calle']}
                        />
                        {errorMessages['domicilio.calle'] &&
                            <FormHelperText error>{errorMessages['domicilio.calle']}</FormHelperText>}
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.exterior"
                            inputProps={{ maxLength: 20 }}
                            label="Número exterior"
                            variant="outlined"
                            fullWidth
                            value={formData.domicilio.exterior ?? ''}
                            onChange={handleChange}
                            error={!!errorMessages.exterior}
                        />
                        {errorMessages.exterior && <FormHelperText error>{errorMessages.exterior}</FormHelperText>}
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.interior"
                            inputProps={{ maxLength: 20 }}
                            label="Número interior (Opcional)"
                            variant="outlined"
                            fullWidth
                            value={formData.domicilio.interior ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <FormControl fullWidth variant="outlined" error={!!errorMessages['domicilio.estadoRepublica']}>
                            <InputLabel id="estado-label">Estado</InputLabel>
                            <Select
                                labelId="estado-label"
                                name="domicilio.estadoRepublica"
                                value={getSafeSelectValue(
                                    formData.domicilio.estadoRepublica,
                                    estados.map((estado) => estado.name)
                                )}
                                onChange={fetchMunicipios}
                                label="Estado"
                                error={!!errorMessages['domicilio.estadoRepublica']}
                            >
                                {estados.map((estado) => (
                                    <MenuItem key={estado.id} value={estado.name}>{estado.name}</MenuItem>
                                ))}
                            </Select>
                            {errorMessages['domicilio.estadoRepublica'] &&
                                <FormHelperText>{errorMessages['domicilio.estadoRepublica']}</FormHelperText>}
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <FormControl fullWidth variant="outlined" error={!!errorMessages['domicilio.municipio']}>
                            <InputLabel id="municipio-label">Delegación o municipio</InputLabel>
                            <Select
                                labelId="municipio-label"
                                name="domicilio.municipio"
                                value={getSafeSelectValue(
                                    formData.domicilio.municipio,
                                    municipios.map((municipio) => municipio.name)
                                )}
                                onChange={handleChange}
                                label="Delegación o municipio"
                                error={!!errorMessages['domicilio.municipio']}
                            >
                                {municipios.map((municipio) => (
                                    <MenuItem key={municipio.id} value={municipio.name}>{municipio.name}</MenuItem>
                                ))}
                            </Select>
                            {errorMessages['domicilio.municipio'] &&
                                <FormHelperText>{errorMessages['domicilio.municipio']}</FormHelperText>}
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.localidad"
                            inputProps={{ maxLength: 100 }}
                            label="Localidad (Opcional)"
                            variant="outlined"
                            fullWidth
                            value={formData.domicilio.localidad ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.colonia"
                            inputProps={{ maxLength: 100 }}
                            label="Colonia (Opcional)"
                            variant="outlined"
                            fullWidth
                            value={formData.domicilio.colonia ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.codigoPostal"
                            inputProps={{ maxLength: 5 }}
                            label="Código postal (Opcional) "
                            variant="outlined"
                            fullWidth
                            value={formData.domicilio.codigoPostal ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.referencia"
                            inputProps={{ maxLength: 100 }}
                            label="Referencia (Opcional)"
                            variant="outlined"
                            fullWidth
                            value={formData.domicilio.referencia ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="telefono"
                            inputProps={{ maxLength: 14 }}
                            label="Teléfono (Opcional)"
                            variant="outlined"
                            fullWidth
                            value={formatPhoneCelNumbers(formData.telefono ?? '') || ''}
                            onChange={handleChange}
                            error={!!errorMessages.telefono}
                        />
                        {errorMessages.telefono && <FormHelperText error>{errorMessages.telefono}</FormHelperText>}
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="extension"
                            inputProps={{ maxLength: 6 }}
                            label="Extensión (Opcional)"
                            variant="outlined"
                            fullWidth
                            value={formData.extension ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <FormControl fullWidth variant="outlined" error={!!errorMessages['tipoInstitucion']}>
                            <InputLabel id="tipoInstitucion-label">Tipo de institución</InputLabel>
                            <Select
                                labelId="tipoInstitución-label"
                                name="tipoInstitucion"
                                value={formData.tipoInstitucion ?? ''}
                                onChange={handleChange}
                                label="Tipo de institución"
                                error={!!errorMessages.tipoInstitucion}
                            >
                                <MenuItem key="Colegiado" value="Colegiado">Colegiado</MenuItem>
                                <MenuItem key="Externa" value="Externa">Externa</MenuItem>
                                <MenuItem key="Tribunal Federal" value="Tribunal Federal">Tribunal Federal</MenuItem>

                            </Select>
                            {errorMessages['tipoInstitucion'] &&
                                <FormHelperText>{errorMessages['tipoInstitucion']}</FormHelperText>}
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <FormControl fullWidth variant="outlined">
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={formData.estado === "ACTIVE"}
                                        onChange={(event) => handleChange({
                                            target: {
                                                name: 'estado',
                                                value: event.target.checked ? 'ACTIVE' : 'INACTIVE'
                                            }
                                        })}
                                        color="primary"
                                    />
                                }
                                label="Activar institución"
                            />
                            {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
                        </FormControl>
                    </Grid>
                </Grid>
            </Grid>
        </form>
    );
};

export default FormInstitucion;
