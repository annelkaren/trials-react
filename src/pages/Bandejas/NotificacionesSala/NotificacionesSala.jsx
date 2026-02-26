import { useCallback, useEffect, useMemo, useState } from "react";
import { IconButton, Stack } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AddIcon from "@mui/icons-material/Add";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import NotificacionSalaModal from "../../../components/Modal/NotificacionSalaModal";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import {
  createNotificacionSala,
  downloadNotificacionSalaArchivo,
  fetchNotificacionesSala,
} from "../../../shared/services/NotificacionesSalaService";

const formatDate = (dateValue) => {
  if (!dateValue) return "No disponible";
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? "No disponible" : date.toLocaleString();
};

const NotificacionesSala = () => {
  const { showSnackbar } = useSnackbar();

  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorFetch, setErrorFetch] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState("create");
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

  const openCreateModal = () => {
    setSelectedNotificacion(null);
    setModalMode("create");
    setOpenModal(true);
  };

  const openDetalleModal = (row) => {
    setSelectedNotificacion(row);
    setModalMode("detail");
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
  };

  const handleCreateNotificacion = async (payload) => {
    setSubmitting(true);
    try {
      await createNotificacionSala(payload);
      showSnackbar("Notificacion enviada correctamente.", "success");
      closeModal();
      await loadData();
    } catch (error) {
      showSnackbar("No se pudo enviar la notificacion.", "error");
    } finally {
      setSubmitting(false);
    }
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
    { field: "numeroExpediente", headerName: "Numero de expediente", flex: 1.2 },
    { field: "tipoSala", headerName: "Tipo de sala", flex: 1 },
    { field: "nombreDestinatario", headerName: "Destinatario", flex: 1.2 },
    { field: "correoElectronico", headerName: "Correo", flex: 1.2 },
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
      onClick: openCreateModal,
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
        mode={modalMode}
        data={selectedNotificacion}
        onClose={closeModal}
        onSubmit={handleCreateNotificacion}
        onDownload={handleDownloadArchivo}
        submitting={submitting}
      />
    </Stack>
  );
};

export default NotificacionesSala;
