import React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableRow, Paper, Typography, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';  

export default function DemandaTable({ datos }) {
  const navigate = useNavigate();

  const handleCellClick = (nombreJuicio, materia, juicioId) => {

    const formDemanda = '/api/workflow/demanda/add';
    const formFamiliar = '/api/workflow/demanda/familiar';

    const materiaFamiliar = (materia === 'FAMILIAR' && nombreJuicio === 'Familiar (Tradicional)');
    const navegateForm = materiaFamiliar ? formDemanda : (materia === 'FAMILIAR' ? formFamiliar : formDemanda);

    navigate(navegateForm, {
      state: { juicioId, nombreJuicio, materia }
    });

  };

  return (
    <Box mb={3}>
      <TableContainer component={Paper}>
        <Table>
          <TableBody>
            {datos.map(({ materia, juicios }) => (
              <React.Fragment key={materia}>
                <TableRow>
                  <TableCell colSpan={2} align="left">
                    <Typography variant="h6" component="p">
                      {materia}
                    </Typography>
                  </TableCell>
                </TableRow>
                
                {juicios.map((juicio) => (
                  <TableRow
                    key={juicio.id}
                    sx={{
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.100)',
                        cursor: 'pointer',  
                      },
                    }}
                    onClick={() => handleCellClick(juicio.nombre, materia, juicio.id)} 
                  >
                    <TableCell>{juicio.nombre}</TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
