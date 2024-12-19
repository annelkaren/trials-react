import React, { useState, useRef, useEffect } from "react";
import {
  TextField,
  Divider,
  FormHelperText,
  FormControl,
  Typography,
  Grid,
  Select,
  MenuItem,
  Box,
  Table,
  TableContainer,
  TableBody,
  TableCell,
  TableHead,
  TableRow
} from "@mui/material";
import { useLocation } from "react-router-dom";
import { TranscribeSharp } from "@mui/icons-material";

export default function FormTransferencia({personalTurnadoOptions, personaEntrega}) {
  const location = useLocation();
  const [error, setError] =useState({});
  const [transferenciaData, setTransferenciaData] = useState({
    personaEntregaId: '',
    personaRecibeId: '',
    transferencia: []
  });

  const [personaRecibe, setPersonaRecibe] = useState('');

  const handleChange = (event) =>{

    const { name, value } = event.target;

    console.log(value);

    setPersonaRecibe(value);

  }

  useEffect(()=>{

  });

  return (
    <div>
      <form>
        <Grid container spacing={1} sx={{ marginTop: 2 }}>
          <Grid item xs={12} sm={4} md={2}>
            <Typography>Entrega: </Typography>
          </Grid>
          <Grid item xs={12} sm={8} md={10}>
            <TextField value={"Fernando Oficial Mayor del Juzgado"} fullWidth disabled/>
          </Grid>
          <Grid item xs={12} sm={4} md={2}>
            <Typography>Recibe: </Typography>
          </Grid>
          <Grid item xs={12} sm={8} md={10}>
            <FormControl fullWidth variant="outlined">
                <Select
                    labelId="select-tribunal-label"
                    name="tribunal"
                    label="Tribunal"
                    error={!!error.personaRecibe}
                    value={personaRecibe}
                    required
                    onChange={handleChange}
                >
                    { personalTurnadoOptions.map((persona) => (
                        <MenuItem key={persona.id} value={persona.id}>
                            {persona.nombre}
                        </MenuItem>
                    ))}
                </Select>
                <FormHelperText >{error.personaRecibe || ''}</FormHelperText>
            </FormControl>
          </Grid>
        </Grid>

        <Box sx={{ marginTop: 2, marginBottom: 2 }}>
          <Divider />
        </Box>

        <Typography variant="h7" align="left" sx={{ mb: 2 }}>Expedientes / Piezas</Typography>

        <TableContainer sx={{ maxHeight: 600, overflowY: "auto" }}>
                <Table stickyHeader sx={{ minWidth: 750 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell className="table-header" align="center">
                        No.
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Expediente
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Concepto
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Fecha de término
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {transferenciaData.transferencia.map((item, index) => {
                      return (
                        <TableRow
                          key={item.id}
                          hover
                        >
                          <TableCell>
                            {index+1}
                          </TableCell>   
                          <TableCell align="center">
                            {item.expediente}
                          </TableCell>
                          <TableCell align="center">{item.concepto}</TableCell>
                          <TableCell align="center">
                            {new Date(item.fechaTermino).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {transferenciaData.transferencia.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          No hay registros disponibles.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
      </form>
    </div>
  );
}
