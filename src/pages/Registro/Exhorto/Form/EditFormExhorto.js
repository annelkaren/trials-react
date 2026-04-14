import React, { useState, useEffect } from "react";
import { useAnexos } from "../../../../hooks/useAnexos";
import {  Box, Grid, Typography} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider.js";

import { getExhortoById } from "../../../../shared/services/ExhortoService.js";
import { getSello } from "../../../../shared/services/DemandaService.js";
import ConfirmationModal from "../../../../components/Modal/ConfirmationModal";
import Acciones from "../../../../components/Acciones/Acciones.js";
import CamposExhorto from "./RegistroExhorto/CamposExhorto.js";
import AnexosExhorto from "./RegistroExhorto/AnexosExhorto.js";
import MotivoEdicion from "./RegistroExhorto/MotivoEdicion.js";
import { updateAnexos } from "../../../../shared/services/DemandaService.js";
import { validateFields } from "../../../../components/Alert/ValidationRequired/validationRequired.js";
function EditFormExhorto() {
    const { showSnackbar } = useSnackbar();
    const [razonEdicion, setRazonEdicion] = useState("");
    const [formData, setFormData] = useState({
        tipoExhorto: "",
        procedencia: "",
        observaciones: "",
        anexos: [],
    });

    const [isEditMode, setIsEditMode] = useState(false);
    const [errors, setErrors] = useState({});

    const [touched, setTouched] = useState({
        tipoExhorto: false,
        procedencia: true,
        observaciones: false,
    });

    const [isEditAnexos, setIsEditAnexos] = useState(false);
    const [isButtonClicked, setIsButtonClicked] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);

    const [fechaHoraActual, setFechaHoraActual] = useState({
        fecha: "",
        hora: "",
    });

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            setFechaHoraActual({
                fecha: now.toLocaleDateString(),
                hora: now.toLocaleTimeString(),
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const location = useLocation();

    const navigate = useNavigate();

    const { state } = location;
    const { documentoId } = state || {};

    // Adaptador: el hook trabaja con setAnexos(array), nosotros actualizamos el estado anidado
    const setAnexos = (next) => setFormData(prev => ({ ...prev, anexos: next }));

    const {
        anexosErrors,
        anexoRefs,
        handleAnexoChange,
        handleRemoveAnexo,
        validateAnexos,
    } = useAnexos(formData.anexos, setAnexos);

    // handleAddAnexo personalizado: permite múltiples ítems (a diferencia del hook que limita a uno)
    const handleAddAnexo = () => {
        setFormData(prev => ({ ...prev, anexos: [...prev.anexos, ""] }));
        setIsButtonClicked(true);
        setTimeout(() => {
            const lastAnexoRef = anexoRefs.current[formData.anexos.length];
            if (lastAnexoRef) lastAnexoRef.focus();
        }, 0);
    };

    const tiposExhortos = [
        "Exhorto",
        "Carta rogatoria",
        "Despacho",
        "Cooperación Judicial e Internacional",
        "Oficio",
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });

        if (errors.procedencia) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                procedencia: "",
            }));
        }
    };


    const validateForm = () => {
        const rules = {
            razonEdicion: { required: true },
            procedencia: { required: true },
        };
        const dataToValidate = {
            razonEdicion: razonEdicion,
            procedencia: formData.procedencia,
        };
        const edicionErrors = validateFields(dataToValidate, rules, showSnackbar);

        setErrors({
            ...edicionErrors,
        });

        return Object.keys(edicionErrors).length === 0;
    };


    const handleButtonClick = async (e) => {
        e.preventDefault();
        const isValid = validateForm();
        if (!isValid) return;
        if (!validateAnexos(showSnackbar)) return;
        setModalOpen(true);
    };

    const handleConfirm = async () => {
        try {
            
            await updateAnexos(documentoId, formData.anexos, razonEdicion, formData.procedencia);
            showSnackbar("Anexos actualizados con éxito", "success");
            const sello = await getSello(documentoId);
            var blob = new Blob([sello], { type: "application/pdf" });
            let link = document.createElement("a");
            link.href = window.URL.createObjectURL(blob);
            link.target = "sello.pdf";
            link.click();
            navigate("/api/bandeja/entrada");
        } catch (error) {
            if (error.response && error.response.data[0]) {
                showSnackbar(error.response.data[0].message, "error");
            } else {
                showSnackbar("¡Algo salió mal!", "error");
            }
        } finally {
            setModalOpen(false);
        }
    };

    const isEditRoute = location.pathname === "/api/workflow/exhorto";

    const handleClose = async () => {
        navigate("/api/bandeja/entrada");
    };

    const handleTipoExhortoChange = (event) => {
        setFormData({
            ...formData,
            tipoExhorto: event.target.value,
        });
    };

    useEffect(() => {

        const fetchExhorto = async () => {
        
            if (documentoId) {
                setIsEditMode(true);
                try {
                    const data = await getExhortoById(documentoId);
                    setFormData({
                        tipoExhorto: data.tipoJuicio || "",
                        procedencia: data.exhortoProcedencia || "",
                        observaciones: data.exhortoObservaciones || "",
                        anexos: data.anexos || [],
                    });

                } catch (error) {
                    console.error("Error al obtener el exhorto:", error);
                }
            }
        };

        fetchExhorto();
    }, [documentoId]);

    return (
        <form onSubmit={(e) => e.preventDefault()}>
            <Grid container>
                <Acciones accion1={handleButtonClick} accion2={handleClose} />

                <Grid>
                    <Box sx={{ p: 3, mx: "auto" }}>
                        <Grid container spacing={2}>

                            <CamposExhorto
                                formData={formData}
                                handleTipoExhortoChange={handleTipoExhortoChange}
                                handleChange={handleChange}
                                tiposExhortos={tiposExhortos}
                                errors={errors}
                                touched={touched}
                                isDisabled={isEditMode}
                            />

                            <MotivoEdicion
                                razonEdicion={razonEdicion}
                                setRazonEdicion={setRazonEdicion}
                                errors={errors}
                                setErrors={setErrors}
                                isEditRoute={isEditRoute}
                            />

                            <Grid container spacing={12}>
                                <Grid item xs={12} sm={1} mt={2}>
                                    <Typography>Anexos: </Typography>
                                </Grid>
                                <AnexosExhorto
                                    formData={formData}
                                    handleAnexoChange={handleAnexoChange}
                                    handleRemoveAnexo={handleRemoveAnexo}
                                    handleAddAnexo={handleAddAnexo}
                                    anexosErrors={anexosErrors}
                                    anexoRefs={anexoRefs}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </Grid>
            </Grid>

            <ConfirmationModal
                open={modalOpen && !isEditAnexos}
                onClose={() => setModalOpen(false)}
                onConfirm={handleConfirm}
                title="¿Actualizar anexos?"
                message="Se actualizarán los anexos con el motivo de la edición en el sistema."
                confirmationButton="Sí, actualizar exhorto"
                closeButton="No, cancelar"
            />
        </form>
    );
}

export default EditFormExhorto;
