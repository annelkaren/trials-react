import React from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Toolbar,
  Typography,
  Stack,
  Button,
} from '@mui/material';
import PaginationGeneric from '../../../components/Pagination/PaginationGeneric';

const SalasTable = ({ 
  salas, 
  onEdit,
  pageable, 
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage
   }) => {

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%', mb: 2 }}>
        <Toolbar>
          <Typography sx={{ flex: '1 1 100%' }} variant="h6" component="div">
            Lista de Salas
          </Typography>
        </Toolbar>
        <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
          <Table sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow>
                <TableCell>Sala</TableCell>
                <TableCell>Juez</TableCell>
                <TableCell>Juzgado</TableCell>
                <TableCell>Horario</TableCell>
                <TableCell>Estatus</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {salas
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((sala) => (
                  <TableRow
                    key={sala.id}
                    onClick={() => onEdit(sala)}
                    hover
                    style={{ cursor: 'pointer' }}
                  >
                    <TableCell>{sala.nombre}</TableCell>
                    <TableCell>{sala.juez}</TableCell>
                    <TableCell>{sala.juzgado}</TableCell>
                    <TableCell>{sala.bloque.horaInicial + ' - ' + sala.bloque.horaFinal}</TableCell>
                    <TableCell>
                      {sala.estado == "ACTIVE" ? <span>Activo</span> : <span>Inactivo</span>}
                    </TableCell>
                   
                  </TableRow>
                ))}
              {salas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No hay salas disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <PaginationGeneric
          pageable = {pageable}
          page = {page}
          setPage = {setPage}
          rowsPerPage = {rowsPerPage}
          setRowsPerPage = {setRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default SalasTable;