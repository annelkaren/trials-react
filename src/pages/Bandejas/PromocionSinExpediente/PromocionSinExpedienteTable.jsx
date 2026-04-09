import { useCallback, useEffect, useMemo, useState } from "react";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import { fetchBandejaPromocionesPendientes, migrarExpedientePromocion, GRID_CONFIG } from "../../../shared/services/PromocionService";
import useDebounce from "../../../hooks/useDebounce";
import { Tooltip } from "@mui/material";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import ImportExportIcon from '@mui/icons-material/ImportExport';
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";

const PromocionSinExpedienteTable = () => {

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

  const gridFilterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

  const columns = useMemo(() => [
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
  ], []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
      const { rows: fetchedRows, total } = await fetchBandejaPromocionesPendientes({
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
    } catch (error) {
      console.error(error);
      setError("No se pudo cargar la bandeja.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

  const handleRefresh = () => { setPage(0); loadData(); };

  const confirmMigracion = (row) => {
    setDialogOpen(true);
    setExpedienteMigrar(row);
  };

  const migrarExpediente = async () => {
    try {
      const response = await migrarExpedientePromocion(expedienteMigrar.id);
      if (response.id) {
        showSnackbar("Promoción registrada correctamente en la bandeja de entrada", "success");
        loadData();
      }
      setDialogOpen(false);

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
      onRefresh={handleRefresh}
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
