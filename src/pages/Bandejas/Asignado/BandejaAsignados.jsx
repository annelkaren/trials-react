import {
  Box, Divider, FormControl, IconButton, InputLabel, MenuItem, Modal,
  Paper, Select, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow
} from "@mui/material";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { useLocation, useNavigate } from "react-router-dom";

import TableMovimientos from "@/components/Table/TableMovimientos";
import ConfirmationDialog from "@/components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import HeaderBandejaAsignados from "./Grid/HeaderBandejaAsignados";
import ButtonsAccionRapida from "./Grid/ButtonsAccionRapida";
import ModalTurnado from "@/components/ModalTurnarPersonalJuzgado/ModalTurnar";
import ModalPieza from "@/components/ModalPieza/ModalPieza";
import SendButton from "@/components/Button/SendButton";

import { fetchAsignados, fetchFiltros } from "@/shared/services/BandejaAsignadosService";
import { acoplarPieza } from "@/shared/services/CarpetaService";
import { fetchPersonalTurnado } from "@/shared/services/PersonasService";
import { loadFromLocalStorage, saveInLocalStorage } from "@/shared/LocalStorageUtils";
import { useItem } from "@/components/ItemProvider/ItemContext";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { hasRole } from "@/shared/Util";
import { formatDate } from "@/shared/utils/dateUtils";
import useDebounce from "@/hooks/useDebounce";
import text from "@/assets/Glosario";

const BASE_KEY = "bandejaAsignados";

// -----------------------------------------------------------------------------
// TODO: REFACTOR PENDIENTE — Homologar al patrón canónico de Catalogos/Bandejas
// -----------------------------------------------------------------------------
// Este componente NO sigue el patrón estándar del resto del codebase por tres
// razones estructurales que requieren coordinación con el back-end:
//
// 1. FIRMA DEL SERVICIO: `fetchAsignados` recibe argumentos posicionales:
//      fetchAsignados(personaJuzgadoSelected, page, pageSize, sortParam, q, tipoEntrada)
//    El estándar del resto del proyecto es un objeto:
//      fetchXxx({ page, pageSize, sortModel, filters })
//
// 2. CONTRATO DE RESPUESTA: el servicio devuelve `{ content, page: { totalElements } }`.
//    El estándar es `{ rows, total }`.
//
// 3. LÓGICA ESPECIAL EN EL FETCH: el callback de carga tiene comportamiento
//    propio que va más allá de setRows/setRowCount:
//    - Auto-selección cuando la búsqueda por QR arroja exactamente 1 resultado.
//    - Actualización de indicadores via `indicadoresRef.current?.loadIndicadores()`.
//    - Estado `refreshKey` para forzar recargas externas sin cambiar los parámetros.
//    - Filtros adicionales: `personaJuzgadoSelected` y `tipoEntrada`.
//
// PLAN DE MIGRACIÓN (cuando se coordine con el back-end):
//   a) Actualizar `fetchAsignados` en BandejaAsignadosService para aceptar objeto
//      y devolver `{ rows, total }`.
//   b) Adaptar el componente a las nuevas variables base del patrón canónico.
//   c) Extraer la lógica de auto-select a un efecto separado post-carga.
// -----------------------------------------------------------------------------

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "35%",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  maxHeight: "80vh",
  overflowY: "auto",
};

const Bandeja = () => {
  // --- tabla ---
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorFetch, setErrorFetch] = useState("");
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState([{ field: "fechaAsignacion", sort: "desc" }]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);
  const [refreshKey, setRefreshKey] = useState(0);

  // --- selección / carrito ---
  const [rowSelectionModel, setRowSelectionModel] = useState(
    () => loadFromLocalStorage(BASE_KEY, "selected", [])
  );
  const [cartItems, setCartItems] = useState(
    () => loadFromLocalStorage(BASE_KEY, "cart", [])
  );
  const [isModalOpen, setModalOpen] = useState(false);

  // --- diálogo salida ---
  const [dialogOpen, setDialogOpen] = useState(false);

  // --- modales turnar / pieza ---
  const [openModal, setOpenModal] = useState(false);
  const [modalData, setModalData] = useState([]);
  const [openModalPieza, setOpenModalPieza] = useState(false);
  const [modalDataPieza, setModalDataPieza] = useState({});
  const [openConfirmPieza, setOpenConfirmPieza] = useState(false);
  const [confirmDataPieza, setConfirmDataPieza] = useState([]);
  const [titleDialogConfirm, setTitleDialogConfirm] = useState("");
  const [messageDialogConfirm, setMessageDialogConfirm] = useState("");
  const [buttonOkLabel, setButtonOkLabel] = useState("");
  const [buttonCancelLabel, setButtonCancelLabel] = useState("");

  // --- personal juzgado / tipo entrada ---
  const [personalJuzgado, setPersonalJuzgado] = useState([]);
  const [personaJuzgadoSelected, setPersonaJuzgadoSelected] = useState("");
  const [tipoEntrada, setTipoEntrada] = useState("");
  const [tipoBandejaOptions, setTipoBandejaOptions] = useState([]);

  const indicadoresRef = useRef();
  const { item, setItem } = useItem();
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();

  /* ---------- inicialización ---------- */
  useEffect(() => {
    if (hasRole("JUEZ")) handleFetchPersonalJuzgado();
    loadTipoEntradas();
  }, []);

  useEffect(() => {
    if (item && item?.searchPieza) {
      navigate("/api/bandeja/expediente", {
        state: {
          carpetaId: item.carpetaId,
          tabnav: 0,
          isConsulta: item.isConsulta,
          from: location.pathname,
        },
      });
    }
  }, [item, navigate, location.pathname]);

  /* ---------- persistencia LS ---------- */
  useEffect(() => {
    saveInLocalStorage(BASE_KEY, "selected", rowSelectionModel);
  }, [rowSelectionModel]);

  useEffect(() => {
    saveInLocalStorage(BASE_KEY, "cart", cartItems);
  }, [cartItems]);

  /* ---------- carga de datos ---------- */
  const loadList = useCallback(async () => {
    setLoading(true);
    setErrorFetch("");
    const regex = /^[a-zA-Z]\.\d+$/;
    const sortParam = sortModel[0]
      ? `${sortModel[0].field},${sortModel[0].sort}`
      : "fechaAsignacion,desc";

    try {
      const bandejaData = await fetchAsignados(
        personaJuzgadoSelected || undefined,
        paginationModel.page,
        paginationModel.pageSize,
        sortParam,
        debouncedQ,
        tipoEntrada
      );

      setRows(bandejaData.content);
      setRowCount(bandejaData.page.totalElements);
      indicadoresRef.current?.loadIndicadores();

      if (regex.test(debouncedQ) && bandejaData.content.length === 1) {
        const autoItem = bandejaData.content[0];
        setRowSelectionModel([autoItem.movimientoId]);
        setCartItems((prev) =>
          prev.some((cartItem) => cartItem.movimientoId === autoItem.movimientoId)
            ? prev
            : [...prev, autoItem]
        );
        setQ("");
      }
    } catch (error) {
      console.error("Error cargando registros:", error);
      setErrorFetch("No fue posible cargar la bandeja.");
    } finally {
      setLoading(false);
    }
  }, [paginationModel, sortModel, debouncedQ, personaJuzgadoSelected, tipoEntrada, refreshKey]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  /* ---------- tipo entradas / personal juzgado ---------- */
  const loadTipoEntradas = async () => {
    try {
      const response = await fetchFiltros("ASIGNADOS");
      response.push({ clave: "", etiqueta: "Todas" });
      setTipoBandejaOptions(response);
    } catch (error) {
      console.error(error);
    }
  };

  const handleFetchPersonalJuzgado = async () => {
    try {
      const personal = await fetchPersonalTurnado();
      personal.push({ id: "", nombre: "Mis asignaciones" });
      personal.sort((a, b) =>
        a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
      );
      setPersonalJuzgado(personal);
    } catch (error) {
      console.error(error);
    }
  };

  /* ---------- refresh ---------- */
  const handleRefresh = useCallback((nuevoTipoEntrada) => {
    setQ("");
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    if (nuevoTipoEntrada !== undefined) setTipoEntrada(nuevoTipoEntrada);
    setRefreshKey((k) => k + 1);
  }, []);

  /* ---------- selección ↔ carrito ---------- */
  const handleSelectionChange = useCallback(
    (newModel) => {
      const added = newModel.filter((id) => !rowSelectionModel.includes(id));
      const removed = rowSelectionModel.filter((id) => !newModel.includes(id));
      setRowSelectionModel(newModel);
      setCartItems((prev) => {
        const updated = prev.filter((cartItem) => !removed.includes(cartItem.movimientoId));
        const toAdd = rows.filter(
          (row) =>
            added.includes(row.movimientoId) &&
            !updated.some((cartItem) => cartItem.movimientoId === row.movimientoId)
        );
        return [...updated, ...toAdd];
      });
    },
    [rowSelectionModel, rows]
  );

  const handleRemoveFromCart = (movimientoId) => {
    setCartItems((prev) => prev.filter((cartItem) => cartItem.movimientoId !== movimientoId));
    setRowSelectionModel((prev) => prev.filter((id) => id !== movimientoId));
  };

  /* ---------- modales ---------- */
  const handleOpenModal = useCallback((items, modal = "") => {
    if (modal === "pieza") {
      setModalDataPieza(items);
      setOpenModalPieza(true);
      return;
    }
    if (modal === "confirm") {
      setOpenConfirmPieza(true);
      setConfirmDataPieza(items);
      return;
    }
    setModalData(items);
    setOpenModal(true);
  }, []);

  const handleCloseModal = useCallback((event, modal = "") => {
    if (modal === "pieza") {
      setOpenModalPieza(false);
      setModalDataPieza({});
    }
    if (modal === "confirm") {
      setOpenConfirmPieza(false);
    }
    setOpenModal(false);

    setRowSelectionModel(loadFromLocalStorage(BASE_KEY, "selected", []));
    setCartItems(loadFromLocalStorage(BASE_KEY, "cart", []));
  }, []);

  /* ---------- turnado ---------- */
  const handleSingleTurnar = useCallback(
    (carpetaId) => {
      const itemToAdd = rows.find((row) => row.carpetaId === carpetaId);
      handleOpenModal([itemToAdd]);
    },
    [rows, handleOpenModal]
  );

  const addToTurnado = () => {
    if (cartItems.length === 0) {
      showSnackbar("Selecciona al menos un registro", "error");
      return;
    }
    handleOpenModal(cartItems);
  };

  /* ---------- pieza ---------- */
  const handleConfirmPieza = useCallback(async () => {
    try {
      await acoplarPieza(confirmDataPieza);
      if (confirmDataPieza.estatus === "CANCELADO")
        showSnackbar("Pieza cancelada", "success");
      else
        showSnackbar("Pieza integrada exitosamente", "success");
      handleRefresh();
    } catch (error) {
      console.error(error);
      if (error.response) {
        showSnackbar(error.response.data.detail, "error");
      } else {
        showSnackbar("¡Algo salió mal!", "error");
      }
    }
  }, [confirmDataPieza, showSnackbar, handleRefresh]);

  const isCarpetaAsignadaPromocion = useCallback(
    (carpetaId) =>
      rows.some(
        (el) =>
          el.carpetaId === carpetaId &&
          el.tipoEntrada === "Demanda" &&
          el.estatus === "Asignado"
      ),
    [rows]
  );

  /* ---------- navegar expediente ---------- */
  const verExpediente = useCallback(
    (expediente) => {
      if (expediente.tipoEntrada !== "Promocion" && expediente.estatus !== "Turnado") {
        setItem(expediente);
        const data = {
          carpetaId: expediente.carpetaId,
          tabnav: 0,
          from: location.pathname,
        };
        if (personaJuzgadoSelected !== "") data.isConsulta = true;
        navigate("/api/bandeja/expediente", { state: data });
      }
    },
    [navigate, location.pathname, personaJuzgadoSelected]
  );

  /* ---------- columnas ---------- */
  const columns = useMemo(
    () => [
      { field: "expediente", headerName: text.NoExpediente, flex: 1, minWidth: 160 },
      {
        field: "tipoEntrada",
        headerName: text.TipoEntrada,
        flex: 1,
        minWidth: 160,
        valueGetter: (value, row) => {
          const t = row?.tipoEntrada;
          const tp = row?.tipoPromocion;
          return (
            (t === "Promocion" ? "Promoción" : t) +
            (tp === "CORREO_ELECTRONICO" ? " Electrónica" : "")
          );
        },
      },
      { field: "concepto", headerName: text.Concepto, flex: 1.5, minWidth: 200 },
      {
        field: "fechaTurnado",
        headerName: text.FechaTurnado,
        flex: 1,
        minWidth: 180,
        sortable: true,
        valueGetter: (value, row) => formatDate(row?.fechaTurnado),
      },
      {
        field: "fechaTermino",
        headerName: text.FechaTermino,
        flex: 1,
        minWidth: 180,
        sortable: true,
        valueGetter: (value, row) => formatDate(row?.fechaTermino),
      },
      { field: "estatus", headerName: text.Estatus, flex: 0.8, minWidth: 120 },
      {
        field: "acciones",
        headerName: text.Acciones,
        sortable: false,
        filterable: false,
        minWidth: 220,
        renderCell: (params) => (
          <ButtonsAccionRapida
            item={params.row}
            handleSingleTurnar={handleSingleTurnar}
            handleOpenModal={handleOpenModal}
            handleCloseModal={handleCloseModal}
            handleConfirmPieza={handleConfirmPieza}
            setMessageDialogPieza={setMessageDialogConfirm}
            setTitleDialogConfirm={setTitleDialogConfirm}
            setButtonCancelLabel={setButtonCancelLabel}
            setButtonOkLabel={setButtonOkLabel}
            handleRefresh={handleRefresh}
            isCarpetaAsignadaPromocion={isCarpetaAsignadaPromocion}
            personaJuzgadoSelected={personaJuzgadoSelected}
          />
        ),
      },
    ],
    [
      handleSingleTurnar,
      handleOpenModal,
      handleCloseModal,
      handleConfirmPieza,
      handleRefresh,
      isCarpetaAsignadaPromocion,
      personaJuzgadoSelected,
    ]
  );

  /* ---------- top bar ---------- */
  const actionsTopBar = useMemo(
    () => [
      {
        key: "send",
        render: () => <SendButton onClick={addToTurnado} />,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartItems]
  );

  /* ---------- render ---------- */
  return (
    <>
      {/* Modal carrito */}
      <Modal
        open={isModalOpen}
        onClose={() => setModalOpen(false)}
        aria-labelledby="modal-carrito-title"
        aria-describedby="modal-carrito-description"
      >
        <Box sx={modalStyle}>
          <h3 id="modal-carrito-title">Carrito</h3>
          {cartItems.length === 0 ? (
            <p id="modal-carrito-description">No hay items en el carrito.</p>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell align="center">Folio</TableCell>
                    <TableCell align="center">No. Expediente</TableCell>
                    <TableCell align="center">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cartItems.map((cartItem) => (
                    <TableRow key={cartItem.movimientoId}>
                      <TableCell align="center">{cartItem.folio}</TableCell>
                      <TableCell align="center">{cartItem.expediente}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          onClick={() => handleRemoveFromCart(cartItem.movimientoId)}
                        >
                          <CloseIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          {cartItems.length > 0 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 2,
                marginBottom: -4,
              }}
            >
              <p>Total de registros: {cartItems.length}</p>
            </Box>
          )}
        </Box>
      </Modal>

      {/* Header: indicadores + botón Cerrar */}
      <HeaderBandejaAsignados ref={indicadoresRef} />

      <Box sx={{ marginTop: 2, marginBottom: 2 }}>
        <Divider />
      </Box>

      {/* Barra de filtros */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        flexWrap="wrap"
        useFlexGap
        alignItems={{ xs: "stretch", sm: "center" }}
        sx={{ mb: 2 }}
      >
        <Select
          value={tipoEntrada}
          onChange={(e) => {
            const val = e.target.value;
            setTipoEntrada(val);
            handleRefresh(val);
          }}
          displayEmpty
          inputProps={{ "aria-label": "Tipo de Bandeja" }}
          sx={{ minWidth: 220 }}
        >
          <MenuItem disabled value="">
            <em>Seleccione tipo de entrada</em>
          </MenuItem>
          {tipoBandejaOptions.map((option) => (
            <MenuItem key={option.clave} value={option.clave}>
              {option.etiqueta}
            </MenuItem>
          ))}
        </Select>

        {hasRole("JUEZ") && (
          <FormControl sx={{ minWidth: 220 }}>
            <InputLabel id="personal-juzgado-label">Personal del juzgado</InputLabel>
            <Select
              labelId="personal-juzgado-label"
              value={personaJuzgadoSelected}
              onChange={(e) => setPersonaJuzgadoSelected(e.target.value)}
              label="Personal del juzgado"
            >
              {personalJuzgado.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                  {option.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Stack>

      <TableMovimientos
        titleTable="Bandeja de asignados"
        onRefresh={() => handleRefresh()}
        q={q}
        setQ={setQ}
        rows={rows}
        rowCount={rowCount}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        errorFetch={errorFetch}
        columns={columns}
        actionsTopBar={actionsTopBar}
        getRowId={(row) => row.movimientoId}
        enableRowSelection
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={handleSelectionChange}
        isRowSelectable={(params) =>
          params.row.estatus !== "Turnado" && personaJuzgadoSelected === ""
        }
        onRowClick={(params) => verExpediente(params.row)}
        typeCursor="pointer"
      />

      {/* Modales turnar / pieza */}
      <ModalTurnado
        open={openModal}
        onClose={handleCloseModal}
        data={modalData}
        handleRefresh={handleRefresh}
      />
      <ModalPieza
        open={openModalPieza}
        onClose={(e) => handleCloseModal(e, "pieza")}
        data={modalDataPieza}
        handleRefresh={handleRefresh}
      />

      {/* Diálogo confirmación pieza */}
      <ConfirmationDialog
        open={openConfirmPieza}
        onClose={(e) => handleCloseModal(e, "confirm")}
        onConfirm={handleConfirmPieza}
        title={titleDialogConfirm}
        message={messageDialogConfirm}
        btnLeft={buttonCancelLabel}
        btnRight={buttonOkLabel}
      />

      {/* Diálogo salida */}
      <ConfirmationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Confirmar salida"
        btnLeft="No, cancelar"
        btnRight="Sí, dar salida"
      />
    </>
  );
};

export default Bandeja;
