import { useCallback, useEffect, useState } from "react";
import { getOficiosEnviadoComisario } from "@/shared/services/CentralComisariosService";
import TableOficiosEnviados from "./Grid/TableOficiosEnviados";
import RecibirOficioDialog from "@/components/Alert/RecibirOficioDialog";
import { actualizarEstadoOficioCentralComisarios } from "@/shared/services/CentralComisariosService";

const OficiosEnviados = () => {
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorFetch, setErrorFetch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [oficioSeleccionado, setOficioSeleccionado] = useState(null);
  const [q, setQ] = useState("");
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const [sortModel, setSortModel] = useState([]);
  const [filterModel, setFilterModel] = useState({ items: [] });

  const handleRecibirOficio = (oficio) => {
    console.log("Recibir oficio:", oficio);
    setOficioSeleccionado(oficio);
    setDialogMessage(
      `¿Deseas recibir el oficio ${oficio.numero}?`
    );
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setOficioSeleccionado(null);
    setDialogMessage("");
  };

  const handleConfirmRecibir = async () => {
    console.log("Confirmar recibir oficio:", oficioSeleccionado);

    if (!oficioSeleccionado) return;

    try {
      await actualizarEstadoOficioCentralComisarios(
        oficioSeleccionado.id,
        oficioSeleccionado.personaId,
         "DEVUELTO",
      );

      handleCloseDialog();
      fetchData();
    } catch (error) {
      console.error("Error al recibir el oficio:", error);
    }

    handleCloseDialog();
    fetchData();
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorFetch("");
      const data = await getOficiosEnviadoComisario({
        page: paginationModel.page,
        size: paginationModel.pageSize,
      });

      setRows(data.content ?? []);
      setRowCount(data.totalElements ?? 0);
    } catch (error) {
      console.error("Error al obtener oficios asignados:", error);
      setErrorFetch("No se pudieron obtener los oficios enviados.");
    } finally {
      setLoading(false);
    }
  }, [paginationModel]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="oficios-container">
      <h2>Oficios enviados</h2>

      <TableOficiosEnviados
        rows={rows}
        rowCount={rowCount}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        onRefresh={fetchData}
        loading={loading}
        errorFetch={errorFetch}
        q={q}
        setQ={setQ}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        onRecibirOficio={handleRecibirOficio}
      />

      <RecibirOficioDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmRecibir}
        title={"Recibir oficio"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={"Sí, recibir"}
      />

    </div>
  );
};

export default OficiosEnviados;