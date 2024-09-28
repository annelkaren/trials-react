import {  Grid, TextField } from "@mui/material";

const ActorDemandadoForm = ({ data, handleInputChange, prefix } ) => {

  return (
    <>
      <Grid item xs={4}>
        <TextField
          label="Nombre(s)"
          name={`${prefix}.nombre`}
          onChange={handleInputChange}
          fullWidth
          value={data.nombre}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          label="Apellido paterno"
          name={`${prefix}.apellidoPaterno`}
          onChange={handleInputChange}
          fullWidth
          value={data.apellidoPaterno}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          label="Apellido materno"
          name={`${prefix}.apellidoMaterno`}
          onChange={handleInputChange}
          fullWidth
          value={data.apellidoMaterno}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          label="CURP"
          name={`${prefix}.curp`}
          onChange={handleInputChange}
          fullWidth
          value={data.curp}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          label="INE"
          name={`${prefix}.ine`}
          onChange={handleInputChange}
          fullWidth
          value={data.ine}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          label="Celular"
          name={`${prefix}.celular`}
          onChange={handleInputChange}
          fullWidth
          value={data.celular}
        />
      </Grid>

      <Grid item xs={8}>
        <TextField
          label="Domicilio"
          name={`${prefix}.domicilio`}
          onChange={handleInputChange}
          fullWidth
          value={data.domicilio}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          label="Correo electrónico"
          name={`${prefix}.correoElectronico`}
          onChange={handleInputChange}
          fullWidth
          value={data.correoElectronico}
        />
      </Grid>

    </>
  )


}


export default ActorDemandadoForm;