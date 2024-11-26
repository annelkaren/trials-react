import React, { useContext, useState } from "react";
import { TextField, Button, MenuItem, Select, FormControl, InputLabel, Grid, Box, Typography, Divider } from "@mui/material";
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
        duracion: "30 minutos",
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

    const handleSubmitFEJ = async () => {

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


    return (
        <>
            <Grid item xs={12} sm={6} md={6}>
                <FormExpedienteJuzgado
                    handleSubmit={() => { alert("validado") }}
                    handleValidate={handleValidateFEJ}
                    handleCancelExt={() => { alert("saliendo") }}
                    btnText={"Asignar"}
                    formData={formData}
                    setFormData={setFormData}
                    errorMessages={errorMessages}
                />
            </Grid>

            { carpeta.actor && (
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
                </>

            )}


        </>);
};

export default FormularioAudiencia;
