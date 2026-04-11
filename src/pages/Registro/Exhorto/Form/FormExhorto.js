import React, { useState } from "react";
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
import { useAnexos } from "hooks/useAnexos.js";

function FormularioExhortos() {
  const { showSnackbar } = useSnackbar();

  const [formData, setFormData] = useState({
    tipoExhorto: "",
    procedencia: "",
    observaciones: "",
    anexos: [],
  });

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

  const [modalOpen, setModalOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Adaptador: el hook trabaja con estado externo de anexos dentro de formData
  const setAnexos = (newAnexos) =>
    setFormData((prev) => ({ ...prev, anexos: newAnexos }));

  const {
    anexosErrors,
    previewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
    validateAnexos,
  } = useAnexos(formData.anexos, setAnexos);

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

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({
      ...prev,
      [name]: !formData[name],
    }));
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

    if (!validateAnexos(showSnackbar)) return;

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

  const handleSubmit = async () => {};

  const handleClose = async () => {
    navigate("/api/bandeja/entrada");
  };

  const handleTipoExhortoChange = (event) => {
    setFormData({
      ...formData,
      tipoExhorto: event.target.value,
    });
  };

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
                handleBlur={handleBlur}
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

                  {previewAnexos.length > 0 && (
                    <Grid item xs={12} sx={{ mt: 2 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Typography variant="subtitle1" color="textSecondary" fontWeight="bold" gutterBottom>
                        Vista previa de anexos:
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Generar exhorto?"
        message="Se registrará el exhorto en el sistema y se descargará automáticamente un sello en PDF. Esta acción no se puede deshacer."
        confirmationButton="Sí, generar exhorto"
        closeButton="No, cancelar"
      />
    </form>
  );
}

export default FormularioExhortos;
