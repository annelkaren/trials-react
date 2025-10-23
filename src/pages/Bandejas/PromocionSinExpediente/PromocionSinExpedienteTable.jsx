import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import { fetchBandejaPromocionesPendientes } from "../../Registro/PromocionSInExpediente/PromocionService";
import keycloakConf from "../../../api/keycloakConf";
import useDebounce from "../../../hooks/useDebounce";
import { Button, Tooltip } from "@mui/material";

const PromocionSinExpedienteTable = () => {
  // ---- Auth
  const { getToken } = useContext(keycloakConf);

  // ---- Tabla: datos & estado remoto
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ---- Parámetros de la tabla (server-side)
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([]); // [{ field, sort }]
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);

  const [data, setData] = useState([]);

  const columns = [
    { field: 'folio', headerName: 'Folio', flex: 1 },
    { field: 'expediente', headerName: 'Expediente', flex: 1 },
    { field: 'juzgado', headerName: 'Juzgado', flex: 1  },
    { field: 'tipoJuicio', headerName: 'Tipo de Juicio', flex: 1  },
    { field: 'estatus', headerName: 'Estatus', flex: 1  },

  ];

  const serverFiltersFromGrid = useMemo(() => {
    const out = {};
    (filterModel?.items || []).forEach(({ columnField, value }) => {
      if (value !== undefined && value !== null && value !== "") {
        out[columnField] = value;
      }
    });
    if (debouncedQ) out.key = debouncedQ; // búsqueda libre
    return out;
  }, [filterModel, debouncedQ]);

  const loadData = useCallback(async () => {

    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const payload = {
        token,
        page,
        pageSize,
        sortModel,
        filters: serverFiltersFromGrid,
      };

      const res = await fetchBandejaPromocionesPendientes(payload);
      const r = res?.r ?? res?.data ?? res?.rows ?? [];
      const total = res?.total ?? res?.rowCount ?? 0;

      setRows(r);
      setRowCount(total);

    } catch (error) {
      console.error(error);
      setError("No se pudo cargar la bandeja.");
    }
    finally {
      setLoading(false);
    }
  }, [getToken, page, pageSize, sortModel, serverFiltersFromGrid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const actionColumn = useMemo(() => ({
    field: "acciones",
    headerName: "Acciones",
    sortable: false,
    filterable: false,
    flex: 1,
    renderCell: (params) => (
      <Tooltip title="Migrar expediente">
        <Button
          size="small"
          variant="contained"
          color="primary"
          onClick={() => {
            // Acción de migrar expediente
            console.log("Migrar expediente:", params.row.id);
          }}
        >
          Migrar
        </Button>
      </Tooltip>
    ),
  }), [rows]);

  return <>
    <TableMovimientos
      // TopBarTables props
      titleTable={"Bandeja de promociones pendientes"}
      onRefresh={loadData}
      q={q}
      setQ={setQ}

      // DataGrid data
      rows={rows}
      rowCount={rowCount}
      loading={loading}
      errorFetch={error}
      actionColumn={actionColumn}

      // server-side params (TableMovimientos espera setters directos)
      page={page}
      setPage={setPage}
      pageSize={pageSize}
      setPageSize={setPageSize}
      sortModel={sortModel}
      setSortModel={setSortModel}
      filterModel={filterModel}
      setFilterModel={setFilterModel}


      columns={columns}

    />
  </>;
}

export default PromocionSinExpedienteTable;