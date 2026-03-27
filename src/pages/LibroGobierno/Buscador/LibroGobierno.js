import { Box, Divider } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchLibroGobierno } from "../../../shared/services/CarpetaService";
import { useLocation, useNavigate } from "react-router-dom";
import { useItem } from "../../../components/ItemProvider/ItemContext";
import TableMovimientos from "components/Table/TableMovimientos";
import useDebounce from "hooks/useDebounce";
import { useSnackbar } from "hooks/SnackbarProvider/SnackbarProvider";
import { buildDateRangeFromGridItem, DEFAULT_DATE_FILTER_OPERATORS } from "shared/utils/gridDateFilterUtils";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";

const LibroGobierno = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const { item, setItem } = useItem();
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([{ field: "fechaHora", sort: "desc" }]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);

  const columns = useMemo(() => ([
    { field: "numExpediente", headerName: "No. Expediente", flex: 1 },
    {
      field: "fechaHora",
      headerName: "Fecha y hora",
      flex: 1,
      type: "dateTime",
      filterOperators: DEFAULT_DATE_FILTER_OPERATORS,
      valueGetter: (params) => params.value,
      renderCell: (params) => (params.value ? new Date(params.value).toLocaleString() : null),
    },
    { field: "tipoJuicio", headerName: "Descripción", flex: 1 },
    { field: "actor", headerName: "Actor", flex: 1 },
    { field: "demandado", headerName: "Demandado", flex: 1 },
    { field: "cujus", headerName: "Cujus", flex: 1 },
  ]), []);

  const gridFilterMapping = useMemo(() => ({
    numExpediente: "numExpediente",
    fechaHora: {
      type: "dateRange",
      rangeBuilder: buildDateRangeFromGridItem,
    },
    tipoJuicio: "descripcion",
    actor: "actor",
    demandado: "demandado",
    cujus: "cujus",
  }), []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);

      const { rows: fetchedRows, total } = await fetchLibroGobierno({
        page,
        pageSize,
        sortModel,
        filters: {
          key: debouncedQ || undefined,
          ...serverFiltersFromGrid,
        },
      });

      setRows(fetchedRows);
      setRowCount(total);
    } catch (e) {
      console.error(e);
      setError("No se pudo cargar la bandeja.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshData = async () => {
    await loadData();
  };

  const verExpediente = (expediente) => {
    if (expediente.migrado === "SI" && expediente.estadoMigracion !== "EXPEDIENTE_TURNADO") {
      showSnackbar(`Él expediente ${expediente.numExpediente} ha sido migrado pero NO ha sido turnado, no es posible visualizarlo.`, "info");
      return;
    }

    expediente.carpetaId = expediente.id;

    if (expediente.tipoEntrada !== "Promocion" && expediente.estatus !== "Turnado") {
      setItem(expediente);
      navigate("/api/bandeja/expediente", {
        state: {
          carpetaId: expediente.carpetaId,
          tabnav: 0,
          isConsulta: !expediente.asignado,
          from: location.pathname,
        },
      });
    }
  };

  return (
    <>
      <Box sx={{ marginTop: 2, marginBottom: 2 }}>
        <Divider />
      </Box>

      <TableMovimientos
        titleTable="Libro de gobierno"
        onRefresh={refreshData}
        q={q}
        setQ={setQ}
        rows={rows}
        rowCount={rowCount}
        loading={loading}
        getRowId={(row) => row.id}
        page={page}
        setPage={setPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        errorFetch={error}
        columns={columns}
        typeCursor="pointer"
        onRowClick={(params) => verExpediente(params.row)}
      />
    </>
  );
};

export default LibroGobierno;
