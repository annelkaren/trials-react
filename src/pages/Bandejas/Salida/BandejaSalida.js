import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {  Divider } from "@mui/material";
import keycloakConf from "../../../api/keycloakConf";
import BandejaSalidaTable from "./Grid/BandejaSalidaTable";
import ConfirmationModal from "./ConfirmationModal/ConfirmationModal";
import Carrito from "./Carrito/Carrito";
import HeaderBandejaSalida from "./Grid/HeaderBandejaSalida";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import useDebounce from "../../../hooks/useDebounce";

// Servicios 
import { fetchBandejaSalidaConFiltros, turnadoDocumento } from "../../../shared/services/DocumentoService";
import { getReporteMovimiento } from "../../../shared/services/MovimientoService";

const BandejaSalida = () => {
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

  // ---- Selección & carrito
  const [selectionModel, setSelectionModel] = useState([]); // [movimientoId]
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

  // Mapear filtros del DataGrid a filtros del backend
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

      const res = await fetchBandejaSalidaConFiltros(payload);
      const r = res?.r ?? res?.data ?? res?.rows ?? [];
      const total = res?.total ?? res?.rowCount ?? 0;

      setRows(r);
      setRowCount(total);
    } catch (e) {
      console.error(e);
      setError("No se pudo cargar la bandeja.");
    } finally {
      setLoading(false);
    }
  }, [getToken, page, pageSize, sortModel, serverFiltersFromGrid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ocultar en tabla lo que está en carrito
  const cartIdSet = useMemo(() => new Set(cartItems.map(i => i.movimientoId)), [cartItems]);
  const visibleRows = useMemo(
    () => rows.filter(r => !cartIdSet.has(r.movimientoId)),
    [rows, cartIdSet]
  );

  // ---- Carrito: agregar seleccionados desde la tabla (se ocultan al instante)
  const handleAddSelectedToCart = useCallback(() => {
    if (!selectionModel?.length) return;
    const selected = visibleRows.filter((r) => selectionModel.includes(r.movimientoId));
    const newOnes = selected.filter(
      (item) => !cartItems.some((c) => c.movimientoId === item.movimientoId)
    );
    if (newOnes.length) {
      setCartItems((prev) => [...prev, ...newOnes]);
      showSnackbar(`${newOnes.length} registros agregado(s) al carrito`, "success");
    }
    setSelectionModel([]);
  }, [visibleRows, selectionModel, cartItems, showSnackbar]);

  // ---- Carrito: agregar por fila individual
  const handleAddSingleToCart = useCallback(
    (movimientoId) => {
      const itemToAdd = rows.find((r) => r.movimientoId === movimientoId);
      if (!itemToAdd) return;
      const exists = cartItems.some((c) => c.movimientoId === movimientoId);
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
    
    if(personaCarrito === null) {
      setErrorMessages({
        respEntrega: "El responsable de entrega es requerido",
      });
      showSnackbar("El responsable de entrega es requerido", "error");
      return;
    }

    try {
      const token = getToken();
      const response = await turnadoDocumento(token, body);
      
      let pdf = await getReporteMovimiento(token, response);
      var blob = new Blob([pdf], { type: "application/pdf" });
      let link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.target = "ReporteMovimientoSalida.pdf";
      link.click();


      // Remover definitivamente de la tabla los IDs enviados
      const ids = new Set(idList);
      setRows((prev) => prev.filter((r) => !ids.has(r.movimientoId)));
      setRowCount((prev) => Math.max(0, prev - ids.size));
      setCartItems([]);
      setDialogOpen(false);
      setDrawerOpen(false);
      showSnackbar("Envío de carrito exitoso", "success");

      await loadData();
    } catch (error) {
      console.error("Error al dar salida a carrito:", error);
      showSnackbar("¡Algo salió mal al confirmar la salida!", "error");
    }
  }, [cartItems, formData, getToken, showSnackbar]);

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
        error={error}

        // server-side params
        page={page}
        pageSize={pageSize}
        sortModel={sortModel}
        filterModel={filterModel}
        q={q}

        // handlers para cambiar params
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onSortModelChange={setSortModel}
        onFilterModelChange={setFilterModel}
        onSearchChange={setQ}
        onRefresh={loadData}

        // selección & acciones de carrito controladas por el padre
        selectionModel={selectionModel}
        onSelectionModelChange={setSelectionModel}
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

