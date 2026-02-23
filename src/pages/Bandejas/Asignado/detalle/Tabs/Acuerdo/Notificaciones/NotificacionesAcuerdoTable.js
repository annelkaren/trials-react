import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton } from "@mui/material";
import {  useState, useEffect } from "react";
import PaginationGeneric from "../../../../../../../components/Pagination/PaginationGeneric";
import texto from '../../../../../../../assets/Glosario';
import Acciones from "../../../../../../../components/Acciones/Acciones";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { useLocation, useNavigate } from "react-router-dom";
import { fetchGetAcuerdo, fetchNotificacionesAcuerdo } from "../AcuerdoService";
import { obtenerAcuerdoCargado } from "../../../../../../../shared/services/BandejaService";
import RefreshButton from "../../../../../../../components/Button/RefreshButton";
import StyledTableRow from "../../../../../../../shared/css/StylesTablesRows";
import { downloadPdf } from "../../../../../../../shared/Util";

const NotificacionesAcuerdoTable = ({ general, isConsulta }) => {
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const navigate = useNavigate();
  const location = useLocation();
  const { item, acuerdo, from } = location.state || {};
  const returnFrom = from || "/api/bandeja/asignados";

  const handleCancel = () => {
    navigate('/api/bandeja/expediente', {
      state: {
        carpetaId: item?.carpetaId,
        tabnav: 2,
        from: returnFrom
      }
    })
  };

  const handleShowAcuerdo = async (item) => {
    try {
     
      let documento = await obtenerAcuerdoCargado(item);
      downloadPdf(documento);

    } catch (error) {
      console.error("Error al generar el documento:", error);
    }
  };

  const fetchNotificaciones = async () => {
    const idNotificacion = acuerdo ? acuerdo.numeroAcuerdo : null;
    if (idNotificacion) {
      try {
        const data = await fetchNotificacionesAcuerdo(idNotificacion, page, rowsPerPage);
        if (data.content.length === 0) {
          let isSentencia = acuerdo.tipoDocumento === "SENTENCIA";
          let data = await fetchGetAcuerdo(acuerdo.numeroAcuerdo);
          data.id = item.id;
          navigate('/api/workflow/acuerdo/acuerdoNotificacion', {
            state: { item: item, data: data, isSentencia: isSentencia, from: returnFrom }
          });

        }
        setPageable(data);
      } catch (error) {

        console.error("Error al obtener las notificaciones:", error);
      }
    }
  };

  useEffect(() => {
    fetchNotificaciones();
  }, [acuerdo, page, rowsPerPage]);

  const capitalize = (str) => {
    return str
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/^\w/, (char) => char.toUpperCase())
  };

  return <>
    <Acciones accion2={handleCancel} isDisabled={isConsulta} isVisibleBtn1={false} />

    <Box mb={2} mt={2} display="flex" justifyContent="space-between" alignItems="center">
      <Box display="flex" alignItems="center">
        <RefreshButton onClick={fetchNotificaciones} />
      </Box>
    </Box>

    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%', mb: 2 }}>
        <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
          <Table stickyHeader sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow>
                <TableCell className='table-header'>{texto.nombreDestinatario}</TableCell>
                <TableCell className='table-header'>{texto.metodoNotificacion}</TableCell>
                <TableCell className='table-header'>{texto.Estatus}</TableCell>
                <TableCell className='table-header'>{texto.comentarios}</TableCell>
                <TableCell className='table-header'>{texto.AccionesRapidas}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pageable.content && pageable.content.length > 0 ? (
                pageable.content.map((notificacion) => (
                  <StyledTableRow key={notificacion.numAcuerdo}>
                    <TableCell>{notificacion.nombreDestinatario}</TableCell>
                    <TableCell>{capitalize(notificacion.metodoNotificacion)}</TableCell>
                    <TableCell>{capitalize(notificacion.estatus)}</TableCell>
                    <TableCell>{notificacion.comentarios}</TableCell>
                    <TableCell sx={{ display: 'flex', justifyContent: 'center' }}>
                      <IconButton className="icon-color" onClick={(event) => {
                        event.stopPropagation();
                        handleShowAcuerdo(acuerdo.numeroAcuerdo);

                      }}>
                        <PictureAsPdfIcon />
                      </IconButton>
                    </TableCell>
                  </StyledTableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No hay registros disponibles.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {pageable && pageable.totalElements !== undefined && (
          <PaginationGeneric
            pageable={pageable}
            page={page}
            setPage={setPage}
            rowsPerPage={rowsPerPage}
            setRowsPerPage={setRowsPerPage}
          />
        )}
      </Paper>
    </Box>
  </>
}

export default NotificacionesAcuerdoTable;
