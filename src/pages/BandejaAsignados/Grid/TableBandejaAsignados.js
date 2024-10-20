import { useState } from "react";
import {
  Box,
  Paper,
  styled,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Checkbox,
} from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import { useNavigate } from "react-router-dom";
import { useToastAlert } from "../../../components/Alert/ToastAlertSave/ToastAlertSave";
import RefreshButton from "../../../components/Button/RefreshButton";
import SendButton from "../../../components/Button/SendButton";
import DevolverIcon from '@mui/icons-material/Replay';
import SendIcon from '@mui/icons-material/Send';
import PublishIcon from '@mui/icons-material/Publish';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import NotificationsIcon from '@mui/icons-material/Notifications';
import DriveFolderUploadIcon from '@mui/icons-material/DriveFolderUpload';
import ObservacionesIcon from '@mui/icons-material/Feedback';

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

const TableBandejaAsignados= ({
  bandejas,
  pageable,
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage,
  loadBandejaAsignados,
  setToastOpen,
  loading,
  cartItems,
  setCartItems,
  setToastMessage,
  setToastTitle,
}) => {
  const { showSnackbar } = useToastAlert();
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);

  const isSelected = (id) => selected.indexOf(id) !== -1;

  const handleSelectRow = (id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }

    setSelected(newSelected);
  };

  const handleSingleTurnar = (movid) => {
    const itemToAdd = bandejas.find((item) => item.movid === movid);
    const isItemInCart = cartItems.some((cartItem) => cartItem.movid === movid);
    // if (!isItemInCart && itemToAdd) {
    //   setCartItems([...cartItems, itemToAdd]);
    // }
    // alert(movid);

    setToastTitle("Turnado");
    setToastMessage("Expediente");
    setToastOpen(true);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const newSelecteds = bandejas.map((item) => item.movid);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
    }
  };

  const addToTurnado = () => {
    const selectedItems = bandejas.filter((item) =>
      selected.includes(item.movid)
    );

    const newItemsToAdd = selectedItems.filter(
      (item) => !cartItems.some((cartItem) => cartItem.movid === item.movid)
    );

    setCartItems([...cartItems, ...newItemsToAdd]);
    setSelected([]);

    if (newItemsToAdd.length > 0) {
      setToastTitle("Registros Agregados");
      setToastMessage(
        "Se agregaron " + newItemsToAdd.length + " registros para Turnar"
      );
    } else {
      setToastTitle("Seleccione Registros");
      setToastMessage("Ningun registro seleccionado.");
    }
    setToastOpen(true);
  };

  const remainingItems = bandejas.filter((item) => !cartItems.includes(item));

  return (
    <>
      <Box mb={2} display="flex" alignItems="center">
        <Box display="flex" alignItems="center">
          <RefreshButton onClick={loadBandejaAsignados} />
        </Box>

        <Box display="flex" alignItems="center" sx={{ ml: 1 }}>
          <SendButton onClick={addToTurnado} />
        </Box>
      </Box>

      <Box>
        {loading ? (
          <p>Cargando ... </p>
        ) : (
          <Box sx={{ width: "100%" }}>
            <Paper sx={{ width: "100%", mb: 2 }}>
              <TableContainer sx={{ maxHeight: 600, overflowY: "auto" }}>
                <Table stickyHeader sx={{ minWidth: 750 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell className="table-header" padding="checkbox">
                        <Checkbox
                          indeterminate={
                            selected.length > 0 &&
                            selected.length < remainingItems.length
                          }
                          checked={
                            remainingItems.length > 0 &&
                            selected.length === remainingItems.length
                          }
                          onChange={handleSelectAll}
                        />
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        No. Expediente
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Tipo de entrada
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Concepto
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Fecha turnado
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Fecha termino
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Estatus
                      </TableCell>
                      <TableCell className="table-header" align="center">
                        Acciones rápidas
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {remainingItems.map((item) => {
                      const isItemSelected = isSelected(item.movid);
                      return (
                        <StyledTableRow
                          key={item.movid}
                          hover
                          style={{ cursor: "pointer" }}
                          //selected={isItemSelected}
                          //onClick={() => handleSelectRow(item.movid)}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={isItemSelected}
                              onChange={() => handleSelectRow(item.movid)}
                            />
                          </TableCell>
                          <TableCell align="center">
                            {item.expediente}
                          </TableCell>
                          <TableCell align="center">
                            {item.tipoEntrada}
                          </TableCell>
                          <TableCell align="center">{item.concepto}</TableCell>
                          <TableCell align="center">
                            {new Date(item.fechaTurnado).toLocaleString()}
                          </TableCell>
                          <TableCell align="center">
                            {new Date(item.fechaTermino).toLocaleString()}
                          </TableCell>
                          <TableCell align="center">
                            {item.estatus}
                          </TableCell>
                          <TableCell align="center">
                            <Tooltip title={item.observaciones}>
                              <ObservacionesIcon
                                className="icon-color"
                                onClick={() =>
                                  null //handleSingleTurnar(item.movid)
                                }
                              />
                            </Tooltip>
                            <Tooltip title="Publicar">
                              <PublishIcon
                                className="icon-color"
                                onClick={() =>
                                  null //handleSingleTurnar(item.movid)
                                }
                              />
                            </Tooltip>
                            <Tooltip title="Adjuntar">
                              <AttachFileIcon
                                className="icon-color"
                                onClick={() =>
                                  null //handleSingleTurnar(item.movid)
                                }
                              />
                            </Tooltip>
                            <Tooltip title="Notificaciones">
                              <NotificationsIcon
                                className="icon-color"
                                onClick={() =>
                                  null //handleSingleTurnar(item.movid)
                                }
                              />
                            </Tooltip>
                            <Tooltip title="Turnar">
                              <SendIcon
                                className="icon-color"
                                onClick={() =>
                                  handleSingleTurnar(item.id)
                                }
                              />
                            </Tooltip>
                            <Tooltip title="Devolver">
                              <DevolverIcon
                                className="icon-color"
                                onClick={() =>
                                  null //handleSingleTurnar(item.movid)
                                }
                              />
                            </Tooltip>
                            <Tooltip title="Crear Pieza">
                              <DriveFolderUploadIcon
                                className="icon-color"
                                onClick={() =>
                                  null //handleSingleTurnar(item.movid)
                                }
                              />
                            </Tooltip>
                          </TableCell>
                        </StyledTableRow>
                      );
                    })}
                    {remainingItems.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          No hay registros disponibles.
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
        )}
      </Box>
    </>
  );
};

export default TableBandejaAsignados;
