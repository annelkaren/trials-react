import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import { fetchBandejaPromocionesPendientes, migrarExpedientePromocion } from "../../Registro/PromocionSInExpediente/PromocionService";
import keycloakConf from "../../../api/keycloakConf";
import useDebounce from "../../../hooks/useDebounce";
import { Button, Tooltip, Typography } from "@mui/material";
import IosShareIcon from '@mui/icons-material/IosShare';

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

  const columns = [
    { field: 'folio', headerName: 'Folio', flex: 1 },
    { field: 'expediente', headerName: 'Expediente', flex: 1 },
    { field: 'juzgado', headerName: 'Juzgado', flex: 1 },
    { field: 'tipoJuicio', headerName: 'Tipo de Juicio', flex: 1 },
    { field: 'estatus', headerName: 'Estatus', flex: 1 },
    {
    field: "acciones",
    headerName: "Acciones",
    sortable: false,
    filterable: false,
    width: 140,
    renderCell: (params) => (
      <>
        {params.row.estatus !== "Promoción registrada" && (

          <Tooltip title="Migrar">
            <IosShareIcon
              style={{ marginRight: '10px', cursor: 'pointer' }}
              className="icon-color"
              onClick={(e) => {
                e.stopPropagation();
                migrarExpediente(params.row);
              }}
            />
          </Tooltip>
        )}
      </>
    ),
  }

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

  const migrarExpediente = async (row) => {

  
    try {
        const token = getToken();
        const response = await migrarExpedientePromocion(token, row.id);
        if(response.id){
          alert("Promoción registrada correctamente en bandeja de entrada ");
        }

        
      } catch (error) {
      console.log(error);
       
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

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