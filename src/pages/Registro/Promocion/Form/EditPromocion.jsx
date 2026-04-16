import React, { useEffect, useState } from "react";
import { Grid2, Typography, Box, Divider, Select, FormControl, InputLabel, MenuItem, TextField, Button, } from "@mui/material";
import IconButton from '@mui/material/IconButton';
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import FormExpedienteJuzgado from "@/layouts/FormExpedienteJuzgado/FormExpedienteJuzgado";
import ConfirmationModal from "@/components/Modal/ConfirmationModal";
import { updateAnexos, fetchInfoPromocion } from '@/shared/services/DocumentoService';
import { useLocation, useNavigate } from "react-router-dom";
import { onlyAlphaNumericSpace } from "@/components/Caracteres/caracteresEspeciales";
import { getSello } from "@/shared/services/DemandaService";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { useAnexos } from "@/hooks/useAnexos";

export default function EditPromocion() {
  const location = useLocation();
  const navigate = useNavigate();
  const { documentoId } = location.state || {};
  const [errorMessages, setErrorMessages] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [anexos, setAnexos] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const irAruta = '/api/bandeja/entrada';
  const { showSnackbar } = useSnackbar();

  // Usa el hook para handleAdd, handleRemove y el estado de errores.
  // handleAnexoChange es personalizado aquí porque requiere onlyAlphaNumericSpace.
  const {
    anexosErrors,
    setAnexosErrors,
    anexoRefs,
    handleAddAnexo,
    handleRemoveAnexo,
  } = useAnexos(anexos, setAnexos);

  const [formData, setFormData] = useState({
    expediente: "",
    year: "",
    juzgado: null,
    razonEdicion: ""
  });

  useEffect(() => {
    loadInfoPromocion();
  }, []);

  const loadInfoPromocion = async () => {
    try {
      const response = await fetchInfoPromocion(documentoId);
      const updatedResponse = {
        ...response,
        year: response.year
      };
      setFormData(prevFormData => ({
        ...prevFormData,
        ...updatedResponse
      }));
      setAnexos(response.anexos || []);
      setLoading(false);
    } catch (error) {
      console.error('Error cargando información de promocion');
    }
  };

  const handleSubmitFEJ = async () => {
    if (!formData.razonEdicion.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        razonEdicion: "Este campo es obligatorio.",
      }));
      return;
    }

    setModalOpen(true);
  };

  const handleConfirm = async () => {
    setModalOpen(false);
    if (documentoId) {
      try {
        await updateAnexos(documentoId, anexos, formData?.razonEdicion);
        showSnackbar('Registro actualizado con éxito', 'success');

        const sello = await getSello(documentoId);
        var blob = new Blob([sello], { type: "application/pdf" });
        let link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.target = "sello.pdf";
        link.click();

        navigate("/api/bandeja/entrada");
      } catch (error) {
        showSnackbar('¡Algo salió mal!', 'error');
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  // Mantiene sanitización alfanumérica específica de este formulario
  const handleAnexoChange = (index, value) => {
    const sanitized = onlyAlphaNumericSpace(value);
    const next = [...anexos];
    next[index] = sanitized;
    setAnexos(next);

    const nextErrors = [...anexosErrors];
    nextErrors[index] = sanitized.length >= 3
      ? ""
      : `El anexo ${index + 1} debe tener al menos 3 caracteres.`;
    setAnexosErrors(nextErrors);
  };

  return (
    <>
      {loading ? (
        <p>Cargando ... </p>
      ) : (
        <>
          <ConfirmationModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            onConfirm={handleConfirm}
            title="¿Actualizar anexos?"
            message="Se actualizarán los anexos con el motivo de la edición en el sistema."
            confirmationButton="Sí, actualizar promoción"
            closeButton="No, cancelar"
          />

          <Grid2 size={{ xs: 12, sm: 6, md: 6 }}>
            <FormExpedienteJuzgado
              handleSubmit={handleSubmitFEJ}
              formData={formData}
              setFormData={setFormData}
              errorMessages={errorMessages}
              isDisabled={true}
              irAruta={irAruta}
            />
          </Grid2>

          <Grid2 container spacing={1} sx={{ marginTop: 2 }}>
            <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
              <Typography fontWeight="bold">Actor</Typography>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6, md: 10 }}>
              <Typography sx={{ color: "var(--color-text-secondary)" }}>{formData.actor}</Typography>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
              <Typography fontWeight="bold">Demandado</Typography>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6, md: 10 }}>
              <Typography sx={{ color: "var(--color-text-secondary)" }}>
                {formData.demandado || ""}
              </Typography>
            </Grid2>
          </Grid2>

          <Box sx={{ marginTop: 2, marginBottom: 2 }}>
            <Divider />
          </Box>

          <Grid2 container spacing={2} sx={{ marginTop: 2 }}>
            <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography sx={{ minWidth: "150px" }}>Tipo promoción</Typography>
                <FormControl
                  fullWidth
                  variant="outlined"
                >
                  <InputLabel id="select-tipo-promocion-label"></InputLabel>
                  <Select
                    labelId="select-tipo-promocion-label"
                    name="tipoPromocion"
                    value={formData.tipoPromocion}
                    label=""
                    displayEmpty
                    renderValue={(selected) => {
                      if (!selected) {
                        return (
                          <span className="text-muted">Selecciona uno</span>
                        );
                      }
                      return selected === "ESCRITO" ? "Escrito" : "Oficio";
                    }}
                    disabled
                  >
                    <MenuItem value="ESCRITO">Escrito</MenuItem>
                    <MenuItem value="OFICIO">Oficio</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Grid2>

            <Grid2 size={{ xs: 12 }}>
              <Divider sx={{ my: 5 }} />
            </Grid2>
          </Grid2>
          <Grid2 container spacing={2} sx={{ mb: 2 }}>
            <Grid2 size={{ xs: 12 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography sx={{ minWidth: "150px", paddingBottom: "1.5rem" }}>Motivo edición:</Typography>
                <Box sx={{ flexGrow: 2 }}>
                  <TextField
                    name={"razonEdicion"}
                    multiline
                    placeholder="Describe brevemente el motivo de la edición..."
                    fullWidth
                    variant="outlined"
                    value={formData?.razonEdicion}
                    onChange={handleChange}
                    error={!!errors.razonEdicion}
                    helperText={
                      <Box display="flex" justifyContent="space-between">
                        <span>{errors.razonEdicion}</span>
                        <span>{`${formData?.razonEdicion.length}/150 caracteres`}</span>
                      </Box>
                    }
                    inputProps={{ maxLength: 150 }}
                    required={true}
                  />
                </Box>
              </Box>
            </Grid2>
          </Grid2>

          <Box sx={{ marginTop: 2, marginBottom: 2 }}>
            <Divider />
          </Box>

          <Grid2 container spacing={2} sx={{ mt: 2 }}>
            <Grid2 size={{ xs: 12 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography sx={{ minWidth: "150px" }}>Anexos</Typography>
                <Box sx={{ flexGrow: 2 }}>
                  {anexos.map((anexo, index) => (
                    <Grid2 container key={index} sx={{ mb: 1 }} alignItems="center">
                      <Grid2  xs={11}>
                        <TextField
                          label={`Anexo ${index + 1}`}
                          fullWidth
                          value={anexo}
                          onChange={(e) => handleAnexoChange(index, e.target.value)}
                          inputRef={(el) => (anexoRefs.current[index] = el)}
                          helperText={
                            anexosErrors[index] &&
                            "El anexo debe tener al menos 3 caracteres"
                          }
                          FormHelperTextProps={{
                            sx: {
                              color: anexosErrors[index] ? "var(--color-error)" : "inherit",
                            },
                          }}
                        />
                      </Grid2>
                      <Grid2>
                        <IconButton
                          aria-label="Eliminar anexo"
                          onClick={() => handleRemoveAnexo(index)}
                          sx={{ p: 1.5 }}
                        >
                          <DeleteIcon className='icon-color' />
                        </IconButton>
                      </Grid2>
                    </Grid2>
                  ))}

                  {/* Button anexos */}
                  <Grid2 size={{ xs: 12 }}>
                    <Button
                      className="button-validation"
                      startIcon={<AddCircleOutlineIcon />}
                      variant="contained"
                      onClick={handleAddAnexo}
                    >
                      Agregar Anexo
                    </Button>
                  </Grid2>
                </Box>
              </Box>
            </Grid2>
          </Grid2>
        </>
      )}
    </>
  );
}
