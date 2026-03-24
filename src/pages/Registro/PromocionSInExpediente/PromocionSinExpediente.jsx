import { Autocomplete, Box, Checkbox, Divider, FormControl, FormControlLabel, FormHelperText, Grid, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import Acciones from "../../../components/Acciones/Acciones";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import { fetchJuzgadosAutocomplete } from "../../../shared/services/JuzgadosService";
import { handleChangeInput, handleChangeSelects } from "../../../shared/Util";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { addPromocionSinExpediente, getSelloPromocionSinExpediente } from "../../../shared/services/PromocionService";
import { validateFields } from "../../../components/Alert/ValidationRequired/validationRequired";
import { useLocation } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import Anexo from "../Demanda/Form/RegistrosDemanda/Anexo";

const PromocionSinExpediente = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { showSnackbar } = useSnackbar();
    const [errorMessages, setErrorMessages] = useState({});
    const [juzgados, setJuzgados] = useState([]);
    const [anexos, setAnexos] = useState([]);
    const anexoRefs = useRef([]);
    const [anexosErrors, setAnexosErrors] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [prioridad, setPrioridad] = useState(false);
    const [previewAnexos, setPreviewAnexos] = useState([]);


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

    const handlePreviewAnexos = () => {
        const prevAnexos = anexos[0].split(",").map(part => part.trim()).filter(part => part !== '');
        setPreviewAnexos(prevAnexos);

    }

    const handleAddAnexo = () => {
        if (anexos.length === 0) {
            setAnexos([...anexos, ""]);

            setTimeout(() => {
                const lastAnexoRef = anexoRefs.current[anexos.length];
                if (lastAnexoRef) lastAnexoRef.focus();
            }, 0);
        }

    };

    const handleAnexoChange = (index, value) => {
        const newValue = value;
        const newAnexos = [...anexos];
        newAnexos[index] = newValue;
        setAnexos(newAnexos);

        const newAnexosErrors = [...anexosErrors];
        newAnexosErrors[index] = value.length >= 3 ? "" : `El anexo ${index + 1} debe tener al menos 3 caracteres.`;
        setAnexosErrors(newAnexosErrors);


    };

    const handleRemoveAnexo = (index) => {
        const newAnexos = anexos.filter((_, i) => i !== index);
        setAnexos(newAnexos);
    };

    const loadJuzgados = async () => {
        try {
            const juzgados = await fetchJuzgadosAutocomplete(0, 200);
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
        try {

            const data = {
                expediente: formData.expediente,
                juzgadoId: formData.juzgado.id,
                tipoPromocion: formData.tipoPromocion,
                year: formData.year,
                anexos: anexos,
                prioridad: prioridad ? 'URGENTE' : 'NORMAL'
            };


            let promocionSinExpediente = await addPromocionSinExpediente(data);

            if (promocionSinExpediente.status === 200) {
                const sello = await getSelloPromocionSinExpediente(promocionSinExpediente.data.promocionId);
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

    const handleUrgenteChange = (event) => {
        const checked = event.target.checked;
        setPrioridad(checked);
        setFormData((prev) => ({ ...prev, urgente: checked }));
    };

    return <>
        <Acciones textoBoton1={"Guardar"} accion1={handleValidate} />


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
            <Grid container spacing={2} sx={{ mt: 1 }}>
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


                <Grid item xs={12} sm={6} md={4}>
                    <Box sx={{ display: "flex", alignItems: { xs: "flex-start", sm: "center" }, flexDirection: { xs: "column", sm: "row" }, gap: 2 }}>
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
                        <FormControlLabel
                            control={<Checkbox checked={prioridad} onChange={handleUrgenteChange} />}
                            label="Urgente"
                            sx={{ ml: { xs: 0, sm: 1 }, mt: { xs: 0, sm: 0.5 } }}
                        />
                    </Box>
                </Grid>


                <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                </Grid>

                <Grid item xs={12}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={2}>
                            <Typography sx={{ mt: { xs: 0, md: 2 } }}>Anexos:</Typography>
                        </Grid>

                        <Grid
                            item
                            xs={12}
                            md={10}
                            sx={{
                                "& > .MuiGrid-item": {
                                    ml: "0 !important",
                                    mb: 0,
                                    width: "100%",
                                    maxWidth: "100%",
                                },
                            }}
                        >
                            <Anexo
                                anexos={anexos}
                                handleAnexoChange={handleAnexoChange}
                                handleRemoveAnexo={handleRemoveAnexo}
                                handleAddAnexo={handleAddAnexo}
                                anexosErrors={anexosErrors}
                                anexoRefs={anexoRefs}
                                isPreviewDemanda={false}
                                handlePreviewAnexos={handlePreviewAnexos}
                                isEditable={false}
                            />
                        </Grid>

                        {anexos.length > 0 && (
                            <Grid item xs={12} md={10} sx={{ ml: { xs: 0, md: "16.6667%" } }}>
                                <Typography sx={{ mb: 1 }}>Anexos precargados:</Typography>
                                <Grid container spacing={2}>
                                    {previewAnexos.map((item, index) => (
                                        <Grid item xs={12} sm={6} key={`${item}-${index}`}>
                                            <TextField
                                                label={`Anexo ${index + 1}`}
                                                fullWidth
                                                InputProps={{
                                                    readOnly: true,
                                                }}
                                                value={item}
                                            />
                                        </Grid>
                                    ))}
                                </Grid>
                            </Grid>
                        )}
                    </Grid>
                </Grid>
            </Grid>
        </Grid>
    </>
}

export default PromocionSinExpediente;
