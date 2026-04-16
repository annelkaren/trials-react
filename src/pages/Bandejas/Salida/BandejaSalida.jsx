import { useCallback, useEffect, useMemo, useState } from "react";
import { Divider } from "@mui/material";
import BandejaSalidaTable from "./Grid/BandejaSalidaTable";
import ConfirmationModal from "./ConfirmationModal/ConfirmationModal";
import Carrito from "./Carrito/Carrito";
import HeaderBandejaSalida from "./Grid/HeaderBandejaSalida";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import useDebounce from "@/hooks/useDebounce";

// Servicios
import { fetchBandejaSalidaConFiltros, turnadoDocumento, SALIDA_GRID_CONFIG } from "@/shared/services/DocumentoService";
import { buildServerFiltersFromGrid } from "@/shared/utils/gridServerFilterUtils";
import { getReporteMovimiento } from "@/shared/services/MovimientoService";
import { downloadPdf } from "@/shared/Util";

const BandejaSalida = () => {

  // ---- Tabla: datos & estado remoto
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorFetch, setErrorFetch] = useState(null);

  // ---- Parámetros de la tabla (server-side)
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState([{ field: "fechaRegistro", sort: "desc" }]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);

  // ---- Selección & carrito
  const [rowSelectionModel, setRowSelectionModel] = useState([]); // [movimientoId]
  const [cartItems, setCartItems] = useState([]); // objetos completos seleccionados

  // ---- Estados requeridos por Header/Carrito/Modal 
  const [errorMessages, setErrorMessages] = useState({});
  const [encargadosCarrito, setEncargadosCarrito] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false); // Carrito abre como Modal
  const [dialogOpen, setDialogOpen] = useState(false); // ConfirmationModal

  // ---- Form controlado por el padre 
  const [formData, setFormData] = useState({ respEntrega: {} });

  // ---- Snackbar
  const { showSnackbar } = useSnackbar();

  const gridFilterMapping = useMemo(() => SALIDA_GRID_CONFIG.filterMapping, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setErrorFetch(null);
    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
      const { rows: fetchedRows, total } = await fetchBandejaSalidaConFiltros({
        page: paginationModel.page,
        pageSize: paginationModel.pageSize,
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
      setErrorFetch("No se pudo cargar la bandeja.");
    } finally {
      setLoading(false);
    }
  }, [paginationModel, sortModel, filterModel, debouncedQ, gridFilterMapping]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleRefresh = useCallback(() => {
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  // ocultar en tabla lo que está en carrito
  const cartIdSet = useMemo(() => new Set(cartItems.map(item => item.movimientoId)), [cartItems]);
  const visibleRows = useMemo(
    () => rows.filter(row => !cartIdSet.has(row.movimientoId)),
    [rows, cartIdSet]
  );

  // ---- Carrito: agregar seleccionados desde la tabla (se ocultan al instante)
  const handleAddSelectedToCart = useCallback(() => {
    if (!rowSelectionModel?.length) return;
    const selected = visibleRows.filter((row) => rowSelectionModel.includes(row.movimientoId));
    const newOnes = selected.filter(
      (item) => !cartItems.some((cartItem) => cartItem.movimientoId === item.movimientoId)
    );
    if (newOnes.length) {
      setCartItems((prev) => [...prev, ...newOnes]);
      showSnackbar(`${newOnes.length} registros agregado(s) al carrito`, "success");
    }
    setRowSelectionModel([]);
  }, [visibleRows, rowSelectionModel, cartItems, showSnackbar]);

  // ---- Carrito: agregar por fila individual
  const handleAddSingleToCart = useCallback(
    (movimientoId) => {
      const itemToAdd = rows.find((row) => row.movimientoId === movimientoId);
      if (!itemToAdd) return;
      const exists = cartItems.some((cartItem) => cartItem.movimientoId === movimientoId);
      if (!exists) {
        setCartItems((prev) => [...prev, itemToAdd]);
        showSnackbar(`Registro ${movimientoId} agregado al carrito`, "success");
      }
    },
    [rows, cartItems, showSnackbar]
  );

  // ---- Carrito: quitar del carrito => reaparece en la tabla
  const handleRemoveFromCart = useCallback((movimientoId) => {
    setCartItems((prev) => prev.filter((i) => i.movimientoId !== movimientoId));
  }, []);

  // ---- Confirmar salida (turnado + reporte)
  const handleConfirmarSalida = useCallback(async () => {
    const idList = cartItems.map((o) => o.movimientoId);
    const personaCarrito = formData?.respEntrega?.id ?? null;

    const body = { idList, personaCarrito };

    if (personaCarrito === null) {
      setErrorMessages({
        respEntrega: "El responsable de entrega es requerido",
      });
      showSnackbar("El responsable de entrega es requerido", "error");
      return;
    }

    try {
      const response = await turnadoDocumento(body);

      // Remover definitivamente de la tabla los IDs enviados
      const ids = new Set(idList);
      setRows((prev) => prev.filter((r) => !ids.has(r.movimientoId)));
      setRowCount((prev) => Math.max(0, prev - ids.size));
      setCartItems([]);
      setDialogOpen(false);
      setDrawerOpen(false);
      showSnackbar("Envío de carrito exitoso", "success");

      await loadList();

      // La generación del PDF es opcional — si falla no revierte el turnadoDocumento
      try {
        const pdf = await getReporteMovimiento(response);
        downloadPdf(pdf, "ReporteMovimientoSalida.pdf");
      } catch (pdfError) {
        console.error("Error al generar el reporte de movimiento:", pdfError);
        showSnackbar("Salida registrada, pero no se pudo generar el reporte PDF", "warning");
      }
    } catch (error) {
      console.error("Error al dar salida a carrito:", error);
      showSnackbar("¡Algo salió mal al confirmar la salida!", "error");
    }
  }, [cartItems, formData, showSnackbar, loadList]);

  return (

    <>
      {/* Header controla validación, abrir carrito y abrir confirmación */}
      <HeaderBandejaSalida
        errorMessages={errorMessages}
        setErrorMessages={setErrorMessages}
        encargadosCarrito={encargadosCarrito}
        setEncargadosCarrito={setEncargadosCarrito}
        setDrawerOpen={setDrawerOpen}
        setDialogOpen={setDialogOpen}
        formData={formData}
        setFormData={setFormData}
      />

      <Divider sx={{ my: 2 }} />

      <BandejaSalidaTable
        // datos (ya filtrados para ocultar lo que está en carrito)
        rows={visibleRows}
        rowCount={rowCount}
        loading={loading}
        error={errorFetch}

        // server-side params
        paginationModel={paginationModel}
        sortModel={sortModel}
        filterModel={filterModel}
        q={q}

        // handlers para cambiar params
        onPaginationModelChange={setPaginationModel}
        onSortModelChange={setSortModel}
        onFilterModelChange={setFilterModel}
        onSearchChange={setQ}
        onRefresh={handleRefresh}

        // selección & acciones de carrito controladas por el padre
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={setRowSelectionModel}
        onAddSelectedToCart={handleAddSelectedToCart}
        onAddSingleToCart={handleAddSingleToCart}
      />

      {/* Carrito como modal */}
      <Carrito
        isModalOpen={drawerOpen}
        setModalOpen={setDrawerOpen}
        cartItems={cartItems}
        handleRemoveFromCart={handleRemoveFromCart}
      />

      {/* Modal de confirmación  */}
      <ConfirmationModal
        isModalOpen={dialogOpen}
        setModalOpen={setDialogOpen}
        cartItems={cartItems}
        handleConfirmarSalida={handleConfirmarSalida}
        formData={formData}
      />
    </>
  );
};

export default BandejaSalida;

