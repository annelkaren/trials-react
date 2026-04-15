import { useCallback, useMemo } from "react";
import { IconButton, Stack } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import { dateBetweenOperator } from "../../../components/Table/filtersCustom/operators/dateBetweenOperator";
import { dateIsSameDayOperator } from "../../../components/Table/filtersCustom/operators/dateIsSameDayOperator";
import {
  fetchNotificacionesSala,
  GRID_CONFIG,
} from "../../../shared/services/NotificacionesSalaService";
import { formatDate } from "../../../shared/utils/dateUtils";
import useServerDataGrid from "hooks/useServerDataGrid";

const NotificacionesSala = () => {
  const navigate = useNavigate();

  const filterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

  const {
    rows, rowCount, loading, errorFetch,
    page, setPage, pageSize, setPageSize,
    sortModel, setSortModel,
    filterModel, setFilterModel,
    q, setQ,
    handleRefresh,
  } = useServerDataGrid(fetchNotificacionesSala, {
    filterMapping,
  });

  const openCreateView = useCallback(() => {
    navigate("/api/bandeja/notificaciones/sala/crear");
  }, [navigate]);

  const openDetalleView = useCallback((row) => {
    const id = row.idNotificacionSala || row.id;
    navigate(`/api/bandeja/notificaciones/sala/detalle/${id}`);
  }, [navigate]);

  const fechaHoraOperators = useMemo(() => [
    dateBetweenOperator,
    dateIsSameDayOperator,
  ], []);

  const columns = useMemo(() => [
    { field: "numeroExpediente", headerName: "Número de toca", flex: 1.2 },
    { field: "nombreSala", headerName: "Nombre de sala", flex: 1 },
    { field: "resumenDestinatarios", headerName: "Destinatarios", flex: 1.3 },
    { field: "totalDestinatarios", headerName: "Total", width: 120 },
    {
      field: "fechaEnvio",
      headerName: "Fecha de envío",
      flex: 1,
      type: "dateTime",
      filterOperators: fechaHoraOperators,
      valueGetter: (params) => params.value,
      renderCell: (params) => formatDate(params.row.fechaEnvio, "No disponible"),
    },
    {
      field: "fechaTermino",
      headerName: "Fecha de termino",
      flex: 1,
      type: "dateTime",
      filterOperators: fechaHoraOperators,
      valueGetter: (params) => params.value,
      renderCell: (params) => formatDate(params.row.fechaTermino, "No disponible"),
    },
    {
      field: "acciones",
      headerName: "Acciones",
      sortable: false,
      filterable: false,
      width: 110,
      renderCell: (params) => (
        <IconButton
          onClick={(event) => {
            event.stopPropagation();
            openDetalleView(params.row);
          }}
          title="Ver detalle"
        >
          <VisibilityIcon className="icon-color" />
        </IconButton>
      ),
    },
  ], [fechaHoraOperators, openDetalleView]);

  const actionsTopBar = useMemo(() => [
    {
      key: "crear-notificacion",
      label: "Crear notificacion",
      icon: <AddIcon />,
      onClick: openCreateView,
    },
  ], [openCreateView]);

  return (
    <Stack spacing={2}>
      <TableMovimientos
        titleTable="Rastreo e-mail"
        onRefresh={handleRefresh}
        q={q}
        setQ={setQ}
        rows={rows}
        rowCount={rowCount}
        loading={loading}
        errorFetch={errorFetch}
        page={page}
        setPage={setPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        columns={columns}
        actionsTopBar={actionsTopBar}
      />
    </Stack>
  );
};

export default NotificacionesSala;
