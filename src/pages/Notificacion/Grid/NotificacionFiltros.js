
import React, { useState } from 'react';
import { Button, MenuItem, Select, FormControl, InputLabel, Grid, Typography, Box } from '@mui/material';

export default function NotificacionFiltros({ setTipo }) {
  const [ver, setVer] = useState('');

  const handleCreateList = () => {
    console.log("Crear lista con", { ver });
  };

  return (
    <Grid container spacing={2} alignItems="center" justifyContent="flex-end">

      <Grid item>
        <Box display="flex" alignItems="center">
          <Typography sx={{ marginRight: 1 }}>Tipo:</Typography>
          <FormControl sx={{ width: 300, marginRight: 5 }}>
            <InputLabel>TIPO</InputLabel>
            <Select
             defaultValue="ESTRADO"
              onChange={(e) => setTipo(e.target.value)}  
              label="TIPO"
            >
              <MenuItem value="ESTRADO">Estrado</MenuItem>
              <MenuItem value="CORREO_ELECTRONICO">Correo electronico</MenuItem>
              <MenuItem value="DOMICILIO">Domicilio</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Grid>

      <Grid item>
        <Box display="flex" alignItems="center">
          <Typography sx={{ marginRight: 1 }}>Ver:</Typography>
          <FormControl sx={{ width: 300 ,  marginRight: 5}}>
            <InputLabel>Ver</InputLabel>
            <Select
              value={ver}
              onChange={(e) => setVer(e.target.value)}
              label="Ver"
            >
              <MenuItem value="PENDIENTE_DE_ASIGNAR">Pendiente de asignar</MenuItem>
              <MenuItem value="ASIGNADO">Asignado</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Grid>

      <Grid item>
        <Button 
         type="button"
         variant="contained"
         className="button-save"
         onClick={handleCreateList}>
          Crear lista
        </Button>
      </Grid>
    </Grid>
  );
}
