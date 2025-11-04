import { Autocomplete, Box, Button, FormControl, FormHelperText, Grid, IconButton, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import Acciones from "../../../components/Acciones/Acciones";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import keycloakConf from "../../../api/keycloakConf";
import { fetchJuzgadosAutocomplete } from "../../../shared/services/JuzgadosService";
import { handleChangeInput, handleChangeSelects } from "../../../shared/Util";
import { onlyAlphaNumericSpace } from "../../../components/Caracteres/caracteresEspeciales";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { addPromocionSinExpediente, getSelloPromocionSinExpediente } from "./PromocionService";
import { validateFields } from "../../../components/Alert/ValidationRequired/validationRequired";
import { useLocation } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

const PromocionSinExpediente = () => {
     const navigate = useNavigate();
    const location = useLocation();
    const { showSnackbar } = useSnackbar();
    const { getToken } = useContext(keycloakConf);
    const [errorMessages, setErrorMessages] = useState({});
    const [juzgados, setJuzgados] = useState([]);
    const [anexos, setAnexos] = useState([]);
    const anexoRefs = useRef([]);
    const [anexosErrors, setAnexosErrors] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        tipoPromocion: '',
        expediente: location.state.formData.expediente,
        year: location.state.formData.year,
        juzgado: location.state.formData.juzgado
    });

    const handleValidate = () => {
        const rules = {
            expediente: { required: true },
            year: { required: true },
            juzgado: { required: true },
            tipoPromocion: { required: true }
        };

        const errors = validateFields(formData, rules, showSnackbar);
        if (Object.keys(errors).length > 0) {
            setErrorMessages(errors);
            return;
        }

        setErrorMessages({});
        setModalOpen(true);
    }

    const handleAddAnexo = () => {
        setAnexos([...anexos, ""]);

        setTimeout(() => {
            const lastAnexoRef = anexoRefs.current[anexos.length];
            if (lastAnexoRef) lastAnexoRef.focus();
        }, 0);
    };

    const handleAnexoChange = (index, value) => {
        const newValue = onlyAlphaNumericSpace(value);
        const newAnexos = [...anexos];
        newAnexos[index] = newValue;
        setAnexos(newAnexos);

        const newAnexosErrors = [...anexosErrors];
        newAnexosErrors[index] = newValue.length < 3 ? `El anexo debe tener al menos 3 caracteres.` : "";
        setAnexosErrors(newAnexosErrors);
    };

    const handleRemoveAnexo = (index) => {
        const newAnexos = anexos.filter((_, i) => i !== index);
        setAnexos(newAnexos);
    };

    const loadJuzgados = async () => {
        try {
            const token = getToken();
            const juzgados = await fetchJuzgadosAutocomplete(token, 0, 20);
            setJuzgados(juzgados || []);
        } catch (error) {
            console.log("Error al obtener los Juzgados");
        }
    }

    const clearFields = () => {
        setFormData({
            expediente: '',
            year: '',
            juzgado: null,
            tipoPromocion: '',

        });
        setAnexos([]);

    };

    const handleConfirm = async () => {

        const token = getToken();

        try {

            const data = {
                expediente: formData.expediente,
                juzgadoId: formData.juzgado.id,
                tipoPromocion: formData.tipoPromocion,
                year: formData.year,
                anexos: anexos
            };

            let promocionSinExpediente = await addPromocionSinExpediente(token, data);
             
            if (promocionSinExpediente.status === 200) {
                const sello = await getSelloPromocionSinExpediente(token, promocionSinExpediente.data.promocionId);
                var blob = new Blob([sello], { type: "application/pdf" });
                let link = document.createElement("a");
                link.href = window.URL.createObjectURL(blob);
                link.target = "sello.pdf";
                link.click();
                navigate('/api/workflow/promocion');
                showSnackbar("Promoción generada con éxito", "success");
            }


            clearFields();
        } catch (error) {
            console.error("Error al guardar promoción.");
            showSnackbar("¡Algo salió mal!", "error");
        }

        setModalOpen(false);
    };

    useEffect(() => {
        loadJuzgados();
        showSnackbar("Para completar el registro, ingrese el tipo de promoción", "info");
    }, []);


    return <>
        <Acciones textoBoton1={"Guardar"} accion1={handleValidate}  />


        <ConfirmationModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            onConfirm={handleConfirm}
            title="¿Generar promoción?"
            message="Se generará una nueva promoción en el sistema con la información proporcionada."
            confirmationButton="Sí, generar"
            closeButton="No, cancelar"
        />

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
                            value={formData?.expediente || ''}
                            onChange={(e) => { handleChangeInput(e, setFormData) }}
                            error={!!errorMessages.expediente}
                            helperText={errorMessages.expediente}
                            onInput={(e) => {
                                e.target.value = e.target.value.replace(/[^0-9a-zA-Z]/g, '');
                            }}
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
                            value={formData?.year || ''}
                            onChange={(e) => { handleChangeInput(e, setFormData) }}
                            error={!!errorMessages.year}
                            helperText={errorMessages.year}
                            onInput={(e) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, '');  // Solo permite números
                            }}
                            inputProps={{ maxLength: 4 }}
                        />
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>

                    <Autocomplete
                        options={juzgados.sort((a, b) => a.materia.localeCompare(b.materia))}
                        isOptionEqualToValue={(option, value) => option?.id === value?.id}
                        getOptionLabel={(option) => option.nombre || ''}
                        groupBy={(option) => option.materia}
                        value={formData?.juzgado || null}
                        onChange={(e, value) => { handleChangeSelects(e, value, 'juzgado', setFormData) }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Juzgado"
                                variant="outlined"

                                error={!!errorMessages.juzgado}
                                helperText={errorMessages.juzgado}
                            />
                        )}
                    />

                </Grid>


                <Grid item xs={12} sm={4}>

                    <FormControl
                        fullWidth
                        variant="outlined"
                        error={!!errorMessages.tipoPromocion}
                    >
                        <InputLabel id="select-tipo-promocion-label">Tipo promoción</InputLabel>
                        <Select
                            labelId="select-tipo-promocion-label"
                            name="tipoPromocion"

                            value={formData.tipoPromocion}
                            onChange={(e) => { handleChangeInput(e, setFormData) }}
                            label="Tipo promoción"
                            error={!!errorMessages.tipoPromocion}
                            renderValue={(selected) => {
                                if (!selected) {
                                    return (
                                        <span style={{ color: "gray" }}>Selecciona uno</span>
                                    );
                                }
                                return selected === "ESCRITO" ? "Escrito" : "Oficio";
                            }}
                        >
                            <MenuItem value="ESCRITO">Escrito</MenuItem>
                            <MenuItem value="OFICIO">Oficio</MenuItem>
                        </Select>
                        {errorMessages.tipoPromocion && (
                            <FormHelperText>{errorMessages.tipoPromocion}</FormHelperText>
                        )}
                    </FormControl>

                </Grid>


                <Grid item xs={12} >

                    <Box sx={{ flexGrow: 2 }}>
                        {anexos.map((anexo, index) => (
                            <Grid
                                container
                                key={index}
                                sx={{ mb: 1 }}
                                alignItems="center"
                            >
                                <Grid item xs={11}>
                                    <TextField
                                        label={`Anexo ${index + 1}`}
                                        fullWidth
                                        name="anexo"
                                        value={anexo}
                                        onChange={(e) => handleAnexoChange(index, e.target.value)}
                                        inputRef={(el) => (anexoRefs.current[index] = el)}
                                        helperText={anexosErrors[index] && "El anexo debe tener al menos 3 caracteres"}
                                        FormHelperTextProps={{
                                            style: {
                                                color: anexosErrors[index] ? "#d32f2f" : "inherit",
                                            },
                                        }}
                                    />
                                </Grid>
                                <Grid item>
                                    <IconButton
                                        onClick={() => handleRemoveAnexo(index)}
                                    >
                                        <DeleteIcon className='icon-color' />
                                    </IconButton>
                                </Grid>
                            </Grid>
                        ))}

                        {/* Button anexos */}
                        <Grid item xs={12} mb={3}>
                            <Button
                                className="button-validation"
                                startIcon={<AddCircleOutlineIcon />}
                                variant="contained"
                                onClick={handleAddAnexo}
                            >
                                Agregar anexo
                            </Button>
                        </Grid>
                    </Box>


                </Grid>

            </Grid>
        </Grid>
    </>
}

export default PromocionSinExpediente;