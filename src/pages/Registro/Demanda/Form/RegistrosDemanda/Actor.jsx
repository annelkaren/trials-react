import React from 'react';
import { Grid, TextField } from '@mui/material';
import { onlyText } from '@/components/Caracteres/caracteresEspeciales';

const Actor = ({
  actorTab,
  actorFisica,
  actorMoral,
  handleInputChange,
  setActorFisica,
  setActorMoral,
  errors,
  isEditable,
  materia
}) => {

  const handleFilteredInputChange = (event, setActorState, fieldName, isPersonaMoral = false) => {

    const { value } = event.target;
    const filteredValue = isPersonaMoral ? value : onlyText(value);
    handleInputChange({ target: { name: fieldName, value: filteredValue } }, setActorState, fieldName);
  };

  return (
    <Grid container spacing={2} mt={1}>
      <Grid size={{ sm: 1 }}></Grid>
      <Grid size={{ xs: 10 }} ml={7}>
        {actorTab === 0 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Nombre(s)"
                name="nombreActor"
                fullWidth
                required={!isEditable}
                value={actorFisica.nombreActor}
                onChange={(e) => handleFilteredInputChange(e, setActorFisica, 'nombreActor')}
                error={!!errors.nombreActor}
                helperText={errors.nombreActor}
                InputProps={{
                  readOnly: isEditable,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Apellido paterno"
                name="apellidoPaternoActor"
                fullWidth
                required={!isEditable}
                value={actorFisica.apellidoPaternoActor}
                onChange={(e) => handleFilteredInputChange(e, setActorFisica, 'apellidoPaternoActor')}
                error={!!errors.apellidoPaternoActor}
                helperText={errors.apellidoPaternoActor}
                InputProps={{
                  readOnly: isEditable,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Apellido materno"
                name="apellidoMaternoActor"
                fullWidth
                value={actorFisica.apellidoMaternoActor}
                onChange={(e) => handleFilteredInputChange(e, setActorFisica, 'apellidoMaternoActor')}
                InputProps={{
                  readOnly: isEditable,
                }}
              />
            </Grid>

          </Grid>
        )}

        {actorTab === 1 && (
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Nombre"
              name="nombreActorMoral"
              fullWidth
              required={!isEditable}
              value={actorMoral.nombreActorMoral}
              onChange={(e) => handleFilteredInputChange(e, setActorMoral, 'nombreActorMoral', true)}
              error={!!errors.nombreActorMoral}
              helperText={errors.nombreActorMoral}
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

export default Actor;
