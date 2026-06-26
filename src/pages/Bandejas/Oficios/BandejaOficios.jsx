import { useState } from "react";
import TableBandejaOficios from "./Grid/TableBandejaOficios";
import ConfirmationModal from "@/components/Modal/ConfirmationModal";
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import { fetchOficios, cancelOficio, GRID_CONFIG } from "@/shared/services/DocumentoService";
import useServerDataGrid from "@/hooks/useServerDataGrid";
import { enviarOficioCentralComisarios } from "@/shared/services/CentralComisariosService";

const Bandeja = () => {
  const { rows, rowCount, loading, errorFetch,
    paginationModel, onPaginationModelChange,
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
  const [modalOpenCentral, setModalOpenCentral] = useState(false);

  const handleConfirm = async () => {
    try {
      await cancelOficio(idDoc.id);
      loadList();
      showSnackbar("Oficio " + idDoc.folio + " cancelado con éxito", "success");
    } catch (error) {
      console.error("Error al cancelar el oficio:", error);
      showSnackbar("Error al cancelar el oficio: " + idDoc.folio, "error");
    }
    setIdDoc({ id: 0, folio: '' });
  };

  const handleEnviarCentralComisarios = async () => {
    try {
      await enviarOficioCentralComisarios(idDoc.id);
      showSnackbar("Oficio " + idDoc.folio + " enviado a la Central de Comisarios con éxito", "success");
    } catch (error) {
      console.error("Error al enviar el oficio a central de comisarios:", error);
      showSnackbar("Error al enviar el oficio: " + idDoc.folio, "error");
    }
  };

  return (
    <>
      <TableBandejaOficios
        rows={rows}
        rowCount={rowCount}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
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
        setModalOpenCentral={setModalOpenCentral}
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

      <ConfirmationModal
        open={modalOpenCentral}
        onClose={() => setModalOpenCentral(false)}
        onConfirm={handleEnviarCentralComisarios}
        title="¿Enviar a la Central de Comisarios?"
        message={<>
          Se enviará el oficio con folio <strong>{idDoc.folio}</strong> a la Central de Comisarios.
        </>}
        confirmationButton="Sí, enviar oficio"
        closeButton="No, salir"
      />
    </>
  );
};

export default Bandeja;
