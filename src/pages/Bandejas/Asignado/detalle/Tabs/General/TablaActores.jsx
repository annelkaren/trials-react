import { useState } from "react";
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton
} from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import text from "../../../../../../assets/Glosario";
import DeleteIcon from '@mui/icons-material/Delete';
import { deleteParticipante } from "../../../../../../shared/services/BandejaAsignadosService";

import ConfirmationDialog from "../../../../../../components/Alert/ConfirmationDialog";
import { useNavigate } from 'react-router-dom';
import NotificationModal from "../../../../../../components/Modal/TipoNotificacion";
import QuizIcon from '@mui/icons-material/Quiz';
import { ModalRegistroPrueba } from "../../../../../../components/ModalPruebas/ModalPruebas";
import StyledTableRow from "../../../../../../shared/css/StylesTablesRows";
import { useSnackbar } from "../../../../../../hooks/SnackbarProvider/SnackbarProvider";
const TablaActores = ({ loadInfoExpediente, data, tipo, onDelete, isPieza = false, hasNotEtapaProcesal = false, isDisabled, item }) => {
  const [open, setOpen] = useState(false);
  const [openTipoPrueba, setOpenTipoPrueba] = useState(false);

  const navigate = useNavigate();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [actorToDelete, setActorToDelete] = useState(null);
  const [selectedPersonId, setSelectedPersonId] = useState(null); // Estado para almacenar el ID de la persona seleccionada
  const { showSnackbar } = useSnackbar();
  const [rowSelected, setRowSelected] = useState({});
  let isEdit = false;

  const handleOpen = (persona) => {
    
    setRowSelected(persona)
    setSelectedPersonId(persona.id);
    setOpen(true);
  };

  const handleOpenTipoPrueba = (personId) => {
    setSelectedPersonId(personId);
    setOpenTipoPrueba(true);
  };

  const handleClose = async() => {
    await loadInfoExpediente();
    setOpen(false);
    setOpenTipoPrueba(false);
  };

  const handleDeleteClick = (id, tipo, rol) => {
    if (rol === 'PRINCIPAL') {
      showSnackbar("No es posible eliminar a este participante", "error");
    } else {
      const message = `El "${tipo}" seleccionado será permanentemente eliminado del sistema.`;
      setDialogMessage(message);
      setActorToDelete(id);
      setDialogOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
  
    try {
      await deleteParticipante(actorToDelete);
      onDelete(actorToDelete);
      showSnackbar("Actor eliminado con éxito", "success");

    } catch (error) {
      showSnackbar("El actor no fue eliminado", "error");
    }
    setDialogOpen(false);
  };

  const handleCloseDialog = () => setDialogOpen(false);

  const handleRowEditClick = (personaId, isEdit) => {
    isEdit = true;
    navigate(`/api/agregar-participante/`, { state: { participanteId: personaId, isEdit, isDisabled, item } });
  };

  return (
    <>
      <Box sx={{ width: "100%" }}>
        <Paper sx={{ width: "100%", mb: 2 }}>
          <TableContainer sx={{ maxHeight: 600, overflowY: "auto" }}>
            <Table stickyHeader sx={{ minWidth: 750 }}>
              <TableHead>
                <TableRow>
                  <TableCell className="table-header">{text.Nombre}</TableCell>
                  <TableCell className="table-header">{text.Tipo}</TableCell>
                  <TableCell className="table-header">{text.TipoNotificacion}</TableCell>
                  {!(isPieza || hasNotEtapaProcesal) && (
                    <TableCell className="table-header">{text.Acciones}</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((persona) => (


                  <StyledTableRow key={persona.id} hover style={{ cursor: isPieza ? "" : "pointer" }}
                    onClick={() => !(isPieza || hasNotEtapaProcesal) && handleRowEditClick(persona.id, isEdit)}
                  >

                    <TableCell>{persona.nombre}</TableCell>
                    <TableCell>{tipo}</TableCell>
                    <TableCell>{persona.notificacionData.tipoNotificacion}</TableCell>
                    {!(isPieza || hasNotEtapaProcesal) && (
                      <TableCell>
                        <IconButton
                          onClick={(e) => {
                            handleOpen(persona);
                            e.stopPropagation();
                          }}
                        >
                          <NotificationsNoneIcon />
                        </IconButton>
                        <IconButton
                          onClick={(e) => {
                            handleOpenTipoPrueba(persona.id);
                            e.stopPropagation();
                          }}
                        >
                          <QuizIcon />
                        </IconButton>

                        {persona.rol !== "PRINCIPAL" && (
                          <IconButton onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(persona.id, tipo, persona.rol);
                          }} disabled={isDisabled}>
                            <DeleteIcon className="icon-color" />
                          </IconButton>
                        )}


                      </TableCell>
                    )}
                  </StyledTableRow>
                ))}
                {data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No hay participantes.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        <NotificationModal
          open={open}
          handleClose={handleClose}
          personId={selectedPersonId}
          isDisabled={isDisabled}
          rowSelected={rowSelected}
        />

        <ModalRegistroPrueba
          open={openTipoPrueba}
          handleClose={handleClose}
          personId={selectedPersonId}
          item={item}
        />
        
      </Box>

      <ConfirmationDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmDelete}
        message={dialogMessage}
      />

    </>

  );
};

export default TablaActores;
