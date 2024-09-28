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
  TablePagination,
  Toolbar,
  Typography,
  Stack,
  Button,
  Tooltip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PaginationGeneric from '../../../components/Pagination/PaginationGeneric';

const JuzgadosTable = ({ 
  juzgados, 
  onDelete, 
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
        <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
          <Table sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Materia</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {juzgados
                .map((juzgado) => (
                  <TableRow
                    key={juzgado.id}
                    onClick={() => onEdit(juzgado)} // Acción al hacer click en la fila
                    hover // Agrega un efecto de hover
                    style={{ cursor: 'pointer' }} // Cambio del cursor al pasar por la fila
                  >
                    <TableCell>{juzgado.nombre}</TableCell>
                    <TableCell>{juzgado.materia}</TableCell>
                    <TableCell>
                      {juzgado.estado === "ACTIVE" ? <span>ACTIVO</span> : <span>INACTIVO</span>}
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1}>
                      <Tooltip title="Eliminar">
                        <Button
                          variant="outlined"
                          size="small"
                          color="error"
                          onClick={(event) => {
                            event.stopPropagation();
                            onDelete(juzgado.id, juzgado.nombre); // Llama a la función de eliminar
                          }}
                        >
                          <DeleteIcon />
                        </Button>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              {juzgados.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No hay juzgados disponibles.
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

export default JuzgadosTable;
