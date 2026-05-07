import { useEffect, useRef, useState } from 'react';
import {
    FormControl, FormControlLabel, FormHelperText, Grid, InputLabel,
    MenuItem, Select, TextField, Checkbox,
    CardContent,
    Typography,
    Box,
    Button,
    Card,
    Paper
} from '@mui/material';
import { create, fetchById, update } from "@/shared/services/SedeService";
import { validateFields } from '@/components/Alert/ValidationRequired/validationRequired';
import { useNavigate } from 'react-router-dom';
import { fetchEstados, fetchMunicipiosByEstadoId } from "@/shared/services/EstadosService";
import { fetchDistritos } from "@/shared/services/DistritosService";
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import Acciones from '@/components/Acciones/Acciones';
import Breadcrumbs from '@/components/Breadcrumb/breadcrumbs';
import { formatPhoneCelNumbers } from "@/shared/Util";
import LaunchIcon from '@mui/icons-material/Launch';

const createDefaultFormData = () => ({
    id: '',
    nombre: '',
    estado: 'ACTIVE',
    telefono: '',
    extension: '',
    tipo: '',
    latitude: '',
    longitude: '',
    photo: '',
    domicilio: {
        id: '',
        calle: '',
        interior: '',
        exterior: '',
        localidad: '',
        colonia: '',
        codigoPostal: '',
        municipio: '',
        municipioId: '',
        idEstado: '',
        estadoRepublica: '',
        referencia: '',
    },
    distrito: {
        id: '',
    },
});

const normalizeSedeData = (sede = {}) => {
    const domicilio = sede.domicilio || {};
    const distrito = sede.distrito || {};

    return {
        ...createDefaultFormData(),
        ...sede,
        estado: sede.estado ?? 'ACTIVE',
        telefono: sede.telefono ?? '',
        extension: sede.extension ?? '',
        latitude: sede.latitude ?? '',
        longitude: sede.longitude ?? '',
        photo: sede.photo ?? '',
        domicilio: {
            ...createDefaultFormData().domicilio,
            ...domicilio,
            id: domicilio.id ?? '',
            calle: domicilio.calle ?? '',
            interior: domicilio.interior ?? '',
            exterior: domicilio.exterior ?? '',
            localidad: domicilio.localidad ?? '',
            colonia: domicilio.colonia ?? '',
            codigoPostal: domicilio.codigoPostal ?? '',
            municipio: domicilio.municipio ?? '',
            municipioId: domicilio.municipioId ?? '',
            idEstado: domicilio.idEstado ?? '',
            estadoRepublica: domicilio.estadoRepublica ?? '',
            referencia: domicilio.referencia ?? '',
        },
        distrito: {
            ...createDefaultFormData().distrito,
            ...distrito,
            id: distrito.id ?? '',
        },
    };
};

const getSafeSelectValue = (value, options, getOptionValue) => {
    if (value === '' || value === null || value === undefined) {
        return '';
    }

    const normalizedValue = String(value);
    return options.some((option) => String(getOptionValue(option)) === normalizedValue)
        ? normalizedValue
        : '';
};

const findEstadoByName = (estadosData, estadoNombre) =>
    estadosData.find(
        (estado) => estado?.name?.toLowerCase() === estadoNombre?.toLowerCase()
    );

const FormSede = ({ onAdd, sedeId }) => {
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const { showSnackbar } = useSnackbar();
    const [file, setFile] = useState(null);
    const [image, setImage] = useState(null);
    const [photoRemoved, setPhotoRemoved] = useState(false);
    const [formData, setFormData] = useState(() => createDefaultFormData());

    const [estados, setEstados] = useState([]);
    const [municipios, setMunicipios] = useState([]);
    const [distritos, setDistritos] = useState([]);
    const [errorMessages, setErrorMessages] = useState({});

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        if (selectedFile.size > 50 * 1024 * 1024) {
            showSnackbar('El archivo debe ser menor a 50 MB', 'error');
            return;
        }

        const allowedExtensions = ["image/jpg", "image/jpeg", "image/png"];
        // Validación de tipo de imagen
        if (!allowedExtensions.includes(selectedFile.type)
        ) {
            showSnackbar("Solo se permiten imagenes png, jpeg y jpg.", "error");
            return;
        }

        setFile(selectedFile);
        setPhotoRemoved(false);
        var blob = new Blob([selectedFile], { type: selectedFile.type });
        blobToBase64(blob)
            .then((base64String) => {
                setImage(base64String);
            })
            .catch((error) => {
                console.error("Error converting Blob to Base64:", error);
            });
    };


    const handleRemoveFile = () => {
        setFile(null);
        setImage(null);
        setPhotoRemoved(true);
        if (fileInputRef.current) {
            fileInputRef.current.value = null;
        }
    };

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                resolve(reader.result);
            };
            reader.onerror = (error) => {
                reject(error);
            };
            reader.readAsDataURL(blob);
        });
    }

    const handleDownloadImage = (event) => {
        if (file) {
            var blob = new Blob([file], { type: file.type });
            let link = document.createElement("a");
            let extension = file.type.split("/");
            link.href = window.URL.createObjectURL(blob);
            link.target = "digitalizacion." + extension[1];
            link.click();
        } else {
            var image = new Image();
            image.src = formData.photo;
            window.open("").document.write(image.outerHTML);
        }
    }

    useEffect(() => {
        loadDistritos();
        if (sedeId) {
            getById(sedeId);
            return;
        }

        resetForm();
        loadEstadosForCreate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sedeId]);

    const loadEstadosForCreate = async () => {
        try {
            const estadosData = await fetchEstados();
            setEstados(estadosData);
            const estadoPuebla = findEstadoByName(estadosData, 'Puebla');
            if (estadoPuebla) {
                const municipiosData = await fetchMunicipiosByEstadoId(estadoPuebla.id);
                setMunicipios(municipiosData);
            }
            setFormData((prevData) => ({
                ...prevData,
                estado: 'ACTIVE',
                domicilio: {
                    ...prevData.domicilio,
                    estadoRepublica: estadoPuebla?.name ?? '',
                },
            }));
        } catch (error) {
            console.error('Error al obtener estados:', error);
        }
    };

    const loadDistritos = async () => {
        try {
            const distritosData = await fetchDistritos();
            setDistritos(distritosData);
        } catch (error) {
            console.error('Error al obtener distritos:', error);
        }
    };

    const resetForm = () => {
        setFormData(createDefaultFormData());
        setErrorMessages({});
        setFile(null);
        setImage(null);
        setPhotoRemoved(false);
    };

    const getById = function (id) {
        const loadbyId = async () => {
            try {
                const sede = await fetchById(id);
                sede.domicilio = { ...sede.domicilio, audit: {} };
                setImage(sede.photo);
                try {
                    const estadosData = await fetchEstados();
                    setEstados(estadosData);
                    const estadoSeleccionado = findEstadoByName(
                        estadosData,
                        sede.domicilio.estadoRepublica
                    );

                    try {
                        const municipiosData = estadoSeleccionado
                            ? await fetchMunicipiosByEstadoId(estadoSeleccionado.id)
                            : [];
                        setMunicipios(municipiosData);

                        const municipioSeleccionado = municipiosData.find(
                            (municipio) =>
                                municipio?.name?.toLowerCase() === sede.domicilio.municipio?.toLowerCase()
                        );

                        setFormData(
                            normalizeSedeData({
                                ...sede,
                                domicilio: {
                                    ...sede.domicilio,
                                    estadoRepublica: estadoSeleccionado?.name ?? sede.domicilio.estadoRepublica ?? '',
                                    municipio: municipioSeleccionado?.name ?? sede.domicilio.municipio ?? '',
                                },
                            })
                        );
                    } catch (error) {
                        console.error('Error al obtener municipios:', error);
                    }
                } catch (error) {
                    console.error('Error al obtener estados:', error);
                }
            } catch (error) {
                console.error('Error al obtener la sede:', error);
            }
        };
        loadbyId();
    };

    const handleChange = (e, child) => {
        const { name, value } = e.target;
        const idMunicipio = child?.props?.['data-id'];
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
                    [fieldName]: value,
                    ...(name === 'domicilio.municipio' && idMunicipio !== undefined ? { municipioId: idMunicipio } : {})
                }
            }));
        } else if (name.startsWith('distrito.')) {
            const fieldName = name.split('.')[1];
            setFormData((prevData) => ({
                ...prevData,
                distrito: {
                    ...prevData.distrito,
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

    const handleSubmit = async (e) => {
        const rules = {
            nombre: { required: true },
            estado: { required: true },
            tipo: { required: true },
            telefono: { pattern: /^\(\d{3}\) \d{3} \d{4}$/ },
            'domicilio.calle': { required: true },
            'distrito.id': { required: true },
            'domicilio.municipio': { required: true }
        };

        const errors = validateFields(formData, rules, showSnackbar)

        if (Object.keys(errors).length > 0) {
            setErrorMessages(errors);
            return;
        }

        if (formData.telefono.replace(/\D/g, '').length !== 10 && formData.telefono.replace(/\D/g, '').length > 0) {
            setErrorMessages((prevErrors) => ({
                ...prevErrors,
                telefono: 'El número de telefono debe tener 10 dígitos.'
            }));
            showSnackbar('El número de telefono debe tener 10 dígitos.', 'error', "¡Error!");
            return;
        }

        let formDataToSubmit = {
            ...formData,
            audit: {},
            distrito: {
                ...formData.distrito,
                id: formData.distrito.id === '' ? '' : Number(formData.distrito.id),
            },
        };

        try {
            if (formData.id) {
                const photoArg = file instanceof File ? file : photoRemoved ? false : null;
                await update(formDataToSubmit, photoArg);
                showSnackbar('Registro actualizado con éxito', 'success', "¡Éxito!");
            } else {
                await create(formDataToSubmit, file);
                showSnackbar('Registro guardado con éxito', 'success', "¡Éxito!");
            }

            if (onAdd) {
                onAdd();
            }

            resetForm();
        } catch (error) {
            console.error('Error al guardar el registro:', error);
            if (error.response && error.response.status === 409) {
                showSnackbar("No pueden existir 2 sedes con el mismo nombre", 'error', "¡Error!");
            } else {
                showSnackbar('¡Algo salió mal!', 'error', "¡Error!");
            }
        }
    };

    const handleCancel = () => {
        navigate('/api/core/sedes');
    };

    return (
        <form>
            <Acciones accion1={handleSubmit} accion2={handleCancel} hasDateAndTime={false} />
            <Paper sx={{ width: '100%', p: 2, mt: 4 }}>
                <Breadcrumbs mode="title" className="title2" />
                <Grid container spacing={2} sx={{ marginTop: 1 }}>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="nombre"
                            inputProps={{ minLength: 3, maxLength: 100 }}
                            label="Nombre de la sede"
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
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
                            InputLabelProps={{ shrink: true }}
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
                            InputLabelProps={{ shrink: true }}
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
                            InputLabelProps={{ shrink: true }}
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
                                    estados,
                                    (estado) => estado.name
                                )}
                                label="Estado"
                                error={!!errorMessages['domicilio.estadoRepublica']}
                                disabled
                            >
                                {estados.map((estado) => (
                                    <MenuItem key={estado.id} value={estado.name}>{estado.name}</MenuItem>
                                ))}
                            </Select>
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
                                    municipios,
                                    (municipio) => municipio.name
                                )}
                                onChange={handleChange}
                                label="Delegación o municipio"
                                error={!!errorMessages['domicilio.municipio']}
                            >
                                {municipios.map((municipio) => (
                                    <MenuItem key={municipio.id} data-id={municipio.id} value={municipio.name}>{municipio.name}</MenuItem>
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
                            InputLabelProps={{ shrink: true }}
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
                            InputLabelProps={{ shrink: true }}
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
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            value={formData.domicilio.codigoPostal ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <FormControl fullWidth variant="outlined" error={!!errorMessages['distrito.id']}>
                            <InputLabel id="distrito-label">Distrito</InputLabel>
                            <Select
                                labelId="distrito-label"
                                name="distrito.id"
                                value={getSafeSelectValue(
                                    formData.distrito.id,
                                    distritos,
                                    (distrito) => distrito.id
                                )}
                                onChange={handleChange}
                                label="Distrito"
                                error={!!errorMessages['distrito.id']}
                            >
                                {distritos.map((distrito) => (
                                    <MenuItem key={distrito.id} value={String(distrito.id)}>{distrito.nombre}</MenuItem>
                                ))}
                            </Select>
                            {errorMessages['distrito.id'] &&
                                <FormHelperText>{errorMessages['distrito.id']}</FormHelperText>}

                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <FormControl fullWidth variant="outlined" error={!!errorMessages.tipo}>
                            <InputLabel id="estado-label">Tipo</InputLabel>
                            <Select
                                labelId="estado-label"
                                name="tipo"
                                value={formData.tipo ?? ''}
                                onChange={handleChange}
                                label="Tipo"
                            >
                                <MenuItem value="EXTERNO" defaultChecked={true}>Externo</MenuItem>
                                <MenuItem value="INTERNO">Interno</MenuItem>
                            </Select>
                            {errorMessages.tipo && <FormHelperText>{errorMessages.tipo}</FormHelperText>}
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="telefono"
                            inputProps={{ maxLength: 14, }}
                            label="Teléfono (Opcional)"
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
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
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            value={formData.extension ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="domicilio.referencia"
                            inputProps={{ maxLength: 100 }}
                            label="Referencia (Opcional)"
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            value={formData.domicilio.referencia ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="latitude"
                            inputProps={{ maxLength: 50 }}
                            label="Latitud (Opcional)"
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            value={formData.latitude ?? ''}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            name="longitude"
                            inputProps={{ maxLength: 50 }}
                            label="Longitud (Opcional)"
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            value={formData.longitude ?? ''}
                            onChange={handleChange}
                        />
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
                                label="Activar sede"
                            />
                            {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
                        </FormControl>

                    </Grid>
                </Grid>

                <Grid container spacing={12}>
                    <Grid size={{ xs: 12, sm: 1 }} mt={2}>Fotografía: </Grid>
                    <Grid size={{ xs: 10 }} mb={2} ml={7}>
                        <Box display="flex" justifyContent="flex-start" mt={2}>
                            <Grid>
                                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                                    De clic en el botón "Cargar imagen" para seleccionar una fotografía de la sede.
                                </Typography>
                            </Grid>
                            <Grid ml={2}>
                                <Button className='button-validation' variant="contained" component="label">
                                    Cargar imagen
                                    <input
                                        type="file"
                                        accept="image/*"
                                        hidden
                                        onChange={handleFileChange}
                                        ref={fileInputRef}
                                    />
                                </Button>
                            </Grid>
                        </Box>

                        {image && (
                            <Card sx={{ maxWidth: 300, position: "relative" }}>
                                <Typography
                                    variant="body4"
                                    sx={{
                                        position: "absolute",
                                        top: 10,
                                        right: 10,
                                        cursor: "pointer",
                                        color: "error.main",
                                        zIndex: 1,
                                    }}
                                    onClick={handleRemoveFile}
                                >
                                    X
                                </Typography>

                                <Box sx={{ paddingTop: "20px", display: "flex", justifyContent: "center", alignItems: "center" }}>
                                    <img src={image} width='260px' alt='Fotografia de la sede' />
                                </Box>

                                <CardContent>
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            color: 'primary.main',
                                            textDecoration: 'underline',
                                            cursor: 'pointer'
                                        }}
                                        onClick={handleDownloadImage}
                                    >
                                        Ver en pantalla completa &nbsp;
                                        <LaunchIcon sx={{ fontSize: 15 }} />
                                    </Typography>
                                </CardContent>
                            </Card>
                        )}
                    </Grid>
                </Grid>
            </Paper>
        </form>
    );
}
    ;

export default FormSede;



