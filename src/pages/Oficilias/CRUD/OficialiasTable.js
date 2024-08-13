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
  Checkbox,
  Toolbar,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { alpha } from '@mui/material/styles';

const OficialiasTable = ({ oficialias, onDelete }) => {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [selected, setSelected] = React.useState([]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelected = oficialias.map((oficialias) => oficialias.pnid); // Aquí usamos el ID de la materia
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, pnid) => {
    const selectedIndex = selected.indexOf(pnid);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, pnid);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);
  };

  const isSelected = (pnid) => selected.indexOf(pnid) !== -1;

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%', mb: 2 }}>
        <Toolbar
          sx={{
            pl: { sm: 2 },
            pr: { xs: 1, sm: 1 },
            ...(selected.length > 0 && {
              bgcolor: (theme) =>
                alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity),
            }),
          }}
        >
          {selected.length > 0 ? (
            <Typography sx={{ flex: '1 1 100%' }} color="inherit" variant="subtitle1" component="div">
              {selected.length} seleccionados
            </Typography>
          ) : (
            <Typography sx={{ flex: '1 1 100%' }} variant="h6" id="tableTitle" component="div">
              Lista de Oficialias
            </Typography>
          )}
          {selected.length > 0 ? (
            <Tooltip title="Eliminar">
              <IconButton onClick={() => selected.forEach((pnid) => onDelete(pnid))}>
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          ) : null}
        </Toolbar>
        <TableContainer>
          <Table sx={{ minWidth: 750 }} aria-labelledby="tableTitle">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={selected.length > 0 && selected.length < oficialias.length}
                    checked={oficialias.length > 0 && selected.length === oficialias.length}
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
                <TableCell>ID</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Fecha de Alta</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {oficialias
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((oficialias) => (
                  <TableRow
                    hover
                    onClick={(event) => handleClick(event, oficialias.pnid)}
                    role="checkbox"
                    aria-checked={isSelected(oficialias.pnid)}
                    tabIndex={-1}
                    key={oficialias.pnid}
                    selected={isSelected(oficialias.pnid)}
                  >

                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isSelected(oficialias.pnid)}
                        onClick={(event) => {
                          event.stopPropagation(); 
                          handleClick(event, oficialias.pnid); 
                        }}
                      />
                    </TableCell>
                    <TableCell>{oficialias.pnid}</TableCell>
                    <TableCell>{oficialias.snombre}</TableCell>
                    <TableCell>{oficialias.stipo}</TableCell>
                    <TableCell>{new Date(oficialias.tfechaalta).toLocaleString()}</TableCell>
                    <TableCell align="right">
                      <button onClick={() => onDelete(oficialias.pnid)}>Eliminar</button>
                    </TableCell>
                  </TableRow>
                ))}
              {oficialias.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No hay oficialias disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={oficialias.length}
          rowsPerPage={rowsPerPage}
          page={page}
          labelRowsPerPage="Filas por página" // Texto en español
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`} // Texto en español
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default OficialiasTable;
