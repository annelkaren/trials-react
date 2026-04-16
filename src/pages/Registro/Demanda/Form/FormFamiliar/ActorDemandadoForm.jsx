import { Grid2, TextField } from "@mui/material";

const ActorDemandadoForm = ({ data, handleInputChange, prefix, errors, formatPhoneCelNumbers, isEditable }) => {

  return (
    <>
      <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
        <TextField
          label="Nombre(s)"
          name={`${prefix}.nombre`}
          onChange={handleInputChange}
          fullWidth
          value={data.nombre}
          InputProps={{
            readOnly: isEditable,
          }}
          error={!!errors[`${prefix}.nombre`]}
          helperText={errors[`${prefix}.nombre`] || ''}
        />
      </Grid2>

      <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
        <TextField
          label="Apellido paterno"
          name={`${prefix}.apellidoPaterno`}
          onChange={handleInputChange}
          fullWidth
          value={data.apellidoPaterno}
          InputProps={{
            readOnly: isEditable,
          }}
          error={!!errors[`${prefix}.apellidoPaterno`]}
          helperText={errors[`${prefix}.apellidoPaterno`] || ''}
        />
      </Grid2>

      <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
        <TextField
          label="Apellido materno"
          name={`${prefix}.apellidoMaterno`}
          onChange={handleInputChange}
          fullWidth
          value={data.apellidoMaterno}
          InputProps={{
            readOnly: isEditable,
          }}
          error={!!errors[`${prefix}.apellidoMaterno`]}
          helperText={errors[`${prefix}.apellidoMaterno`] || ''}
        />
      </Grid2>

      <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
        <TextField
          label="CURP"
          name={`${prefix}.curp`}
          onChange={handleInputChange}
          fullWidth
          inputProps={{ maxLength: 19 }}
          value={data.curp}
          InputProps={{ readOnly: isEditable }}
          error={!!errors[`${prefix}.curp`]}
          helperText={
            errors[`${prefix}.curp`] || (
              <span>
                Consulta la CURP en{' '}
                <a href="https://www.gob.mx/curp/" target="_blank" rel="noopener noreferrer">
                  www.gob.mx/curp
                </a>
              </span>
            )
          }
        />
      </Grid2>

      <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
        <TextField
          label="INE"
          name={`${prefix}.ine`}
          onChange={handleInputChange}
          fullWidth
          value={data.ine}
          InputProps={{
            readOnly: isEditable,
          }}
          error={!!errors[`${prefix}.ine`]}
          helperText={errors[`${prefix}.ine`] || ''}
        />
      </Grid2>

      {prefix === 'actor' && (
        <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            label="Celular"
            name={`${prefix}.celular`}
            onChange={handleInputChange}
            fullWidth
            value={formatPhoneCelNumbers(data.celular)}
            InputProps={{
              readOnly: isEditable,
            }}
            error={!!errors[`${prefix}.celular`]}
            helperText={errors[`${prefix}.celular`] || ''}
            inputProps={{ maxLength: 14 }}
          />
        </Grid2>
      )}

      <Grid2 size={{ xs: 12, md: 8 }}>
        <TextField
          label="Domicilio"
          name={`${prefix}.domicilio`}
          onChange={handleInputChange}
          fullWidth
          value={data.domicilio}
          InputProps={{
            readOnly: isEditable,
          }}
          error={!!errors[`${prefix}.domicilio`]}
          helperText={errors[`${prefix}.domicilio`] || ''}
        />
      </Grid2>

      {prefix === 'actor' && (
        <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            label="Correo electrónico"
            name={`${prefix}.correoElectronico`}
            onChange={handleInputChange}
            fullWidth
            value={data.correoElectronico}
            InputProps={{
              readOnly: isEditable,
            }}
            error={!!errors[`${prefix}.correoElectronico`]}
            helperText={errors[`${prefix}.correoElectronico`] || ''}
          />
        </Grid2>
      )}
    </>
  )


}


export default ActorDemandadoForm;
