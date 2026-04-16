import { Box, Checkbox, Chip, Divider, FormControl, FormControlLabel, FormHelperText, Grid2, MenuItem, Paper, Radio, RadioGroup, Select, Tab, Tabs, TextField, Tooltip, Typography } from "@mui/material";
import ErrorIcon from "@mui/icons-material/Error";
import ActorDemandadoForm from "./ActorDemandadoForm";
import ConfirmationModal from "@/components/Modal/ConfirmationModal";
import Acciones from "@/components/Acciones/Acciones";
import AnexosPreview from "@/components/Anexos/AnexosPreview";
import Anexo from "../RegistrosDemanda/Anexo";
import { TIPOS_JUICIO } from "@/shared/constants/tiposJuicio";
import { formatPhoneCelNumbers } from "@/shared/Util";
import { useFormDemandaFamiliar } from "./useFormDemandaFamiliar";

export default function FormDemandaFamiliar({
  data,
  handleEditDemanda,
  onSave,
  juicioId,
  setSaveLocalStorage,
  setCerrarFuncion,
  tipoDemandaSeleccionada,
  isPreviewDemanda: isPreviewDemandaProp,
  setIsPreviewDemanda: setIsPreviewDemandaProp,
}) {
  const {
    tabvalue,
    modalOpen,
    setModalOpen,
    domicilioGeneralSeleccionado,
    juzgados,
    juzgado,
    errors,
    motivoEdicion,
    setMotivoEdicion,
    nuevoDocumento,
    setNuevoDocumento,
    effectiveIsPreview,
    effectiveSetIsPreview,
    anexosErrors,
    previewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
    handleTabChange,
    handleInputChange,
    handleChangeDomicilioGeneral,
    handleJuzgadoChange,
    handleDeleteTiposJuiciosGenerales,
    handleButtonSave,
    handleClose,
    handleConfirmSave,
    actualizarAnexos,
  } = useFormDemandaFamiliar({
    data,
    onSave,
    juicioId,
    setSaveLocalStorage,
    setCerrarFuncion,
    tipoDemandaSeleccionada,
    isPreviewDemanda: isPreviewDemandaProp,
    setIsPreviewDemanda: setIsPreviewDemandaProp,
  });

  const tieneErroresActor = Object.keys(errors).some(
    (k) =>
      k.startsWith("actor.") ||
      k === "general.nombreAbogado" ||
      k === "general.cedulaAbogado" ||
      k === "general.correoAbogado"
  );
  const tieneErroresDemandado = Object.keys(errors).some((k) => k.startsWith("demandado."));
  const tieneErroresGeneral = Object.keys(errors).some(
    (k) => k === "ultimoDomicilioFamiliar" || k === "domicilioAcreedor" || k === "tipoJucios"
  );

  const formulario = () => (
    <Box className="card-form">
      <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: "bold" }}>
        {tipoDemandaSeleccionada?.nombreJuicio}
      </Typography>
      <Divider sx={{ mb: 3 }} />
      <form>
        <Grid2 container spacing={2} sx={{ flex: 1, overflowY: "auto" }}>
          <Grid2 size={{ xs: 12 }}>
            <Tabs value={tabvalue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
              <Tab
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    Actor
                    {tieneErroresActor && <ErrorIcon color="error" fontSize="small" />}
                  </Box>
                }
              />
              <Tab
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    Demandado
                    {tieneErroresDemandado && <ErrorIcon color="error" fontSize="small" />}
                  </Box>
                }
              />
              <Tab
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    General
                    {tieneErroresGeneral && <ErrorIcon color="error" fontSize="small" />}
                  </Box>
                }
              />
              <Tab label="Documentos" />
            </Tabs>
          </Grid2>

          {/* Tab 0: Actor */}
          {tabvalue === 0 && (
            <>
              <ActorDemandadoForm
                data={nuevoDocumento.actor}
                handleInputChange={handleInputChange}
                prefix="actor"
                errors={errors}
                formatPhoneCelNumbers={formatPhoneCelNumbers}
                isEditable={effectiveIsPreview}
              />

              <Grid2 size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      disabled={data || effectiveIsPreview ? true : false}
                      checked={nuevoDocumento.general.tieneAbogado === 1}
                      onChange={(e) =>
                        setNuevoDocumento((prevState) => ({
                          ...prevState,
                          general: {
                            ...prevState.general,
                            tieneAbogado: e.target.checked ? 1 : 0,
                          },
                        }))
                      }
                      color="primary"
                    />
                  }
                  label="Tiene abogado"
                />
              </Grid2>

              {nuevoDocumento.general.tieneAbogado === 1 && (
                <>
                  <Grid2 size={{ xs: 4 }}>
                    <TextField
                      label="Nombre del abogado"
                      name="general.nombreAbogado"
                      InputProps={{ readOnly: effectiveIsPreview }}
                      fullWidth
                      value={nuevoDocumento.general.nombreAbogado}
                      onChange={handleInputChange}
                      error={!!errors["general.nombreAbogado"]}
                      helperText={errors["general.nombreAbogado"] || ""}
                    />
                  </Grid2>

                  <Grid2 size={{ xs: 4 }}>
                    <TextField
                      label="Cédula profesional"
                      name="general.cedulaAbogado"
                      InputProps={{ readOnly: effectiveIsPreview }}
                      fullWidth
                      value={nuevoDocumento.general.cedulaAbogado}
                      onChange={handleInputChange}
                      error={!!errors["general.cedulaAbogado"]}
                      helperText={errors["general.cedulaAbogado"] || ""}
                    />
                  </Grid2>

                  <Grid2 size={{ xs: 4 }}>
                    <TextField
                      label="Correo del abogado"
                      name="general.correoAbogado"
                      fullWidth
                      value={nuevoDocumento.general.correoAbogado}
                      InputProps={{ readOnly: effectiveIsPreview }}
                      onChange={handleInputChange}
                      error={!!errors["general.correoAbogado"]}
                      helperText={errors["general.correoAbogado"] || ""}
                    />
                  </Grid2>
                </>
              )}
            </>
          )}

          {/* Tab 1: Demandado */}
          {tabvalue === 1 && (
            <ActorDemandadoForm
              data={nuevoDocumento.demandado}
              handleInputChange={handleInputChange}
              prefix="demandado"
              isEditable={effectiveIsPreview}
              errors={errors}
              formatPhoneCelNumbers={formatPhoneCelNumbers}
            />
          )}

          {/* Tab 2: General */}
          {tabvalue === 2 && (
            <Grid2 container spacing={2} mt={2}>
              {/* Sección de Juicios */}
              <Grid2 size={{ xs: 12, md: 6 }}>
                <Typography fontWeight="bold" gutterBottom>
                  Juicios seleccionados
                </Typography>
                <Paper elevation={1} sx={{ padding: 2, minHeight: 64, flex: 1, overflowY: "auto", mb: 2 }}>
                  {nuevoDocumento.general.tiposJuicios.length === 0 ? (
                    <Typography variant="body2" color="textSecondary">
                      Ningún juicio seleccionado aún. Usa el selector de abajo para agregar.
                    </Typography>
                  ) : (
                    nuevoDocumento.general.tiposJuicios.map((j) => (
                      <Chip
                        sx={{ mx: 1, mb: 1 }}
                        key={j.id}
                        id={j.id}
                        label={j.nombre}
                        onDelete={() => {
                          if (!effectiveIsPreview) {
                            handleDeleteTiposJuiciosGenerales(j);
                          }
                        }}
                      />
                    ))
                  )}
                </Paper>

                <Tooltip
                  title="Divorcio unilateral y bilateral son mutuamente excluyentes."
                  placement="top"
                >
                  <Typography
                    fontWeight="bold"
                    gutterBottom
                    sx={{ cursor: "help", textDecoration: "underline dotted" }}
                  >
                    Juicios a tramitar
                  </Typography>
                </Tooltip>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Selecciona uno o más juicios. Puedes combinar tipos compatibles.
                </Typography>

                <FormControl fullWidth error={!!errors.tipoJucios} required variant="outlined">
                  <Select
                    labelId="select-juzgado-label"
                    value={juzgado}
                    readOnly={effectiveIsPreview}
                    onChange={handleJuzgadoChange}
                    label="Juzgado"
                    fullWidth
                    required
                    displayEmpty
                    renderValue={juzgado !== "" ? undefined : () => "Seleccionar juicio"}
                  >
                    {juzgados.map((j) => (
                      <MenuItem key={j.id} value={j.id}>
                        {j.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{errors?.tipoJucios || ""}</FormHelperText>
                </FormControl>
              </Grid2>

              {/* Divider Vertical */}
              <Grid2 size={{ xs: 12, md: 1 }}>
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{ display: { xs: "none", md: "block" }, height: "100%" }}
                />
              </Grid2>

              {/* Último domicilio familiar */}
              <Grid2 size={{ xs: 12, md: 5 }}>
                <Typography fontWeight="bold" gutterBottom>
                  Último domicilio familiar
                </Typography>
                <RadioGroup
                  onChange={(e) => {
                    if (!effectiveIsPreview) {
                      handleChangeDomicilioGeneral(e);
                    }
                  }}
                  value={domicilioGeneralSeleccionado}
                >
                  <FormControlLabel
                    value="1"
                    control={<Radio disabled={effectiveIsPreview} />}
                    label="Mismo que el domicilio del actor"
                  />
                  <FormControlLabel
                    value="2"
                    control={<Radio disabled={effectiveIsPreview} />}
                    label="Mismo que el domicilio del demandado"
                  />
                  <FormControlLabel
                    value="3"
                    control={<Radio disabled={effectiveIsPreview} />}
                    label="Otro domicilio"
                  />
                </RadioGroup>

                <TextField
                  label="Domicilio"
                  name="ultimoDomicilioFamiliar"
                  onChange={handleInputChange}
                  fullWidth
                  value={nuevoDocumento.ultimoDomicilioFamiliar}
                  InputProps={{
                    readOnly:
                      (domicilioGeneralSeleccionado !== "3" && effectiveIsPreview) ||
                      effectiveIsPreview,
                  }}
                  error={!!errors["ultimoDomicilioFamiliar"]}
                  helperText={errors["ultimoDomicilioFamiliar"] || ""}
                />

                {nuevoDocumento.general.tiposJuicios.some((item) => item.nombre === TIPOS_JUICIO.ALIMENTOS) && (
                  <TextField
                    sx={{ mt: 2 }}
                    label="Domicilio acreedor"
                    name="domicilioAcreedor"
                    onChange={handleInputChange}
                    fullWidth
                    value={nuevoDocumento.domicilioAcreedor}
                    disabled={data || effectiveIsPreview}
                    error={!!errors["domicilioAcreedor"]}
                    helperText={errors["domicilioAcreedor"] || ""}
                  />
                )}
              </Grid2>

              {/* Motivo de edición */}
              {data && (
                <>
                  <Grid2 size={{ xs: 12 }}>
                    <Divider sx={{ mt: 2, mb: 2, width: "100%" }} />
                  </Grid2>
                  <Grid2 size={{ xs: 12 }}>
                    <TextField
                      label="Motivo de edición"
                      disabled={effectiveIsPreview}
                      name="motivoEdicion"
                      onChange={(e) => setMotivoEdicion(e.target.value)}
                      fullWidth
                      value={motivoEdicion}
                    />
                  </Grid2>
                </>
              )}
            </Grid2>
          )}

          {/* Tab 3: Documentos — Anexos */}
          {tabvalue === 3 && (
            <Grid2 container spacing={2} sx={{ mt: 2 }}>
              <Anexo
                anexos={nuevoDocumento.anexos}
                handleAnexoChange={handleAnexoChange}
                handleRemoveAnexo={handleRemoveAnexo}
                handleAddAnexo={handleAddAnexo}
                anexosErrors={anexosErrors}
                anexoRefs={anexoRefs}
                isPreviewDemanda={effectiveIsPreview}
                handlePreviewAnexos={handlePreviewAnexos}
                isEditable={false}
              />
              <AnexosPreview previewAnexos={previewAnexos} />
            </Grid2>
          )}
        </Grid2>
      </form>
    </Box>
  );

  return (
    <>
      {data && <Acciones accion1={() => actualizarAnexos(handleEditDemanda)} accion2={handleClose} />}

      <ConfirmationModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          effectiveSetIsPreview(false);
        }}
        onConfirm={handleButtonSave}
        title="¿Generar demanda?"
        message={<>Se registrará la demanda en el sistema y se descargará automáticamente un sello en PDF. Esta acción no se puede deshacer.{formulario()}</>}
        confirmationButton="Sí, generar demanda"
        closeButton="No, cancelar"
        maxWidth="90%"
      />

      {formulario()}
    </>
  );
}
