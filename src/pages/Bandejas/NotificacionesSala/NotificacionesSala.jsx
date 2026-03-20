import { useCallback, useEffect, useMemo, useState } from "react";
import { IconButton, Stack } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import useDebounce from "../../../hooks/useDebounce";
import { dateBetweenOperator } from "../../../components/Table/filtersCustom/operators/dateBetweenOperator";
import { dateIsSameDayOperator } from "../../../components/Table/filtersCustom/operators/dateIsSameDayOperator";
import {
  fetchNotificacionesSala,
} from "../../../shared/services/NotificacionesSalaService";

const formatDate = (dateValue) => {
  if (!dateValue) return "No disponible";
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? "No disponible" : date.toLocaleString();
};

const NotificacionesSala = () => {
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorFetch, setErrorFetch] = useState(null);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);

  const formatDateTimeParam = (val, isEndOfDay) => {
    if (!val) return "";
    if (val.includes("T")) return val;
    return isEndOfDay ? `${val}T23:59:59.999` : `${val}T00:00:00.000`;
  };

  const serverFiltersFromGrid = useMemo(() => {
    const out = {};
    (filterModel?.items || []).forEach(({ columnField, value, operatorValue }) => {
      if (value !== undefined && value !== null && value !== "") {
        switch (columnField) {
            case "numeroExpediente":
                out.numeroExpediente = value;
                break;
            case "resumenDestinatarios":
                out.nombreDestinatario = value;
                break;
            case "fechaEnvio":
                if (operatorValue === 'between') {
                    out.fechaEnvioFrom = formatDateTimeParam(value[0], false);
                    out.fechaEnvioTo = formatDateTimeParam(value[1], true);
                } else {
                    out.fechaEnvioFrom = formatDateTimeParam(value, false);
                    out.fechaEnvioTo = formatDateTimeParam(value, true);
                }
                break;
            case "fechaTermino":
                if (operatorValue === 'between') {
                    out.fechaTerminoFrom = formatDateTimeParam(value[0], false);
                    out.fechaTerminoTo = formatDateTimeParam(value[1], true);
                } else {
                    out.fechaTerminoFrom = formatDateTimeParam(value, false);
                    out.fechaTerminoTo = formatDateTimeParam(value, true);
                }
                break;
            default:
                out[columnField] = value;
        }
      }
    });
    if (debouncedQ) out.q = debouncedQ;
    return out;
  }, [filterModel, debouncedQ]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorFetch(null);
    try {
      const result = await fetchNotificacionesSala({
        page,
        pageSize,
        sortModel,
        filters: serverFiltersFromGrid,
      });

      setRows(result?.rows || []);
      setRowCount(result?.total || 0);
    } catch (error) {
      setErrorFetch("No se pudo cargar la lista de notificaciones.");
      showSnackbar("No se pudo cargar la lista de notificaciones.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, serverFiltersFromGrid, showSnackbar]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateView = () => {
    navigate("/api/bandeja/notificaciones/sala/crear");
  };

  const openDetalleView = (row) => {
    const id = row.idNotificacionSala || row.id;
    navigate(`/api/bandeja/notificaciones/sala/detalle/${id}`);
  };

  const fechaHoraOperators = [
    dateBetweenOperator,
    dateIsSameDayOperator
  ];

  const columns = [
    { field: "numeroExpediente", headerName: "Numero de toca", flex: 1.2 },
    { field: "nombreSala", headerName: "Nombre de sala", flex: 1 },
    { field: "resumenDestinatarios", headerName: "Destinatarios", flex: 1.3 },
    { field: "totalDestinatarios", headerName: "Total", width: 120 },
    {
      field: "fechaEnvio",
      headerName: "Fecha de envio",
      flex: 1,
      type: "dateTime",
      filterOperators: fechaHoraOperators,
      valueGetter: (params) => params.value,
      renderCell: (params) => formatDate(params.row.fechaEnvio),
    },
    {
      field: "fechaTermino",
      headerName: "Fecha de termino",
      flex: 1,
      type: "dateTime",
      filterOperators: fechaHoraOperators,
      valueGetter: (params) => params.value,
      renderCell: (params) => formatDate(params.row.fechaTermino),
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
  ];

  const actionsTopBar = [
    {
      key: "crear-notificacion",
      label: "Crear notificacion",
      icon: <AddIcon />,
      onClick: openCreateView,
    },
  ];

  return (
    <Stack spacing={2}>
      <TableMovimientos
        titleTable="Notificaciones enviadas"
        onRefresh={loadData}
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
