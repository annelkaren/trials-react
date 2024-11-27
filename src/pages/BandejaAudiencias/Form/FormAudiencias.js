import React, { useContext, useState } from "react";
import { TextField, Button, MenuItem, Select, FormControl, InputLabel, Grid, Box, Typography, Divider, FormHelperText } from "@mui/material";
import FormExpedienteJuzgado from "../../../layouts/FormExpedienteJuzgado/FormExpedienteJuzgado";
import { validateFields } from "../../../components/Alert/ValidationRequired/validationRequired";
import { useToastAlertValidation } from "../../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import { fetchCarpetaActorDemandado } from "../../../shared/services/CarpetaService";
import keycloakConf from "../../../api/keycloakConf";
import { useToastAlert } from "../../../components/Alert/ToastAlertSave/ToastAlertSave";

const FormularioAudiencia = () => {
    const { showSnackbar } = useToastAlert();
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();
    const [errorMessages, setErrorMessages] = useState({});
    const { getToken } = useContext(keycloakConf);
    const [formData, setFormData] = useState({
        expediente: "",
        year: "",
        juzgado: "",
        tipo: "Audiencia Familiar",
        sala: "1",
        fecha: null,
        hora: null,
        duracion: "",
        descripcion: "",
    });

    const [carpeta, setCarpeta] = useState({
        idCarpeta: 0,
        actor: '',
        demandado: ''
    });

    const handleChange = (field) => (event) => {
        setFormData({ ...formData, [field]: event.target.value });
    };

    const handleDateChange = (value) => {
        setFormData({ ...formData, fecha: value });
    };

    const handleTimeChange = (value) => {
        setFormData({ ...formData, hora: value });
    };

    const handleSubmit = () => {
        console.log("Datos del formulario:", formData);
        alert("¡Audiencia agendada!");

        const rules = {
            expediente: { required: true },
            year: { required: true },
            juzgado: { required: true },
        };

        const errors = validateFields(formData, rules, showAlertValidate);
        if (Object.keys(errors).length > 0) {
            setErrorMessages(errors);
            return;
        }
        setErrorMessages({});
        showSnackbar('Falta validar expediente, año y juzgado', 'error');

    };

    const handleValidateFEJ = (e) => {
        const rules = {
            expediente: { required: true },
            year: { required: true },
            juzgado: { required: true },
        };
        const errors = validateFields(formData, rules, showAlertValidate);
        if (Object.keys(errors).length > 0) {
            setErrorMessages(errors);
            return;
        }
        searchCarpeta();
        setErrorMessages({});
    };

    const searchCarpeta = async () => {
        let token = getToken();
        try {
            const data = {
                "numExpediente": formData.expediente,
                "year": Number(formData.year),
                "idJuzgado": formData.juzgado.id
            };
            const response = await fetchCarpetaActorDemandado(token, data);
            setCarpeta({
                idCarpeta: response.idCarpeta,
                actor: response.actor,
                demandado: response.demandado
            });

        } catch (error) {
            setCarpeta({});
            showSnackbar('No existe expediente relacionado con la información ingresada', 'error');
        }
    };

    const handleInputChange = () => {

    }


    return (
        <>
            <Grid item xs={12} sm={6} md={6}>
                <FormExpedienteJuzgado
                    handleSubmit={handleSubmit}
                    handleValidate={handleValidateFEJ}
                    handleCancelExt={() => { alert("saliendo") }}
                    btnText={"Asignar"}
                    formData={formData}
                    setFormData={setFormData}
                    errorMessages={errorMessages}
                />
            </Grid>

            {carpeta.actor && (
                <>
                    <Grid container spacing={1} sx={{ marginTop: 2 }}>
                        <Grid item xs={12} sm={6} md={2}>
                            <Typography>Actor: </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={10}>
                            <Typography style={{ color: "gray" }}>
                                {carpeta.actor}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={2}>
                            <Typography>Demandado: </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={10}>
                            <Typography style={{ color: "gray" }}>
                                {carpeta.demandado || ""}
                            </Typography>
                        </Grid>
                    </Grid>

                    <Box sx={{ marginTop: 2, marginBottom: 2 }}>
                        <Divider />
                    </Box>

                    <Grid container spacing={1} sx={{ marginTop: 2 }}>
                        <Grid item xs={12} sm={6} md={4}>
                            <FormControl fullWidth>
                                <InputLabel id="select-tipo-label">Tipo</InputLabel>
                                <Select
                                    name="tipo"
                                    labelId="select-tipo-label"
                                    value={formData.tipo || ""}
                                    onChange={handleInputChange}
                                    label="Tipo"
                                    errorMessages={!!errorMessages["tipo"]}
                                >
                                    <MenuItem value="tipo1">Tipo 1</MenuItem>

                                </Select>
                                <FormHelperText >{errorMessages["tipo"] || ''}</FormHelperText>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <FormControl fullWidth>
                                <InputLabel id="select-sala-label">Sala</InputLabel>
                                <Select
                                    name="sala"
                                    labelId="select-sala-label"
                                    value={formData.sala || ""}
                                    onChange={handleInputChange}
                                    label="Sala"
                                    errorMessages={!!errorMessages["sala"]}
                                >
                                    <MenuItem value="c">2</MenuItem>

                                </Select>
                                <FormHelperText >{errorMessages["sala"] || ''}</FormHelperText>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}></Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <FormControl fullWidth>
                                <TextField
                                    name="fecha"
                                    type="date"
                                    label="Fecha"
                                    variant="outlined"
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                    value={formData.fecha || ""}
                                    onChange={handleInputChange}
                                />
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <FormControl fullWidth>
                                <TextField
                                    name="hora"
                                    type="time"
                                    label="Hora"
                                    variant="outlined"
                                    fullWidth
                                    inputProps={{ step: 1 }}
                                    InputLabelProps={{ shrink: true }}
                                    value={formData.hora || ""}
                                    onChange={handleInputChange}
                                />
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <FormControl fullWidth>
                                <InputLabel id="select-sala-label">Duración estimada</InputLabel>
                                <Select
                                    name="duracion"
                                    labelId="select-duracion-label"
                                    value={formData.duracion || ""}
                                    onChange={handleInputChange}
                                    label="Duracion estimada"
                                    errorMessages={!!errorMessages["duracion"]}
                                >

                                    <MenuItem value="1">1 hora</MenuItem>

                                </Select>
                                <FormHelperText >{errorMessages["sala"] || ''}</FormHelperText>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={12} md={12}>

                            <TextField
                                name="descripcion"

                                multiline
                                rows={3}
                                FormHelperTextProps={{
                                    style: { textAlign: 'right' }
                                }}
                                label="Descripción (Notas)"
                                variant="outlined"
                                fullWidth

                                value={formData.descripcion || ""}
                                onChange={handleInputChange}
                            />

                        </Grid>
                    </Grid>

                </>

            )}


        </>);
};

export default FormularioAudiencia;
