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
  } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const SalasTable = ({ salas, onDelete, onEdit }) => {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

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
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {salas
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((sala) => (
                  <TableRow
                    key={sala.id}
                    onClick={() => onEdit(sala)} // Acción al hacer click en la fila
                    hover // Agrega un efecto de hover
                    style={{ cursor: 'pointer' }} // Cambio del cursor al pasar por la fila
                  >
                    <TableCell>{sala.nombre}</TableCell>
                    <TableCell>{sala.juez}</TableCell>
                    <TableCell>{sala.juzgado}</TableCell>
                    <TableCell>{sala.bloque.horaInicial + ' - ' + sala.bloque.horaFinal}</TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="outlined"
                          size="small"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={(event) => {
                            event.stopPropagation();
                            onDelete(sala.id, sala.nombre); // Llama a la función de eliminar
                          }}
                        >
                          Borrar
                        </Button>
                      </Stack>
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
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={salas.length}
          rowsPerPage={rowsPerPage}
          page={page}
          labelRowsPerPage="Filas por página"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default SalasTable;