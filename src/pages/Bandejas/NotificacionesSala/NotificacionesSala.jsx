import { useCallback, useEffect, useMemo, useState } from "react";
import { IconButton, Stack } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import NotificacionSalaModal from "../../../components/Modal/NotificacionSalaModal";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import {
  downloadNotificacionSalaArchivo,
  fetchNotificacionSalaDetalle,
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

  const [openModal, setOpenModal] = useState(false);
  const [selectedNotificacion, setSelectedNotificacion] = useState(null);

  const serverFiltersFromGrid = useMemo(() => {
    const out = {};
    (filterModel?.items || []).forEach(({ columnField, value }) => {
      if (value !== undefined && value !== null && value !== "") {
        out[columnField] = value;
      }
    });
    if (q) out.q = q;
    return out;
  }, [filterModel, q]);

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
  }, [page, pageSize, sortModel, serverFiltersFromGrid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateView = () => {
    navigate("/api/bandeja/notificaciones/sala/crear");
  };

  const openDetalleModal = async (row) => {
    try {
      const detalle = await fetchNotificacionSalaDetalle(row.idNotificacionSala || row.id);
      setSelectedNotificacion(detalle);
      setOpenModal(true);
    } catch (error) {
      showSnackbar("No se pudo cargar el detalle de la notificacion.", "error");
    }
  };

  const closeModal = () => {
    setOpenModal(false);
  };

  const handleDownloadArchivo = async (notificacion) => {
    try {
      const file = await downloadNotificacionSalaArchivo(notificacion.idNotificacionSala || notificacion.id);
      const fileName = notificacion.nombreArchivo || "notificacion_sala_adjunto";

      const url = window.URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showSnackbar("No se pudo descargar el archivo.", "error");
    }
  };

  const columns = [
    { field: "numeroExpediente", headerName: "Numero de toca", flex: 1.2 },
    { field: "nombreSala", headerName: "Nombre de sala", flex: 1 },
    { field: "tipoSala", headerName: "Tipo de sala", flex: 1 },
    { field: "resumenDestinatarios", headerName: "Destinatarios", flex: 1.3 },
    { field: "totalDestinatarios", headerName: "Total", width: 120 },
    {
      field: "fechaEnvio",
      headerName: "Fecha de envio",
      flex: 1,
      renderCell: (params) => formatDate(params.row.fechaEnvio),
    },
    {
      field: "fechaTermino",
      headerName: "Fecha de termino",
      flex: 1,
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
            openDetalleModal(params.row);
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

      <NotificacionSalaModal
        open={openModal}
        data={selectedNotificacion}
        onClose={closeModal}
        onDownload={handleDownloadArchivo}
      />
    </Stack>
  );
};

export default NotificacionesSala;
