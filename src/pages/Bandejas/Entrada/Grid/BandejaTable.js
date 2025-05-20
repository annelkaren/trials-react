import {
  Box, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Tooltip, Typography
} from "@mui/material";
import PaginationGeneric from "../../../../components/Pagination/PaginationGeneric";
import { useNavigate } from "react-router-dom";
import SalidaIcon from "@mui/icons-material/Upload";
import PrintIcon from "@mui/icons-material/Print";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import FindInPageIcon from "@mui/icons-material/FindInPage";
import ApprovalIcon from "@mui/icons-material/Approval";
import EditNoteIcon from "@mui/icons-material/EditNote";
import text from "../../../../assets/Glosario";
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import StyledTableRow from "../../../../shared/css/StylesTablesRows";
import { DataGrid } from '@mui/x-data-grid';
import { esES } from '@mui/x-data-grid';

//Modulos acciones rapidas
import Digitalizacion from "../AccionesRapidas/Digitalizacion/Digitalizacion";
import { useEffect, useState } from "react";
import { fetchEntradasPrueba, getDocumento } from "../BandejaService";
import { getCaratula, getSello, salidaDocumento } from "../../../Registro/Demanda/DemandaService";
import { downloadPdf, hasPermission, hasRole } from "../../../../shared/Util";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";

const BandejaTable = ({
  bandejas,
  token,
  setIsDigitalizacion,
  loadBandejas,
  pageable,
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage,
  searchQuery
}) => {
  const { showSnackbar } = useSnackbar();
  //States para cambiar a acciones rapidas.
  const [selectedDigitalizacion, setSelectedDigitalizacion] = useState(null);

  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [sortModel, setSortModel] = useState([]);
  const columns = [
    {
      field: 'folio',
      headerName: text.Folio,
      width: 120,
      flex: 0,
      headerClassName: 'table-header'
    },
    {
      field: 'expediente',
      headerName: text.NoExpediente,
      width: 150,
      flex: 0,
      headerClassName: 'table-header'
    },
    {
      field: 'materia',
      headerName: text.Mate,
      width: 200,
      flex: 1,
      headerClassName: 'table-header'
    },
    {
      field: 'tipoEntrada',
      headerName: text.TipoEntrada,
      width: 180,
      flex: 0,
      headerClassName: 'table-header',
      valueFormatter: (params) => params.value === "Promocion" ? 'Promoción' : params.value
    },
    {
      field: 'organoJurisdiccional',
      headerName: text.organoJurisdiccional,
      width: 220,
      flex: 1,
      headerClassName: 'table-header'
    },
    {
      field: 'fechaRegistro',
      headerName: text.FechaHora,
      width: 180,
      flex: 0,
      headerClassName: 'table-header',
      valueFormatter: (params) => {
        if (!params.value) return '';
        return new Date(params.value).toLocaleString();
      }
    },
    {
      field: 'acciones',
      headerName: text.Acciones,
      width: 200, // Aumentamos el ancho para los botones
      flex: 0,
      sortable: false,
      headerClassName: 'table-header',
      renderCell: (params) => {
        const item = params.row; // Accedemos a los datos de la fila

        return (
          <Stack direction="row" spacing={1}>
            {/* Botón de Digitalización */}
            {hasRole("DIGITALIZADOR,OFICIAL_MAYOR_OFICIALIA") && (
              <Tooltip title="Digitalización">
                {(!item.hasFile || item.estatus === "DEVUELTO_A_OFICIALIA") && (
                  <IconButton
                    size="small"
                    className="icon-color"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleDigitalizacion(item);
                    }}
                  >
                    <PictureAsPdfIcon fontSize="small" />
                  </IconButton>
                )}
              </Tooltip>
            )}

            {/* Botón de Vista Previa */}
            {item.estatus !== "DEVUELTO_A_OFICIALIA" && (
              <Tooltip title="Vista previa">
                <span>
                  {item.hasFile && (
                    <IconButton
                      size="small"
                      className="icon-color"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleDownloadDocumento(item);
                      }}
                    >
                      <FindInPageIcon fontSize="small" />
                    </IconButton>
                  )}
                </span>
              </Tooltip>
            )}

            {/* Icono de Devolución */}
            {item.estatus === "DEVUELTO_A_OFICIALIA" && (
              <Tooltip title={
                <>
                  <Typography color="inherit">{`${item.tipoEntrada} por corregir`}</Typography>
                  <Typography variant="caption">{item.motivoDevolucion}</Typography>
                </>
              }>
                <IconButton size="small" >
                  <PriorityHighIcon fontSize="small" color="error" />
                </IconButton>
              </Tooltip>
            )}

            {/* Botón de Sello */}
            <Tooltip title="Impresión de sello">
              <IconButton
                size="small"
                className="icon-color"
                onClick={(event) => {
                  event.stopPropagation();
                  handleDownloadSello(item);
                }}
              >
                <ApprovalIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* Botón de Carátula */}
            <Tooltip title="Impresión de carátula">
              <IconButton
                className="icon-color"
                size="small"
                onClick={(event) => {
                  event.stopPropagation();
                  handleDownloadCaratula(item);
                }}
              >
                <PrintIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* Botón de Salida */}
            {item.estatus !== "DEVUELTO_A_OFICIALIA" && (
              <Tooltip title="Salida">
                <span>
                  {item.selloEstatus === "VALIDO" && item.hasFile && (
                    <IconButton
                      size="small"
                      className="icon-color"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleSalida(item);
                      }}
                    >
                      <SalidaIcon fontSize="small" />
                    </IconButton>
                  )}
                </span>
              </Tooltip>
            )}

            {/* Botón de Corrección */}
            {hasPermission("workflow-editar-demandas", "PATCH") && (
              <Tooltip title="Corrección">
                <IconButton
                  size="small"
                  className="icon-color"
                  onClick={() => handleEditDemanda(item.id, item.tipoEntrada)}
                >
                  <EditNoteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        );
      }
    }
  ];


  const fetchData = async () => {
    setLoading(true);

    const page = paginationModel.page;
    const size = paginationModel.pageSize;
    const sort = sortModel.length > 0
      ? `${sortModel[0].field},${sortModel[0].sort}`
      : ''; // usa el que tienes por defecto en tu función

    try {
      const data = await fetchEntradasPrueba(token, page, size, sort, searchQuery);

      setRows(data.content);
      setRowCount(data.totalElements);
    } catch (error) {
      console.error('Error al cargar entradas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [paginationModel, sortModel]);

  //Metodos para renderizar componentes de acciones rapidas:
  const handleDigitalizacion = (documento) => {
    setSelectedDigitalizacion(documento); // Al hacer clic, actualiza el registro seleccionado
    setIsDigitalizacion(true);
  };

  const handleEditDemanda = (documentoId, tipoEntrada) => {
    const editarDemandaDocumento = '/api/workflow/demanda/edit';
    const editarExhorto = '/api/workflow/exhorto/edit';
    const editarPromocion = '/api/bandeja/entrada/correccion/promocion';

    const editarRegistros = {
      Demanda: () => navigate(editarDemandaDocumento, { state: { documentoId } }),
      Exhorto: () => navigate(editarExhorto, { state: { documentoId } }),
      Promocion: () => navigate(editarPromocion, { state: { documentoId } }),
    };

    // Ejecuta la función correspondiente
    editarRegistros[tipoEntrada]();

  }

  //Metodo para descargar el documento
  const handleDownloadDocumento = async (item) => {
    try {
      const documento = await getDocumento(token, item.id);
      downloadPdf(documento, 'documento.pdf');
    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  };

  //Metodo para descargar sello
  const handleDownloadSello = async (item) => {
    try {
      const sello = await getSello(token, item.id);
      downloadPdf(sello, 'sello.pdf');
    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  };

  //Metodo para descargar caratula
  const handleDownloadCaratula = async (item) => {
    try {
      const caratula = await getCaratula(token, item.id);
      downloadPdf(caratula, "caratula.pdf");
    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  };

  const handleSalida = async (item) => {
    try {
      const response = await salidaDocumento(token, item.id, 1);
      showSnackbar(`Estatus del expediente "${item.expediente}" actualizado con éxito`, "success");
      loadBandejas();
    } catch (error) {
      console.error("Error al cambiar status:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      {!selectedDigitalizacion ? (

        <Box sx={{ width: "100%", position: 'relative' }}>
          {/* Paginador superior - usando tu componente PaginationGeneric */}

          <Paper sx={{
            width: "100%",
            minWidth: 750, // Igual que tu tabla
            height: 600,   // maxHeight convertido a height
            overflow: 'hidden', // Controlamos el overflow internamente
            position: 'relative'
          }}>
            <DataGrid
              rows={rows}
              columns={columns}
              rowCount={rowCount}
              loading={loading}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              localeText={esES.components.MuiDataGrid.defaultProps.localeText}
              paginationMode="server"
              sortingMode="server"
              sortModel={sortModel}
              onSortModelChange={setSortModel}
              pageSizeOptions={[5, 10, 25]}
              sx={{
                border: 0,
                width: '100%',
                overflowY: 'auto', // Scroll vertical cuando sea necesario
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f5f5f5',
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  borderBottom: '1px solid rgba(224, 224, 224, 1)',
                  // Aplicamos la clase table-header
                  '& .MuiDataGrid-columnHeaderTitle': {
                    fontWeight: 'bold',

                  },
                },
                '& .MuiDataGrid-cell': {
                  borderBottom: '1px solid rgba(224, 224, 224, 1)',
                  fontSize: '0.875rem',
                  padding: '8px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  // Estilo para celdas con mucho contenido
                  whiteSpace: 'normal !important',
                  wordWrap: 'break-word',
                  lineHeight: '1.5',
                },
                '& .MuiDataGrid-row': {
                  '&:nth-of-type(odd)': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.08)',
                  },
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(25, 118, 210, 0.16)',
                    '&:hover': {
                      backgroundColor: 'rgba(25, 118, 210, 0.24)',
                    },
                  },
                },

                '& .MuiDataGrid-virtualScroller': {
                  overflowX: 'hidden',
                },
                '& .MuiDataGrid-iconButtonContainer': {
                  '& .MuiSvgIcon-root': {
                    color: 'white',
                    '&:hover': {
                      color: 'rgba(255, 255, 255, 0.8)',
                    },
                  },
                },
                '& .MuiDataGrid-iconButtonContainer': {
                  // Contenedor de los iconos (flechas de ordenamiento)
                  '& .MuiSvgIcon-root': {
                    color: 'white', // Color blanco para los iconos
                  },
                },
                '& .MuiDataGrid-menuIcon': {
                  '& .MuiSvgIcon-root': {
                    color: 'white',
                    '&:hover': {
                      color: 'rgba(255, 255, 255, 0.8)',
                    },
                  },
                },

                '& .MuiDataGrid-sortIcon': {
                  color: 'white',
                },

                '& .MuiDataGrid-columnHeader--sorted': {
                  '& .MuiSvgIcon-root': {
                    color: 'white',
                  },
                },
              }}
              getRowHeight={({ model }) => {
                const baseHeight = 52;
                const lineHeight = 20;
                const maxContentLength = Math.max(
                  model.folio?.length || 0,
                  model.expediente?.length || 0,
                  model.materia?.length || 0,
                  model.tipoEntrada?.length || 0,
                  model.organoJurisdiccional?.length || 0
                );
                const lines = Math.ceil(maxContentLength / 30);
                return baseHeight + (lines > 1 ? (lines - 1) * lineHeight : 0);
              }}
              disableRowSelectionOnClick
              pagination={true}
            />
          </Paper>


        </Box>


        //prueba table order: 

      ) : (
        // Si da clic en el botón digitalizacion, renderiza el componente Digitalizacion
        <Digitalizacion
          registro={selectedDigitalizacion}
          token={token}
          onClose={() => {
            loadBandejas();
            setSelectedDigitalizacion(null);
            setIsDigitalizacion(false);
          }}
        />
      )}
    </Box>
  );
};

export default BandejaTable;
