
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
import EditIcon from '@mui/icons-material/Edit';

const PersonasTable = ({ personas, onDelete, onEdit }) => {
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
            Lista de Personas
          </Typography>
        </Toolbar>
        <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
          <Table sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow>
                {/* <TableCell padding="checkbox"></TableCell> Quita el Checkbox aquí */}
                <TableCell>Nombre</TableCell>
                <TableCell>Apellido Paterno</TableCell>
                <TableCell>Apellido Materno</TableCell>
                <TableCell>CURP</TableCell>
                <TableCell>RFC</TableCell>
                <TableCell>Sexo</TableCell>
                <TableCell>Correo</TableCell>
                <TableCell>Teléfono</TableCell>
                <TableCell>Celular</TableCell>
                <TableCell>Fecha de Nacimiento</TableCell>
                <TableCell>Estado Civil</TableCell>
                <TableCell>Ocupación</TableCell>
                <TableCell>Escolaridad</TableCell>
                <TableCell>Municipio de Nacimiento</TableCell>
                <TableCell>Estado de Nacimiento</TableCell>
                <TableCell>Domicilio</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Fecha de Alta</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {personas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((persona) => (
                <TableRow key={persona.id}>
                  <TableCell>{persona.nombre}</TableCell>
                  <TableCell>{persona.apellidoPaterno}</TableCell>
                  <TableCell>{persona.apellidoMaterno}</TableCell>
                  <TableCell>{persona.curp}</TableCell>
                  <TableCell>{persona.rfc}</TableCell>
                  <TableCell>{persona.sexo}</TableCell>
                  <TableCell>{persona.correoElectronico}</TableCell>
                  <TableCell>{persona.telefono}</TableCell>
                  <TableCell>{persona.celular}</TableCell>
                  <TableCell>{persona.fechaNacimiento}</TableCell>
                  <TableCell>{persona.estadoCivil}</TableCell>
                  <TableCell>{persona.ocupacion}</TableCell>
                  <TableCell>{persona.escolaridad}</TableCell>
                  <TableCell>{persona.municipioNacimiento}</TableCell>
                  <TableCell>{persona.estadoNacimiento}</TableCell>
                  <TableCell>{persona.domicilio}</TableCell>
                  <TableCell>{persona.estado}</TableCell>
                  <TableCell>{persona.audit.fechaAlta}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1}>
                      <Button
                        variant="outlined"
                        size="small"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={(event) => {
                          event.stopPropagation(); 
                          console.log(`ID a eliminar: ${persona.id}`); // Para depuración
                          onDelete(persona.id); // Aquí debería pasar el ID correcto para eliminar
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
                          console.log(`Editando persona con ID: ${persona.id}`);
                          onEdit(persona); // Llama para editar persona
                        }}
                      >
                        Editar
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {personas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={18} align="center">
                    No hay personas disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={personas.length}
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

export default PersonasTable;
