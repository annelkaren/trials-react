import {
  Box, Tooltip
} from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import PrintIcon from "@mui/icons-material/Print";
import ApprovalIcon from "@mui/icons-material/Approval";
import SendIcon from "@mui/icons-material/Send";
import { useNavigate } from "react-router-dom";
import { obtenerAcuseCargado, obtenerOficioCargado } from "@/shared/services/RegistroOficiosService";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "@/shared/Util";
import TableMovimientos from "@/components/Table/TableMovimientos";
import { useMemo, useCallback } from "react";
import { dateBetweenOperator } from "@/components/Table/filtersCustom/operators/dateBetweenOperator";
import { dateIsSameDayOperator } from "@/components/Table/filtersCustom/operators/dateIsSameDayOperator";
import { buildSelectEnumOperator } from "@/components/Table/filtersCustom/operators/selectEnumOperator";


const TableBandejaOficios = ({
  rows,
  rowCount,
  paginationModel,
  onPaginationModelChange,
  onRefresh,
  loading,
  errorFetch,
  setModalOpen,
  setIdDoc,
  q,
  setQ,
  sortModel,
  setSortModel,
  filterModel,
  setFilterModel,
  setModalOpenCentral
}) => {

  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const disponibleCentralComisarios = sessionStorage.getItem("menu") ? JSON.parse(sessionStorage.getItem("menu")).some((item) => item.name === "Central de Comisarios") : false;

  const handleShowOficio = useCallback(async (item) => {
    try {
      let documento = await obtenerOficioCargado(item.docId);
      downloadPdf(documento);
    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  }, [showSnackbar]);

  const handleShowAcuse = useCallback(async (item) => {
    try {
      let documento = await obtenerAcuseCargado(item.docId);
      downloadPdf(documento);
    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  }, [showSnackbar]);

  const handleCancelOficio = useCallback(async (item) => {
    setModalOpen(true);
    setIdDoc({ folio: item.folio, id: item.docId });
  }, [setModalOpen, setIdDoc]);

  const handleEditOficio = useCallback((item) => {
    navigate('/api/workflow/documentoContenido', {
      state: { documentoId: item }
    })
  }, [navigate]);

  const handleEnviarCentralComisarios = useCallback((item) => {
    setModalOpenCentral(true);
    setIdDoc({ folio: item.folio, id: item.docId });
  }, [setModalOpenCentral, setIdDoc]);

  const columns = useMemo(() => {
    const fechaOperators = [
      dateBetweenOperator,
      dateIsSameDayOperator
    ];

    return [
      { field: 'expediente', headerName: 'No. Expediente', flex: 1, filterable: true },
      { field: 'folio', headerName: 'Número de Oficio', flex: 0.8, filterable: true },
      { field: 'dependencia', headerName: 'Dependencia', flex: 1.2, filterable: true },
      { field: 'asunto', headerName: 'Asunto', flex: 1.5, filterable: true },
      {
        field: 'estatusEtiqueta',
        headerName: 'Estatus',
        flex: 0.7,
        filterable: true,
        filterOperators: [
          buildSelectEnumOperator([
            { label: "Con acuse", value: "CON_ACUSE" },
            { label: "Cancelado", value: "CANCELADO" },
            { label: "Creado", value: "CREADO" },
            { label: "Publicado", value: "PUBLICADO" },
            { label: "Central de Comisarios", value: "CENTRAL_COMISARIOS" },
          ]),
        ],
        renderCell: (params) => (
          <span style={{ color: params.row.estatus === "CANCELADO" ? "#6e6e6e" : "inherit" }}>
            {params.value}
          </span>
        )
      },
      {
        field: 'fechaEmision',
        headerName: 'Fecha Emisión',
        flex: 1,
        type: 'dateTime',
        filterOperators: fechaOperators,
        valueGetter: (value) => value ? new Date(value) : null,
        renderCell: (params) => params.value ? new Date(params.value).toLocaleString() : ''
      },
      {
        field: 'fechaEntrega',
        headerName: 'Fecha Entrega',
        flex: 1,
        type: 'dateTime',
        filterOperators: fechaOperators,
        valueGetter: (value) => value ? new Date(value) : null,
        renderCell: (params) => params.value ? new Date(params.value).toLocaleString() : ''
      },
      {
        field: 'acciones',
        headerName: 'Acciones',
        sortable: false,
        filterable: false,
        flex: 1.2,
        renderCell: (params) => {
          const item = params.row;
          return (
            <Box display="flex" gap={1}>
              {item.estatus !== "CANCELADO" && item.bandAcuse ? (
                <Tooltip title="Acuse cargado">
                  <PrintIcon
                    className="icon-color"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleShowAcuse(item);
                    }}
                    sx={{ cursor: 'pointer' }}
                  />
                </Tooltip>
              ) : null}
              {item.estatus !== "CANCELADO" && item.bandDigitalizado ? (
                <Tooltip title="Oficio cargado">
                  <ApprovalIcon
                    className="icon-color"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleShowOficio(item);
                    }}
                    sx={{ cursor: 'pointer' }}
                  />
                </Tooltip>
              ) : null}
              {item.estatus !== "CANCELADO" && (
                <Tooltip title="Cancelar oficio">
                  <BlockIcon
                    className="icon-color"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleCancelOficio(item);
                    }}
                    sx={{ cursor: 'pointer' }}
                  />
                </Tooltip>
              )}
              {item.estatus === "PUBLICADO" && item.bandDigitalizado && disponibleCentralComisarios ? (
                <Tooltip title="Enviar a central de comisarios">
                  <SendIcon
                    className="icon-color"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleEnviarCentralComisarios(item);
                    }}
                    sx={{ cursor: 'pointer' }}
                  />
                </Tooltip>
              ) : null}
            </Box>
          );
        }
      }
    ];
  }, [handleCancelOficio, handleShowAcuse, handleShowOficio]);

  return (
    <TableMovimientos
      titleTable="Bandeja de oficios"
      onRefresh={onRefresh}
      q={q}
      setQ={setQ}
      rows={rows}
      rowCount={rowCount}
      loading={loading}
      errorFetch={errorFetch}
      getRowId={(row) => row.docId}
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      sortModel={sortModel}
      setSortModel={setSortModel}
      filterModel={filterModel}
      setFilterModel={setFilterModel}
      columns={columns}
      typeCursor="pointer"
      onRowClick={(params) => {
        if (params.row.estatus !== "CANCELADO") {
          handleEditOficio(params.row.docId);
        }
      }}
    />
  );
};

export default TableBandejaOficios;
