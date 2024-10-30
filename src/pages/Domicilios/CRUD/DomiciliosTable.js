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
import text from '../../../assets/Glosario';

const DomiciliosTable = ({ domicilios, onDelete }) => {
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
      const newSelected = domicilios.map((domicilios) => domicilios.psid); // Aquí usamos el ID de la domicilios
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
              Lista de Domicilios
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
                    indeterminate={selected.length > 0 && selected.length < domicilios.length}
                    checked={domicilios.length > 0 && selected.length === domicilios.length}
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
                <TableCell>{text.Id}</TableCell>
                <TableCell>{text.Calle}</TableCell>
                <TableCell>{text.NInterior}</TableCell>
                <TableCell>{text.Colonia}</TableCell>
                <TableCell align="right">{text.Acciones}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {domicilios
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((domicilios) => (
                  <TableRow
                    hover
                    onClick={(event) => handleClick(event, domicilios.psid)}
                    role="checkbox"
                    aria-checked={isSelected(domicilios.psid)}
                    tabIndex={-1}
                    key={domicilios.psid}
                    selected={isSelected(domicilios.psid)}
                  >

                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isSelected(domicilios.psid)}
                        onClick={(event) => {
                          event.stopPropagation(); 
                          handleClick(event, domicilios.psid); 
                        }}
                      />
                    </TableCell>
                    <TableCell>{domicilios.psid}</TableCell>
                    <TableCell>{domicilios.scalle}</TableCell>
                    <TableCell>{domicilios.sinterior}</TableCell>
                    <TableCell>{domicilios.scolonia}</TableCell>
                    <TableCell align="right">
                      <button onClick={() => onDelete(domicilios.psid)}>Eliminar</button>
                    </TableCell>
                  </TableRow>
                ))}
              {domicilios.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No hay domicilios disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={domicilios.length}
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

export default DomiciliosTable;
