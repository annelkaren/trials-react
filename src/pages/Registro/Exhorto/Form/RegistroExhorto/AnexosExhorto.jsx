import React, { forwardRef } from "react";
import { Box, Typography, Grid, TextField, IconButton, Button } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";

const AnexosExhorto = ({
  formData,
  handleAnexoChange,
  handleRemoveAnexo,
  handleAddAnexo,
  anexosErrors,
  anexoRefs,
}) => {
  return (
    <Grid size={{ xs: 12 }} mb={2}>


        {formData.anexos.map((anexo, index) => (
          <Grid container key={index} sx={{ mb: 1 }}>
            <Grid size={{ xs: 11 }}>
              <TextField
                label={`Anexo ${index + 1}`}
                fullWidth
                value={anexo}
                onChange={(e) => handleAnexoChange(index, e.target.value)}
                inputRef={(el) => (anexoRefs.current[index] = el)}
                helperText={
                  anexosErrors[index]
                    ? "Describe el anexo brevemente (mínimo 3 caracteres). Ej: 'Contrato de servicios'"
                    : "Escribe los nombres separados por coma."
                }
                FormHelperTextProps={{
                  style: {
                    color: anexosErrors[index] !== "" ? "#d32f2f" : "inherit",
                  },
                }}
              />
            </Grid>
            <Grid>
              <IconButton
                aria-label="Eliminar anexo"
                onClick={() => handleRemoveAnexo(index)}
                sx={{ p: 1.5 }}
              >
                <DeleteIcon className='icon-color' />
              </IconButton>
            </Grid>
          </Grid>
        ))}

        {/* Botón para agregar anexos */}
        <Grid size={{ xs: 12 }}>
          <Button
            className='button-validation'
            startIcon={<AddCircleOutlineIcon />}
            variant="contained"
            onClick={handleAddAnexo}
          >
            Agregar Anexo
          </Button>
        </Grid>
  
    </Grid>
  );
};

export default AnexosExhorto;
