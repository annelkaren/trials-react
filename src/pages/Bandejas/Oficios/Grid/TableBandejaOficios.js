import {
  Box, Grid, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead,
  TableRow, Tooltip
} from "@mui/material";
import PaginationGeneric from "../../../../components/Pagination/PaginationGeneric";
import RefreshButton from "../../../../components/Button/RefreshButton";
import SearchInput from "../../../../components/Search/SearchInput";
import BlockIcon from "@mui/icons-material/Block";
import PrintIcon from "@mui/icons-material/Print";
import text from "../../../../assets/Glosario";
import ApprovalIcon from "@mui/icons-material/Approval";
import { useNavigate } from "react-router-dom";
import keycloakConf from "../../../../api/keycloakConf";
import { useContext } from "react";
import { obtenerAcuseCargado, obtenerOficioCargado } from "../../../Registro/Oficios/RegistroOficiosService";
import Breadcrumbs from "../../../../components/Breadcrumb/breadcrumbs";
import StyledTableRow from "../../../../shared/css/StylesTablesRows";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "../../../../shared/Util";

const TableBandejaOficios = ({
  bandejas,
  pageable,
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage,
  loadBandeja,
  loading,
  setModalOpen,
  setIdDoc,
  searchQuery,
  setSearchQuery,
}) => {

  const navigate = useNavigate();
  const { getToken } = useContext(keycloakConf);
  const { showSnackbar } = useSnackbar();
  //Metodo para mostrar oficio digitalizado
  const handleShowOficio = async (item) => {

    try {
      const token = getToken();
      let documento = await obtenerOficioCargado(token, item.docId, item.tamanioPapel);
      downloadPdf(documento);

    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  };

  //Metodo para mostrar Acuse
  const handleShowAcuse = async (item) => {
    try {
      const token = getToken();
      let documento = await obtenerAcuseCargado(token, item.docId);
     downloadPdf(documento);
     
    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  };

  // Cancelar Oficio - muestra confirmación
  const handleCancelOficio = async (item) => {
    setModalOpen(true);
    setIdDoc({ folio: item.folio, id: item.docId });
  };

  // Mostrar campos del oficio editables:
  const handleEditOficio = (item) => {
    navigate('/api/workflow/documentoContenido', {
      state: { documentoId: item }
    })
  }

  return (
    <>
      <Box
        mb={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box display="flex" alignItems="center">
          <Grid sx={{ marginRight: 2 }}>
            <Breadcrumbs istitulo="true" className="title2" />
          </Grid>

          <RefreshButton onClick={loadBandeja} />
        </Box>
        <Box flexBasis="300px" ml={2}>
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar..."
            ariaLabel="Campo de busqueda para bandeja de oficios"
            tooltipTitle="Escriba para buscar"
            onKeyDown={(e) => e.key === "Enter" && loadBandeja()}
          />
        </Box>
      </Box>
      <Box>
        {loading ? (
          <p>Cargando ... </p>
        ) : (
          <Box sx={{ width: "100%" }}>
            <Paper sx={{ width: "100%", mb: 2 }}>
              <PaginationGeneric
                pageable={pageable}
                page={page}
                setPage={setPage}
                rowsPerPage={rowsPerPage}
                setRowsPerPage={setRowsPerPage}
              />
              <TableContainer sx={{ maxHeight: 600, overflowY: "auto" }}>
                <Table stickyHeader sx={{ minWidth: 750 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell className="table-header">
                        {text.NoExpediente}
                      </TableCell>
                      <TableCell className="table-header">
                        {text.NumeroOficio}
                      </TableCell>
                      <TableCell className="table-header">
                        {text.Dependencia}
                      </TableCell>
                      <TableCell className="table-header">Asunto</TableCell>
                      <TableCell className="table-header">Estatus</TableCell>
                      <TableCell className="table-header">
                        {text.FechaEmision}
                      </TableCell>
                      <TableCell className="table-header">
                        {text.FechaEntrega}
                      </TableCell>
                      <TableCell className="table-header">
                        {text.Acciones}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bandejas.map((item) => {
                      return (
                        <StyledTableRow
                          onClick={() => { handleEditOficio(item.docId) }}
                          key={item.docId}
                          hover
                          style={{
                            cursor:
                              item.estatus === "CANCELADO"
                                ? "default"
                                : "pointer",
                            pointerEvents:
                              item.estatus === "CANCELADO" ? "none" : "auto",
                            color:
                              item.estatus === "CANCELADO"
                                ? "#6e6e6e"
                                : "inherit",
                          }}
                        >
                          <TableCell
                              style={{
                                color:
                                    item.estatus === "CANCELADO"
                                        ? "#6e6e6e"
                                        : "inherit",
                              }}
                          >
                            {item.expediente}
                          </TableCell>
                          <TableCell
                            style={{
                              color:
                                item.estatus === "CANCELADO"
                                  ? "#6e6e6e"
                                  : "inherit",
                            }}
                          >
                            {item.folio}
                          </TableCell>
                          <TableCell
                            style={{
                              color:
                                item.estatus === "CANCELADO"
                                  ? "#6e6e6e"
                                  : "inherit",
                            }}
                          >
                            {item.dependencia}
                          </TableCell>
                          <TableCell
                            style={{
                              color:
                                item.estatus === "CANCELADO"
                                  ? "#6e6e6e"
                                  : "inherit",
                            }}
                          >
                            {item.asunto}
                          </TableCell>
                          <TableCell
                            style={{
                              color:
                                item.estatus === "CANCELADO"
                                  ? "#6e6e6e"
                                  : "inherit",
                            }}
                          >
                            {item.estatusEtiqueta}
                          </TableCell>
                          <TableCell
                            style={{
                              color:
                                item.estatus === "CANCELADO"
                                  ? "#6e6e6e"
                                  : "inherit",
                            }}
                          >
                            {item.fechaEmision}
                          </TableCell>
                          <TableCell
                            style={{
                              color:
                                item.estatus === "CANCELADO"
                                  ? "#6e6e6e"
                                  : "inherit",
                            }}
                          >
                            {item.fechaEntrega}
                          </TableCell>
                          <TableCell>
                            {item.estatus !== "CANCELADO" && item.bandAcuse ? (
                              <Tooltip title="Acuse cargado">
                                <PrintIcon
                                  style={{ marginRight: '10px' }}
                                  className="icon-color"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleShowAcuse(item);
                                  }}
                                />
                              </Tooltip>
                            ) : null}
                            {item.estatus !== "CANCELADO" &&
                              item.bandDigitalizado ? (
                              <Tooltip title="Oficio cargado">
                                <ApprovalIcon
                                  style={{ marginRight: '10px' }}
                                  className="icon-color"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleShowOficio(item);

                                  }}
                                />
                              </Tooltip>
                            ) : null}
                            {item.estatus !== "CANCELADO" && (
                              <Tooltip title="Cancelar oficio">
                                <BlockIcon
                                  style={{ marginRight: '10px' }}
                                  className="icon-color"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleCancelOficio(item);
                                  }}
                                />
                              </Tooltip>
                            )}
                          </TableCell>
                        </StyledTableRow>
                      );
                    })}
                    {bandejas.length === 0 && (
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

export default TableBandejaOficios;
