import { useCallback, useEffect, useMemo, useState } from "react";
import TableBandejaOficios from "./Grid/TableBandejaOficios";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { fetchOficios, cancelOficio, GRID_CONFIG } from "../../../shared/services/DocumentoService";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";
import useDebounce from "../../../hooks/useDebounce";

const Bandeja = () => {
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorFetch, setErrorFetch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([{ field: "fechaEmision", sort: "desc" }]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);
  const [modalOpen, setModalOpen] = useState(false);
  const { showSnackbar } = useSnackbar();
  const [idDoc, setIdDoc] = useState({ id: 0, folio: '' });

  const gridFilterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

  const loadBandeja = useCallback(async () => {
    setLoading(true);
    setErrorFetch("");
    try {
      const serverFilters = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
      const { rows: fetchedRows, total } = await fetchOficios({
        page,
        pageSize,
        sortModel,
        filters: {
          key: debouncedQ || undefined,
          ...serverFilters,
        },
      });
      setRows(fetchedRows);
      setRowCount(total);
    } catch (error) {
      console.error("Error cargando registros:", error);
      setErrorFetch("No fue posible cargar los oficios.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

  useEffect(() => {
    loadBandeja();
  }, [loadBandeja]);

  const handleRefresh = () => {
    setPage(0);
    loadBandeja();
  };

  const handleConfirm = async () => {
    try {
      await cancelOficio(idDoc.id);
      loadBandeja();
      showSnackbar("Oficio " + idDoc.folio + " cancelado con éxito", "success");
    } catch (error) {
      showSnackbar("Error al cancelar el oficio: " + idDoc.folio, "error");
    }
    setIdDoc({ id: 0, folio: '' });
  };

  return (
    <>
      <TableBandejaOficios
        rows={rows}
        rowCount={rowCount}
        page={page}
        setPage={setPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        onRefresh={handleRefresh}
        loading={loading}
        errorFetch={errorFetch}
        setModalOpen={setModalOpen}
        setIdDoc={setIdDoc}
        q={q}
        setQ={setQ}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
      />

      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Cancelar oficio?"
        message={<>
          Se cancelará el oficio con folio <strong>{idDoc.folio}</strong> de manera permanente.
        </>}
        confirmationButton="Sí, cancelar oficio"
        closeButton="No, salir"
      />
    </>
  );
};

export default Bandeja;
