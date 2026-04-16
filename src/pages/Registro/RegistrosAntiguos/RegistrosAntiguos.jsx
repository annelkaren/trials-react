import { useState } from "react";
import { useAnexos } from "@/hooks/useAnexos";
import { Typography, Grid2, Box, ToggleButtonGroup, ToggleButton, Divider, TextField } from "@mui/material";
import { getSello } from "@/shared/services/DemandaService";
import RegistrosAntiguosForm from "./RegistrosAntiguosForm";

import { useNavigate } from "react-router-dom";
import { validateFields } from "@/components/Alert/ValidationRequired/validationRequired";
import { onlyNames, onlyAlphaNumericSpace } from "@/components/Caracteres/caracteresEspeciales";
import ConfirmationModal from "@/components/Modal/ConfirmationModal";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";

// Formularios
import Actor from "../Demanda/Form/RegistrosDemanda/Actor";
import Demandado from "../Demanda/Form/RegistrosDemanda/Demandado";
import Anexo from "../Demanda/Form/RegistrosDemanda/Anexo";
// Utils
import { crearActor, crearDemandado } from "../Demanda/Form/RegistrosDemanda/DemandaUtils/documentoUtils";
// States
import {
  initialActorFisica,
  initialActorMoral,
  initialDemandadoFisica,
  initialDemandadoMoral,
} from "../Demanda/Form/RegistrosDemanda/DemandaUtils/initialStates";
import DigitalizarDemanda from "./DigitalizarDemanda";
import { createDemandaAntigua } from "@/shared/services/DemandaService";
import Breadcrumbs from "@/components/Breadcrumb/breadcrumbs";
import Acciones from "@/components/Acciones/Acciones";

export default function RegistrosAntiguos({ isEditable }) {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const [actorTab, setActorTab] = useState(0);
  const [demandadoTab, setDemandadoTab] = useState(0);
  const [anexos, setAnexos] = useState([]);

  const {
    anexosErrors,
    previewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
    setAnexosErrors,
    setPreviewAnexos,
  } = useAnexos(anexos, setAnexos);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditAnexos, setIsEditAnexos] = useState(false);

  const [isError, setIsError] = useState(true);
  const [file, setFile] = useState(null);  // Estado para manejar el archivo cargado
  const handleError = (errorStatus) => {
    // Aquí se puede hacer lo que necesites con el valor true
    setIsError(errorStatus);
    console.log(setIsError(errorStatus))
  };
  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);  // Guardamos el archivo en el estado
  }

  const [actorFisica, setActorFisica] = useState(initialActorFisica);
  const [actorMoral, setActorMoral] = useState(initialActorMoral);
  const [demandadoFisica, setDemandadoFisica] = useState(initialDemandadoFisica);
  const [demandadoMoral, setDemandadoMoral] = useState(initialDemandadoMoral);

  const [formData, setFormData] = useState(null);
  const [errors, setErrors] = useState({});
  const [formResetKey, setFormResetKey] = useState(0);

  const resetDemandaState = () => {
    setActorFisica(initialActorFisica);
    setActorMoral(initialActorMoral);
    setDemandadoFisica(initialDemandadoFisica);
    setDemandadoMoral(initialDemandadoMoral);
    setActorTab(0);
    setDemandadoTab(0);
    setAnexos([]);
    setAnexosErrors([]);
    setPreviewAnexos([]);
    setFormData(null);
    setErrors({});
    setFile(null);
    setIsEditAnexos(false);
    setIsError(true);
    setFormResetKey((prev) => prev + 1);
  };

  const handleActorToggleChange = (event, newValue) => {
    if (newValue !== null) {
      setActorTab(newValue);
    }
  };

  const handleFormSubmit = (data) => {
    setFormData(data);
  };

  const handleDemandadoTabChange = (event, newValue) => {
    setDemandadoTab(newValue);
  };

  const fieldsMap = {
    nombreActor: onlyNames,
    apellidoPaternoActor: onlyNames,
    apellidoMaternoActor: onlyNames,
    pseudonimoActor: onlyNames,
    nombreActorMoral: onlyNames,
    nombreDemandado: onlyNames,
    apellidoPaternoDemandado: onlyNames,
    apellidoMaternoDemandado: onlyNames,
    pseudonimoDemandado: onlyNames,
    nombreDemandadoMoral: onlyNames,
  };

  const handleInputChange = (e, setStateFunction) => {
    let { name, value } = e.target;

    const caracterValue = (fieldsMap[name] || ((val) => val))(value);

    setStateFunction((prevState) => ({
      ...prevState,
      [name]: caracterValue,
    }));

    if (caracterValue.trim() !== "") {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: null,
      }));
    }
  };

  const validateForm = () => {
    const actorRules =
      actorTab === 0
        ? {
          nombreActor: { required: true },
          apellidoPaternoActor: { required: true },
        }
        : {
          nombreActorMoral: { required: true },
        };

    const demandadoRules =
      demandadoTab === 0
        ? {
          nombreDemandado: { required: true },
          apellidoPaternoDemandado: { required: true },
        }
        : {
          nombreDemandadoMoral: { required: true },
        };

    const actorErrors = validateFields(
      actorTab === 0 ? actorFisica : actorMoral,
      actorRules,
      showSnackbar
    );
    const demandadoErrors = validateFields(
      demandadoTab === 0 ? demandadoFisica : demandadoMoral,
      demandadoRules,
      showSnackbar
    );

    setErrors({
      ...actorErrors,
      ...demandadoErrors,
    });

    return (
      Object.keys(actorErrors).length === 0 &&
      Object.keys(demandadoErrors).length === 0
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const newAnexosErrors = anexos.map((anexo, index) =>
      anexo.length < 3 ? index + 1 : ""
    );
    setAnexosErrors(newAnexosErrors);

    const errors = newAnexosErrors.filter((error) => error !== "");
    if (errors.length === 1) {
      const errorMessage = `El anexo ${errors.join(
        ", "
      )} debe tener al menos 3 caracteres.`;
      showSnackbar(errorMessage, "error");
      return;
    } else if (errors.length > 0) {
      const errorMessage = `Los anexos ${errors.join(
        ", "
      )} deben tener al menos 3 caracteres.`;
      showSnackbar(errorMessage, "error");
      return;
    }

    setIsEditAnexos(false);
    setModalOpen(true);
  };

  const handleButtonClick = (e) => {
    e.preventDefault();
    if (!isError) {
      handleSubmit(e);
    } else {
      showSnackbar("Por favor, carga el archivo antes de continuar", "error");
    }
  };


  const handleConfirm = async () => {
    // datos para el registro
    const nuevoDocumento = {
      actor: crearActor(actorTab, actorFisica, actorMoral),
      demandado: crearDemandado(demandadoTab, demandadoFisica, demandadoMoral),
      anexos: previewAnexos,
      numero: formData.numeroExpediente,
      anio: formData.anioExpediente,
    };

    if (!file) {
      showSnackbar("Por favor, carga el archivo antes de continuar", "error");
      return;
    }
    try {
      let documento = await createDemandaAntigua(nuevoDocumento, file);

      showSnackbar("Demanda generada con éxito", "success");
      resetDemandaState();
      const sello = await getSello(documento.id);
      var blob = new Blob([sello], { type: "application/pdf" });
      let link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.target = "sello.pdf";
      link.click();
    } catch (error) {
      if (error.response && error.response.data[0]) {
        showSnackbar(error.response.data[0].message, "error");
      } else {
        showSnackbar("¡Algo salió mal!", "error");
      }
    }

    setModalOpen(false);
  };

  const handleClose = () => {
    navigate("/home");
  };

  return (
    <>

      <Acciones accion1={handleButtonClick} accion2={handleClose} />
      <Box sx={{ mb: 2, px: 1 }}>
        <Breadcrumbs mode="title" className="title2" />
      </Box>

      <Box className="card-form">
        <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
          Información del Expediente Antiguo
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <RegistrosAntiguosForm key={formResetKey} onSubmit={handleFormSubmit} onError={handleError} />
      </Box>

      <ConfirmationModal
        open={modalOpen && !isEditAnexos}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Generar demanda?"
        message="Se generará una nueva demanda en el sistema."
        confirmationButton="Sí, generar registro"
        closeButton="No, cancelar"
      />

      <>
        <form onSubmit={handleSubmit}>

          {!isError ? (
            <>
              <Box className="card-form">
                <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Datos del Actor
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Grid2 container spacing={2} sx={{ mb: 2, alignItems: 'center' }}>
                  <Grid2 size={{ xs: 12, sm: 2 }}>
                    <Typography fontWeight="bold">Tipo de Actor</Typography>
                  </Grid2>

                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <ToggleButtonGroup
                      value={actorTab}
                      color="primary"
                      exclusive
                      onChange={handleActorToggleChange}
                      fullWidth
                      sx={{
                        '& .MuiToggleButton-root.Mui-selected': {
                          backgroundColor: 'var(--primary-gold)',
                          color: '#fff',
                          fontWeight: 'bold',
                          borderColor: 'var(--primary-gold)',
                          '&:hover': { backgroundColor: 'var(--primary-gold)', filter: 'brightness(0.92)' },
                        },
                      }}
                    >
                      <ToggleButton value={0}>Persona física</ToggleButton>
                      <ToggleButton value={1}>Persona moral</ToggleButton>
                    </ToggleButtonGroup>
                  </Grid2>
                </Grid2>

                {/* FORM ACTOR */}
                <Actor
                  actorTab={actorTab}
                  actorFisica={actorFisica}
                  actorMoral={actorMoral}
                  handleInputChange={handleInputChange}
                  setActorFisica={setActorFisica}
                  setActorMoral={setActorMoral}
                  errors={errors}
                  isEditable={isError}
                />
              </Box>

              <Box className="card-form">
                <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Datos del Demandado
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Grid2 container spacing={2} sx={{ mb: 2, alignItems: 'center' }}>
                  <Grid2 size={{ xs: 12, sm: 2 }}>
                    <Typography fontWeight="bold">Tipo de Demandado</Typography>
                  </Grid2>

                  <Grid2 size={{ xs: 12, sm: 6 }}>
                    <ToggleButtonGroup
                      value={demandadoTab}
                      color="primary"
                      exclusive
                      onChange={handleDemandadoTabChange}
                      fullWidth
                      sx={{
                        '& .MuiToggleButton-root.Mui-selected': {
                          backgroundColor: 'var(--primary-gold)',
                          color: '#fff',
                          fontWeight: 'bold',
                          borderColor: 'var(--primary-gold)',
                          '&:hover': { backgroundColor: 'var(--primary-gold)', filter: 'brightness(0.92)' },
                        },
                      }}
                    >
                      <ToggleButton value={0}>Persona física</ToggleButton>
                      <ToggleButton value={1}>Persona moral</ToggleButton>
                    </ToggleButtonGroup>
                  </Grid2>
                </Grid2>

                <Demandado
                  demandadoTab={demandadoTab}
                  demandadoFisica={demandadoFisica}
                  demandadoMoral={demandadoMoral}
                  handleInputChange={handleInputChange}
                  setDemandadoFisica={setDemandadoFisica}
                  setDemandadoMoral={setDemandadoMoral}
                  errors={errors}
                  isEditable={isError}
                />
              </Box>

              <Box className="card-form">
                <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Anexos y Documento del Expediente
                </Typography>
                <Divider sx={{ mb: 3 }} />

                {/* ANEXOS */}
                <Grid2 container spacing={2} alignItems="center">
                  <Grid2 size={{ xs: 12, sm: 2 }}>
                    <Typography fontWeight="bold">Lista de Anexos: </Typography>
                  </Grid2>

                  <Anexo
                    anexos={anexos}
                    handleAnexoChange={handleAnexoChange}
                    handleRemoveAnexo={handleRemoveAnexo}
                    handleAddAnexo={handleAddAnexo}
                    anexosErrors={anexosErrors}
                    anexoRefs={anexoRefs}
                    isPreviewDemanda={false}
                    handlePreviewAnexos={handlePreviewAnexos}
                    isEditable={isEditable}
                  />

                  {!isEditable && previewAnexos.length > 0 && (
                    <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Typography variant="subtitle1" color="textSecondary" fontWeight="bold" gutterBottom>
                        Vista previa de anexos:
                      </Typography>
                      <Grid2 container spacing={2}>
                        {previewAnexos.map((item, index) => (
                          <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                            <TextField
                              label={`Anexo ${index + 1}`}
                              fullWidth
                              InputProps={{ readOnly: true }}
                              value={item}
                              variant="filled"
                            />
                          </Grid2>
                        ))}
                      </Grid2>
                    </Grid2>
                  )}

                </Grid2>

                <Divider sx={{ my: 4 }} />

                <Grid2 container spacing={2} alignItems="center">
                  <Grid2 size={{ xs: 12, sm: 3 }}>
                    <Typography fontWeight="bold">Cargar Archivo del Expediente: </Typography>
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 9 }}>
                    <DigitalizarDemanda onFileSelect={handleFileSelect} />
                  </Grid2>
                </Grid2>
              </Box>
            </>) : null}

        </form>
      </>
    </>
  );

}
