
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
import text from '../../../../assets/Glosario';
import EditIcon from '@mui/icons-material/Edit';

const MateriasTable = ({ materias, onDelete, onEdit }) => {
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
            Lista de Materias
          </Typography>
        </Toolbar>
        <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
          <Table stickyHeader sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow>
                {/* <TableCell>ID</TableCell> */}
                <TableCell>{text.Nombre}</TableCell>
                <TableCell>{text.Estatus}</TableCell>
                <TableCell>{text.FechaAlta}</TableCell>
                <TableCell align="right">{text.Acciones}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {materias
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((materia) => (
                  <TableRow key={materia.id}>
                    {/* <TableCell>{materia.id}</TableCell>  */}
                    <TableCell>{materia.nombre}</TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="outlined"
                          size="small"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={(event) => {
                            event.stopPropagation();
                            onDelete(materia.id); // Elimina la materia
                          }}
                        >
                          Borrar
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<EditIcon />}
                          onClick={(event) => {
                            event.stopPropagation();
                            onEdit(materia); // Llama a la función de edición
                          }}
                        >
                          Editar
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              {materias.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No hay materias disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={materias.length}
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

export default MateriasTable;
