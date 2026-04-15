import { useState } from "react";
import TableBandejaOficios from "./Grid/TableBandejaOficios";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { fetchOficios, cancelOficio, GRID_CONFIG } from "../../../shared/services/DocumentoService";
import useServerDataGrid from "hooks/useServerDataGrid";

const Bandeja = () => {
  const { rows, rowCount, loading, errorFetch,
          page, setPage, pageSize, setPageSize,
          sortModel, setSortModel,
          filterModel, setFilterModel,
          q, setQ,
          loadList, handleRefresh,
  } = useServerDataGrid(fetchOficios, {
    filterMapping: GRID_CONFIG.filterMapping,
    initialSort: [{ field: "fechaEmision", sort: "desc" }],
  });

  const [modalOpen, setModalOpen] = useState(false);
  const { showSnackbar } = useSnackbar();
  const [idDoc, setIdDoc] = useState({ id: 0, folio: '' });

  const handleConfirm = async () => {
    try {
      await cancelOficio(idDoc.id);
      loadList();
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
