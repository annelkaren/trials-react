import { Grid2, TextField, IconButton, Box, Button, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

const Anexo = ({
  anexos,
  handleAnexoChange,
  handleRemoveAnexo,
  handleAddAnexo,
  anexosErrors,
  anexoRefs,
  isPreviewDemanda,
  handlePreviewAnexos,
  isEditable
}) => {
  return (
    <Grid2 size={{ xs: 12 }} mb={2}>
      {anexos.map((anexo, index) => (
        <Grid2 container alignItems="flex-start" key={index} sx={{ mt: 2 }}>
          <Grid2 xs>
            <TextField
              label="Anexos"
              placeholder="Ej: Identificación oficial, CURP"
              fullWidth
              InputProps={{
                readOnly: isPreviewDemanda,
              }}
              value={anexo}
              onChange={(e) => handleAnexoChange(index, e.target.value)}
              onBlur={handlePreviewAnexos}
              inputRef={(el) => (anexoRefs.current[index] = el)}
              helperText={
                anexosErrors[index]
                  ? "Describe el anexo brevemente (mínimo 3 caracteres). Ej: 'Contrato de servicios'"
                  : "Escribe los nombres separados por coma. La vista previa se actualiza en tiempo real."
              }
              FormHelperTextProps={{
                sx: {
                  color: anexosErrors[index] ? "var(--color-error)" : "var(--color-text-secondary)",
                },
              }}
            />
          </Grid2>

          {!isPreviewDemanda && (
            <Grid2>
              <IconButton
                aria-label="Eliminar anexo"
                onClick={() => handleRemoveAnexo(index)}
                sx={{ p: 1.5, mt: 0.5 }}
              >
                <DeleteIcon className='icon-color' />
              </IconButton>
            </Grid2>
          )}
        </Grid2>
      ))}
      {!isPreviewDemanda && (
        <Grid2 size={{ xs: 12 }}>
          <Box display="flex" justifyContent="flex-start" mt={2}>
            <Button
              className='button-validation'
              startIcon={<AddCircleOutlineIcon />}
              variant="contained"
              onClick={handleAddAnexo}
              disabled={isPreviewDemanda}
            >
              Agregar Anexo
            </Button>
          </Box>
        </Grid2>
      )}
    </Grid2>
  );
};

export default Anexo;
