import { useContext, useEffect, useState } from "react";
import Acciones from "../../components/Acciones/Acciones";
import { Autocomplete, Box, Button, Divider, FormControl, Grid, InputLabel, MenuItem, Select, Tab, Tabs, TextField } from "@mui/material";
import keycloakConf from "../../api/keycloakConf";
import { fetchInstitucionesAutoComplete } from "../Instituciones/institucionService";
import ConfirmationModal from "../../components/Modal/ConfirmationModal";

const DigitalizacionOficios = () => {

    const [modalOpen, setModalOpen] = useState(false);
    const [instituciones, setInstituciones] = useState([]);
    const [tabvalue, setTabValue] = useState(0);
    const { getToken } = useContext(keycloakConf);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        general: {
            numeroOficio: "",
            expediente: "",
            fechaEmision: "",
            idOficio: "",
            dependencia: "",
            fechaEntrega: "",
            estatus: "",
            asunto: ""
        },
        oficio: {
            tamanioPapel: "",
            oficioFile: "",
            acuseFile: "",
            comentario: ""
        }
    })

    useEffect(() => {
        loadInstituciones();
    }, []);


    const loadInstituciones = async () => {
        try {
            const token = getToken();
            let instituciones = await fetchInstitucionesAutoComplete(token, 0, 20);
            setInstituciones(instituciones.content);

        } catch (error) {
            console.log("Error al obtener las instituciones");
        }

    };

    const validacionCampos = () => {

    }

    const handleTabChange = (event, tabnewValue) => {
        setTabValue(tabnewValue);
    }

    const handleInputChange = () => {

    }

    const handleCancelOficio = () => {

    }

    return <>
        <Acciones accion1={validacionCampos} accion2={() => setModalOpen(true)} />
        <Box sx={{ marginTop: 2 }}>
            <Divider />
        </Box>
        <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={8}>
                <Tabs
                    value={tabvalue}
                    onChange={handleTabChange}

                >
                    <Tab label="General" />
                    <Tab label="Oficio" />

                </Tabs>


            </Grid>
            <Grid item xs={4}></Grid>
        </Grid>

        {tabvalue == 0 && (
            <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={4}>
                    <TextField
                        label="Número de oficio: "
                        name="general.numeroOficio"
                        disabled={true}
                        fullWidth
                        value={formData.general.numeroOficio}
                        onChange={handleInputChange}
                        error={!!errors["general.numeroOficio"]}
                        helperText={errors["general.numeroOficio"] || ''}

                    />

                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Expediente: "
                        name="general.expediente"
                        disabled={true}
                        fullWidth
                        value={formData.general.expediente}
                        onChange={handleInputChange}
                        error={!!errors["general.expediente"]}
                        helperText={errors["general.expediente"] || ''}

                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Fecha de emisión: "
                        name="general.fechaEmision"
                        disabled={true}
                        fullWidth
                        type="date"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.general.fechaEmision}
                        onChange={handleInputChange}
                        error={!!errors["general.fechaEmision"]}
                        helperText={errors["general.fechaEmision"] || ''}

                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="ID oficio: "
                        name="general.idOficio"
                        disabled={true}
                        fullWidth
                        value={formData.general.idOficio}
                        onChange={handleInputChange}
                        error={!!errors["general.idOficio"]}
                        helperText={errors["general.idOficio"] || ''}

                    />
                </Grid>

                <Grid item xs={4}>
                    <Autocomplete
                        options={
                            [...instituciones, { id: 'otra', nombre: 'Registrar nueva' }].filter(
                                (option, index, self) =>
                                    index === self.findIndex((o) => o.id === option.id) // Eliminar duplicados
                            )
                        }
                        getOptionLabel={(option) => option.nombre}
                        value={
                            instituciones.find((institucion) => institucion.id === formData.general.dependencia) || null
                        }
                        onChange={(event, newValue) => {
                            handleInputChange({
                                target: {
                                    name: 'general.dependencia',
                                    value: newValue ? newValue.id : ''
                                }
                            });
                        }}
                        filterOptions={(options, state) => {
                            const filtered = options.filter((option) =>
                                option.nombre.toLowerCase().includes(state.inputValue.toLowerCase())
                            );
                            // Asegurarse de que "Registrar nueva" siempre esté visible
                            if (!filtered.some((option) => option.id === 'otra')) {
                                filtered.unshift({ id: 'otra', nombre: 'Registrar nueva' });
                            }
                            return filtered;
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Seleccione una dependencia"
                                variant="outlined"
                                error={!!errors.dependencia}
                                helperText={errors.dependencia}
                                required
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Fecha de entrega: "
                        name="general.fechaEntrega"
                        disabled={true}
                        fullWidth
                        type="date"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.general.fechaEntrega}
                        onChange={handleInputChange}
                        error={!!errors["general.fechaEntrega"]}
                        helperText={errors["general.fechaEntrega"] || ''}

                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Estatus: "
                        name="general.estatus"
                        disabled={true}
                        fullWidth
                        value={formData.general.estatus}
                        onChange={handleInputChange}
                        error={!!errors["general.estatus"]}
                        helperText={errors["general.estatus"] || ''}

                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Asunto"
                        name="general.asunto"
                        multiline
                        variant="outlined"
                        value={formData.general.asunto}
                        onChange={handleInputChange}
                        fullWidth
                        error={!!errors["general.asunto"]}
                        helperText={errors["general.asunto"] || ''}
                    />
                </Grid>

                <Grid item xs={4}>
                    <Button
                        type="button"
                        variant="contained"
                        className="button-close"
                        onClick={() => setModalOpen(true)}
                    >
                        Cancelar oficio
                    </Button>
                </Grid>

            </Grid>
        )}

        {tabvalue == 1 && (
            <Grid container spacing={2} sx={{ mt: 2 }}>

                <Grid item xs={3}>
                    <FormControl fullWidth>
                        <InputLabel id="select-tamanio-papel-label">Tamaño de papel</InputLabel>
                        <Select
                            labelId="select-tamanio-papel-label"
                            value={formData.oficio.tamanioPapel}
                            onChange={handleInputChange}
                            label="Tamaño de papel"
                        >
                            <MenuItem value="carta">Carta</MenuItem>
                            <MenuItem value="oficio">Oficio</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item xs={3}>
                    <FormControl fullWidth>
                        <InputLabel id="select-oficio-label">Oficio</InputLabel>
                        <Button
                            component="label"
                            role={undefined}
                            variant="contained"
                            tabIndex={-1}
                            startIcon={<CloudUploadIcon />}
                        >
                            Upload files
                            <VisuallyHiddenInput
                                type="file"
                                onChange={(event) => console.log(event.target.files)}
                                multiple
                            />
                        </Button>
                    </FormControl>
                </Grid>

                <Grid item xs={3}>
                    <FormControl fullWidth>
                        <InputLabel id="select-acuse-label">Acuse</InputLabel>
                    </FormControl>
                </Grid>

                <Grid item xs={3}>

                </Grid>

                <Grid item xs={12}>
                    <p>AQUI VA EL EDITOR DE TEXTO</p>
                </Grid>
            </Grid>
        )}

        { /*  SECCIÓN DE MODALES */}
        <ConfirmationModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            onConfirm={handleCancelOficio}
            title="¿Cancelar Oficio?"
            message={"Se cancelará el Oficio " + formData.general.numeroOficio + " de manera permanente."}
            confirmationButton="Sí, cancelar"
            closeButton="No, salir"
        />
    </>
}

export default DigitalizacionOficios;