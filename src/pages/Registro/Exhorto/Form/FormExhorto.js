import React, { useState, useRef } from "react";
import { Box, Grid, TextField, Typography, Divider  } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useSnackbar,
} from "../../../../hooks/SnackbarProvider/SnackbarProvider.js";

import { sendExhorto } from "../../../../shared/services/ExhortoService.js";
import { getSello } from "../../../../shared/services/DemandaService.js";
import ConfirmationModal from "../../../../components/Modal/ConfirmationModal";
import Acciones from "../../../../components/Acciones/Acciones.js";
import CamposExhorto from "./RegistroExhorto/CamposExhorto.js";
import Breadcrumbs from "../../../../components/Breadcrumb/breadcrumbs.js";
import { downloadPdf } from "shared/Util.js";
import Anexo from "pages/Registro/Demanda/Form/RegistrosDemanda/Anexo.js";

function FormularioExhortos() {
  const { showSnackbar } = useSnackbar();

  const [formData, setFormData] = useState({
    tipoExhorto: "",
    procedencia: "",
    observaciones: "",
    anexos: [],
  });

  const anexoRefs = useRef([]);
  const [anexosErrors, setAnexosErrors] = useState([]);

  const [errors, setErrors] = useState({
    tipoExhorto: false,
    procedencia: false,
    observaciones: false,
  });

  const [touched, setTouched] = useState({
    tipoExhorto: false,
    procedencia: false,
    observaciones: false,
  });

  const [isEditAnexos, setIsEditAnexos] = useState(false);
  const [isButtonClicked, setIsButtonClicked] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewAnexos, setPreviewAnexos] = useState([]);

  const location = useLocation();
  const navigate = useNavigate();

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
  };

  const validateForm = () => {
    let hasError = false;
    const newErrors = {
      tipoExhorto: !formData.tipoExhorto,
      procedencia: !formData.procedencia,
    };

    if (newErrors.tipoExhorto || newErrors.procedencia) {
      hasError = true;
    }

    setErrors(newErrors);

    if (hasError) {
      setTouched({
        tipoExhorto: true,
        procedencia: true,
        observaciones: true,
      });

      showSnackbar("Todos los campos deben ser completados.", "error");
      return false;
    }

    return true;
  };

  const handleButtonClick = async (e) => {
    e.preventDefault();

    const isValid = validateForm();
    if (!isValid) return;

    const newAnexosErrors = formData.anexos.map((anexo, index) => anexo.length < 3 ? index + 1 : "");
    setAnexosErrors(newAnexosErrors);

    const errors = newAnexosErrors.filter((error) => error !== "");
    if (errors.length === 1) {
      const errorMessage = `El anexo ${errors.join(", ")} debe tener al menos 3 caracteres.`;
      showSnackbar(errorMessage, "error");
      return;
    } else if (errors.length > 0) {
      const errorMessage = `Los anexos ${errors.join(", ")} deben tener al menos 3 caracteres.`;
      showSnackbar(errorMessage, "error");
      return;
    }

    setModalOpen(true);
  };

  const handleConfirm = async () => {
    try {
      
      const payload = {
        observaciones: formData.observaciones,
        procedencia: formData.procedencia,
        tipoExhorto: formData.tipoExhorto,
        anexos: formData.anexos[0].split(',')
      }

      const response = await sendExhorto(payload);
      showSnackbar("Exhorto generado con éxito", "success");

      const sello = await getSello(response.id);
      downloadPdf(sello, 'sello.pdf');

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

  const handleSubmit = async () => {
   
  };

  const handleAnexoChange = (index, value) => {

    const newAnexos = [...formData.anexos];
    const newValue = value;

    newAnexos[index] = newValue;
    setFormData({ ...formData, anexos: newAnexos });

    const newAnexosErrors = [...anexosErrors];
    newAnexosErrors[index] = value.length >= 3 ? "" : `El anexo ${index + 1} debe tener al menos 3 caracteres.`;
    setAnexosErrors(newAnexosErrors);


  };

  const handleAddAnexo = () => {
    if (formData.anexos.length !== 0) return;

    const nextIndex = formData.anexos.length;

    setFormData((prev) => ({
      ...prev,
      anexos: [...prev.anexos, ""],
    }));
    setAnexosErrors((prev) => [...prev, ""]);

    setTimeout(() => {
      const lastAnexoRef = anexoRefs.current[nextIndex];
      if (lastAnexoRef) lastAnexoRef.focus();
    }, 0);
  };

  const handleRemoveAnexo = (index) => {
    const newAnexos = formData.anexos.filter((_, i) => i !== index);
    setFormData({ ...formData, anexos: newAnexos });
    setPreviewAnexos(newAnexos);


    if (newAnexos.length === 0) {
      setIsButtonClicked(false);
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

    const handlePreviewAnexos = () => {
    const prevAnexos = formData.anexos[0].split(",").map(part => part.trim()).filter(part => part !== '');
    setPreviewAnexos(prevAnexos);

  }

  return (
    <form onSubmit={handleSubmit}>
      <Box sx={{ width: '100%' }}>
        <Acciones accion1={handleButtonClick} accion2={handleClose} />

        <Box sx={{ mb: 2, px: 1 }}>
          <Breadcrumbs className="title2" mode="title" />
        </Box>

        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Información del Exhorto
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <CamposExhorto
                formData={formData}
                handleTipoExhortoChange={handleTipoExhortoChange}
                handleChange={handleChange}
                tiposExhortos={tiposExhortos}
                errors={errors}
                touched={touched}
              />
            </Grid>
          </Grid>
        </Box>

        <Box className="card-form">
          <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Anexos del Exhorto
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={2} sx={{ mt: 1 }}>
              <Typography fontWeight="bold">Lista de Anexos: </Typography>
            </Grid>

                  <Anexo
                    anexos={formData.anexos}
                    handleAnexoChange={handleAnexoChange}
                    handleRemoveAnexo={handleRemoveAnexo}
                    handleAddAnexo={handleAddAnexo}
                    anexosErrors={anexosErrors}
                    anexoRefs={anexoRefs}
                    isPreviewDemanda={false}
                    handlePreviewAnexos={handlePreviewAnexos}
                    isEditable={false}
                  />

                  { formData.anexos.length > 0 && previewAnexos.length > 0 && (
                    <Grid item xs={12} sx={{ mt: 2 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Typography variant="subtitle1" color="textSecondary" fontWeight="bold" gutterBottom>
                        Anexos precargados:
                      </Typography>
                      <Grid container spacing={2}>
                        {previewAnexos.map((item, index) => (
                          <Grid item xs={12} sm={6} md={4} key={index}>
                            <TextField
                              label={`Anexo ${index + 1}`}
                              fullWidth
                              InputProps={{ readOnly: true }}
                              value={item}
                              variant="filled"
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                  )}


          </Grid>
        </Box>
      </Box>

      <ConfirmationModal
        open={modalOpen && !isEditAnexos}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Generar exhorto?"
        message="Se generará un nuevo exhorto en el sistema."
        confirmationButton="Sí, generar"
        closeButton="No, cancelar"
      />
    </form>
  );
}

export default FormularioExhortos;
