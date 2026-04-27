import React from 'react';
import { Grid, TextField } from '@mui/material';
import { onlyText } from '@/components/Caracteres/caracteresEspeciales';

const Demandado = ({
  demandadoTab,
  demandadoFisica,
  demandadoMoral,
  handleInputChange,
  setDemandadoFisica,
  setDemandadoMoral,
  errors,
  isEditable,
  materia
}) => {

  const handleFilteredInputChange = (event, setDemandadoState, fieldName, isPersonaMoral = false) => {
    const { value } = event.target;
    const filteredValue = isPersonaMoral ? value : onlyText(value);
    handleInputChange(
      { target: { name: fieldName, value: filteredValue } },
      setDemandadoState,
      fieldName
    );
  };

  return (
    <Grid container spacing={2} mt={1}>
      <Grid size={{ sm: 1 }}></Grid>
      <Grid size={{ xs: 10 }} ml={7}>
        {demandadoTab === 0 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Nombre(s)"
                name="nombreDemandado"
                fullWidth
                required={!isEditable}
                value={demandadoFisica.nombreDemandado}
                onChange={(e) =>
                  handleFilteredInputChange(e, setDemandadoFisica, 'nombreDemandado')
                }
                error={!!errors.nombreDemandado}
                helperText={errors.nombreDemandado}
                InputProps={{
                  readOnly: isEditable,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Apellido paterno"
                name="apellidoPaternoDemandado"
                fullWidth
                required={!isEditable}
                value={demandadoFisica.apellidoPaternoDemandado}
                onChange={(e) =>
                  handleFilteredInputChange(e, setDemandadoFisica, 'apellidoPaternoDemandado')
                }
                error={!!errors.apellidoPaternoDemandado}
                helperText={errors.apellidoPaternoDemandado}
                InputProps={{
                  readOnly: isEditable,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Apellido materno"
                name="apellidoMaternoDemandado"
                fullWidth
                value={demandadoFisica.apellidoMaternoDemandado}
                onChange={(e) =>
                  handleFilteredInputChange(e, setDemandadoFisica, 'apellidoMaternoDemandado')
                }
                InputProps={{
                  readOnly: isEditable,
                }}
              />
            </Grid>

          </Grid>
        )}

        {demandadoTab === 1 && (
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Nombre"
              name="nombreDemandadoMoral"
              fullWidth
              required={!isEditable}
              value={demandadoMoral.nombreDemandadoMoral}
              onChange={(e) =>
                handleFilteredInputChange(e, setDemandadoMoral, 'nombreDemandadoMoral', true)
              }
              error={!!errors.nombreDemandadoMoral}
              helperText={errors.nombreDemandadoMoral}
              InputProps={{
                readOnly: isEditable,
              }}
            />
          </Grid>
        )}
      </Grid>
    </Grid>
  );
};

export default Demandado;
