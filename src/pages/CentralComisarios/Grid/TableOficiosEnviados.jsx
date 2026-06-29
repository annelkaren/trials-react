import { useMemo } from "react";
import TableMovimientos from "@/components/Table/TableMovimientos";
import { dateBetweenOperator } from "@/components/Table/filtersCustom/operators/dateBetweenOperator";
import { dateIsSameDayOperator } from "@/components/Table/filtersCustom/operators/dateIsSameDayOperator";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";

const TableOficiosEnviados = ({
  rows,
  rowCount,
  paginationModel,
  onPaginationModelChange,
  onRefresh,
  loading,
  errorFetch,
  q,
  setQ,
  sortModel,
  setSortModel,
  filterModel,
  setFilterModel,
  onRecibirOficio,
}) => {

  const columns = useMemo(() => {
    const fechaOperators = [
      dateBetweenOperator,
      dateIsSameDayOperator,
    ];

    return [
      {
        field: "expediente",
        headerName: "No. Expediente",
        flex: 1,
        filterable: true,
      },
      {
        field: "numero",
        headerName: "Número de Oficio",
        flex: 1,
        filterable: true,
      },
      {
        field: "dependencia",
        headerName: "Dependencia",
        flex: 1.2,
        filterable: true,
      },
      {
        field: "asunto",
        headerName: "Asunto",
        flex: 1.5,
        filterable: true,
      },
      {
        field: "statusEtiqueta",
        headerName: "Estatus",
        flex: 1,
        filterable: true,
      },
      {
        field: "fechaEmision",
        headerName: "Fecha Emisión",
        flex: 1,
        type: "date",
        filterOperators: fechaOperators,
        valueGetter: (value) => (value ? new Date(value) : null),
        renderCell: (params) =>
          params.value ? new Date(params.value).toLocaleDateString() : "",
      },
      {
        field: "fechaEntrega",
        headerName: "Fecha Entrega",
        flex: 1,
        type: "date",
        filterOperators: fechaOperators,
        valueGetter: (value) => (value ? new Date(value) : null),
        renderCell: (params) =>
          params.value ? new Date(params.value).toLocaleDateString() : "",
      },
      {
        field: "acciones",
        headerName: "Acciones",
        flex: 0.6,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => {
          const mostrarAccion =
            params.row.status === "PENDIENTE_DEVOLUCION";

          if (!mostrarAccion) return null;

          return (
            <Tooltip title="Recibir oficio">
              <IconButton
                size="small"
                onClick={(event) => {
                  event.stopPropagation();
                  onRecibirOficio?.(params.row);
                }}
              >
                <AssignmentTurnedInIcon />
              </IconButton>
            </Tooltip>
          );
        },
      },
    ];
  }, [onRecibirOficio]);

  return (
    <TableMovimientos
      titleTable=""
      onRefresh={onRefresh}
      q={q}
      setQ={setQ}
      rows={rows}
      rowCount={rowCount}
      loading={loading}
      errorFetch={errorFetch}
      getRowId={(row) => row.id}
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      sortModel={sortModel}
      setSortModel={setSortModel}
      filterModel={filterModel}
      setFilterModel={setFilterModel}
      columns={columns}
      typeCursor="default"
      onRowClick={() => {}}
    />
  );
};

export default TableOficiosEnviados;