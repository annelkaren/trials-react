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
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import FileDownloadDoneIcon from '@mui/icons-material/FileDownloadDone';
import PlagiarismIcon from '@mui/icons-material/Plagiarism';
const OficialiasTable = ({
  oficialias,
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
                <TableCell>Tipo</TableCell>
                <TableCell>Juzgado</TableCell>
                <TableCell align="left">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {oficialias
                .map((oficialia) => (
                  <TableRow
                    key={oficialia.id}
                    onClick={() => onEdit(oficialia)} // Acción al hacer click en la fila
                    hover // Agrega un efecto de hover
                    style={{ cursor: 'pointer' }} // Cambio del cursor al pasar por la fila
                  >
                    <TableCell>{oficialia.nombre}</TableCell>
                    <TableCell>{oficialia.materiaNombresList}</TableCell>
                    <TableCell>{oficialia.tipoOficialiaNombre}</TableCell>
                    <TableCell>{oficialia.juzgadoNombre}</TableCell>
                    <TableCell align="center">
                      <Tooltip align="center" title="Digitalización">{<PlagiarismIcon />} </Tooltip>
                      <Tooltip title="Digitalización">{<FileDownloadDoneIcon />} </Tooltip>
                      <Tooltip title="Digitalización"
                        onClick={(event) => {
                          event.stopPropagation();
                          onDelete(oficialia); // Llama a la función de eliminar
                        }}
                      >{<DeleteIcon />} </Tooltip>
                      {/* <Stack direction="row" spacing={1}>
                        <Tooltip title="Eliminar">
                          <Button
                            variant="outlined"
                            size="small"
                            color="error"
                            onClick={(event) => {
                              event.stopPropagation();
                              onDelete(oficialia.id, oficialia.oficialiaNombre); // Llama a la función de eliminar
                            }}
                          >
                            <DeleteIcon />
                          </Button>
                        </Tooltip>
                      </Stack> */}
                    </TableCell>
                  </TableRow>
                ))}
              {oficialias.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No hay oficialias disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <PaginationGeneric
          pageable={pageable}
          page={page}
          setPage={setPage}
          rowsPerPage={rowsPerPage}
          setRowsPerPage={setRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default OficialiasTable;
