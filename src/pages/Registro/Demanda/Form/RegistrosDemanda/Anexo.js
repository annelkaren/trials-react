import { Grid, TextField, IconButton, Box, Button } from '@mui/material';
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
    <Grid item xs={10} mb={2} ml={7}>
      {anexos.map((anexo, index) => (
        <Grid container alignItems="center" key={index} sx={{ mt: 2 }}>
          <Grid item xs>
            <TextField
              label={`Anexos`}
              fullWidth
               InputProps={{
                  readOnly: isPreviewDemanda,
                }}
              value={anexo}
              onChange={(e) => handleAnexoChange(index, e.target.value)}
              onBlur={handlePreviewAnexos}
              inputRef={(el) => (anexoRefs.current[index] = el)}
              helperText={
                anexosErrors[index] &&
                "El anexo debe tener al menos 3 caracteres"
              }
              FormHelperTextProps={{
                style: {
                  color: anexosErrors[index] !== "" ? "#d32f2f" : "inherit",
                },
              }}
            />
            {!isEditable && (
              <p>Separe los anexos por una ',' y asegurese de verificar que se estan registrando correctamente en la parte inferior.</p>
            )}

          </Grid>

          {!isPreviewDemanda && (
            <Grid item>
              <IconButton onClick={() => handleRemoveAnexo(index)}>
                <DeleteIcon className='icon-color' />
              </IconButton>
            </Grid>
          )}



        </Grid>
      ))}
      {!isPreviewDemanda && (
        <Grid item xs={12}>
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
        </Grid>
      )}

    </Grid>
  );
};

export default Anexo;
