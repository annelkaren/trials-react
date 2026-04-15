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
import text from '../../../../assets/Glosario';

const TipoPartesTable = ({ tipoPartes, onDelete }) => {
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
      const newSelected = tipoPartes.map((parte) => parte.psid); // Usamos el ID del tipoParte
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, psid) => {
    const selectedIndex = selected.indexOf(psid);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, psid);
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

  const isSelected = (psid) => selected.indexOf(psid) !== -1;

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
              Lista de Tipos de Parte
            </Typography>
          )}
          {selected.length > 0 ? (
            <Tooltip title="Eliminar">
              <IconButton onClick={() => selected.forEach((psid) => onDelete(psid))}>
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          ) : null}
        </Toolbar>
        <TableContainer>
          <Table stickyHeader sx={{ minWidth: 750 }} aria-labelledby="tableTitle">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={selected.length > 0 && selected.length < tipoPartes.length}
                    checked={tipoPartes.length > 0 && selected.length === tipoPartes.length}
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
                <TableCell>{text.Id}</TableCell>
                <TableCell>{text.Nombre}</TableCell>
                <TableCell>{text.Estatus}</TableCell>
                <TableCell>{text.FechaAlta}</TableCell>
                <TableCell align="right">{text.Acciones}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tipoPartes
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((parte) => (
                  <TableRow
                    hover
                    onClick={(event) => handleClick(event, parte.psid)}
                    role="checkbox"
                    aria-checked={isSelected(parte.psid)}
                    tabIndex={-1}
                    key={parte.psid}
                    selected={isSelected(parte.psid)}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isSelected(parte.psid)}
                        onClick={(event) => {
                          event.stopPropagation(); 
                          handleClick(event, parte.psid); 
                        }}
                      />
                    </TableCell>
                    <TableCell>{parte.psid}</TableCell>
                    <TableCell>{parte.snombre}</TableCell>
                    <TableCell>{parte.sestado}</TableCell>
                    <TableCell>{new Date(parte.tfechaalta).toLocaleString()}</TableCell>
                    <TableCell align="right">
                      <button onClick={() => onDelete(parte.psid)}>Eliminar</button>
                    </TableCell>
                  </TableRow>
                ))}
              {tipoPartes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No hay tipos de parte disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={tipoPartes.length}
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

export default TipoPartesTable;
