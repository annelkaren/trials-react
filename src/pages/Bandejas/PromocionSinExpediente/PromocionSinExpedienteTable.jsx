import { useMemo, useState } from "react";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import { fetchBandejaPromocionesPendientes, migrarExpedientePromocion, GRID_CONFIG } from "../../../shared/services/PromocionService";
import { Tooltip } from "@mui/material";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import ImportExportIcon from '@mui/icons-material/ImportExport';
import useServerDataGrid from "../../../hooks/useServerDataGrid";

const PromocionSinExpedienteTable = () => {
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [expedienteMigrar, setExpedienteMigrar] = useState(null);

  const filterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

  const { rows, rowCount, loading, errorFetch, page, setPage, pageSize, setPageSize,
    sortModel, setSortModel, filterModel, setFilterModel, q, setQ,
    loadList, handleRefresh,
  } = useServerDataGrid(fetchBandejaPromocionesPendientes, { filterMapping });

  const confirmMigracion = (row) => {
    setDialogOpen(true);
    setExpedienteMigrar(row);
  };

  const migrarExpediente = async () => {
    try {
      const response = await migrarExpedientePromocion(expedienteMigrar.id);
      if (response.id) {
        showSnackbar("Promoción registrada correctamente en la bandeja de entrada", "success");
        loadList();
      }
      setDialogOpen(false);
    } catch (error) {
      showSnackbar("Ha ocurrido un error al registrar el expediente", "error");
    }
  };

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

  return <>
    <TableMovimientos
      titleTable={"Bandeja de promociones sin expediente"}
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
};

export default PromocionSinExpedienteTable;
