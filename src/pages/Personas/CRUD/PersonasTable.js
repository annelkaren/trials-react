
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
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PaginationGeneric from '../../../components/Pagination/PaginationGeneric';

const PersonasTable = ({ 
  personas, 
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
                <TableCell>Correo electrónico</TableCell>
                <TableCell>Celular</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {personas
                .map((item) => (
                  <TableRow 
                    key={item.id}
                    onClick={() => onEdit(item)}
                    hover
                    style={{ cursor: 'pointer' }}>
                    <TableCell>{item.nombre}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell>{item.celular}</TableCell>
                  </TableRow>
              ))}
              {personas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={18} align="center">
                    No hay registros disponibles.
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

export default PersonasTable;
