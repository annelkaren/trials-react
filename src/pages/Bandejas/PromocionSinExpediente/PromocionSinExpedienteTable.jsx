import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import { fetchBandejaPromocionesPendientes, migrarExpedientePromocion } from "../../Registro/PromocionSInExpediente/PromocionService";
import keycloakConf from "../../../api/keycloakConf";
import useDebounce from "../../../hooks/useDebounce";
import {  Tooltip } from "@mui/material";
import IosShareIcon from '@mui/icons-material/IosShare';
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { useLocation } from 'react-router-dom';
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import ImportExportIcon from '@mui/icons-material/ImportExport';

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
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [expedienteMigrar, setExpedienteMigrar] = useState(null);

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

            <Tooltip title="Migrar expediente">
              <ImportExportIcon
                style={{ marginRight: '10px', cursor: 'pointer' }}
                className="icon-color"
                onClick={(e) => {
                  e.stopPropagation();
                  confirmMigracion(params.row);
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

  const confirmMigracion = (row) => {
    setDialogOpen(true);
    setExpedienteMigrar(row);
  };

  const migrarExpediente = async () => {
    try {
      const token = getToken();
      const response = await migrarExpedientePromocion(token, expedienteMigrar.id);
      if (response.id) {
        showSnackbar("Promoción registrada correctamente en la bandeja de entrada", "success");
        loadData();
      }


    } catch (error) {
      console.log(error);
      showSnackbar("Ha ocurrido un error al registrar el expediente", "error");

    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  return <>
    <TableMovimientos
      // TopBarTables props
      titleTable={"Bandeja de promociones sin expediente"}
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

  

    <ConfirmationModal
              open={dialogOpen}
              onClose={() => setDialogOpen(false)}
              onConfirm={migrarExpediente}
              title="¿Migrar promoción?"
              message="Se generará una nueva promoción en el sistema con la información proporcionada."
              confirmationButton="Sí, generar"
              closeButton="No, cancelar"
          />

  </>;
}

export default PromocionSinExpedienteTable;