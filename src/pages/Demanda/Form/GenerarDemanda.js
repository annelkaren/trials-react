import React from 'react';
import { Box, Button, Grid, Typography, Divider } from '@mui/material';

const GenerarDemanda = ({ handleButtonClick, handleClose, fechaHoraActual }) => {
  return (
    <Grid item xs={12}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          mb: 1,
          pb: 2,
        }}
      >
        <Box>
          <Button
            type="submit"
            variant="contained"
            className="button-save"
            onClick={handleButtonClick}
          >
            Guardar
          </Button>
          <Button
            variant="contained"
            className="button-close"
            onClick={handleClose}
            sx={{ ml: 2 }}
          >
            Cerrar
          </Button>
        </Box>

        <Grid
          item
          xs={12}
          sm={6}
          md={6}
          container
          justifyContent="flex-end"
          mt={1}
        >
          <Typography variant="body1">
            Fecha: {fechaHoraActual.fecha} | Hora: {fechaHoraActual.hora}
          </Typography>
        </Grid>
      </Box>
      <Divider />
    </Grid>
  );
};

export default GenerarDemanda;
