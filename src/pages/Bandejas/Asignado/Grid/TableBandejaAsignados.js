import { useState, useEffect, useContext, forwardRef, useImperativeHandle } from "react";
import {
  Box, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Checkbox, FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import keycloakConf from "../../../../api/keycloakConf";
import PaginationGeneric from "../../../../components/Pagination/PaginationGeneric";
import { useNavigate } from "react-router-dom";
import RefreshButton from "../../../../components/Button/RefreshButton";
import SendButton from "../../../../components/Button/SendButton";
import text from "../../../../assets/Glosario";
import ButtonsAccionRapida from "./ButtonsAccionRapida";
import ModalTurnado from "../../../../components/ModalTurnarPersonalJuzgado/ModalTurnar";
import ModalPieza from "../../../../components/ModalPieza/ModalPieza";
import ConfirmationDialog from "../../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import { acoplarPieza } from "../../../../shared/services/CarpetaService";
import { useItem } from "../../../../components/ItemProvider/ItemContext";
import Breadcrumbs from "../../../../components/Breadcrumb/breadcrumbs";
import StyledTableRow from "../../../../shared/css/StylesTablesRows";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import { hasRole } from "../../../../shared/Util";
import { fetchPersonalTurnado } from "../../../../shared/services/PersonasService";
import { fetchFiltros } from "../BandejaAsignadosService";
import { loadFromLocalStorage, saveInLocalStorage } from "../../../../shared/LocalStorageUtils";
const TableBandejaAsignados = forwardRef(({
  bandeja,
  pageable,
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage,
  loadBandejaAsignados,
  cartItems,
  setCartItems,
  setSearchQuery,
}, ref) => {
  const BASE_KEY = "bandejaAsignados";
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState(() => loadFromLocalStorage(BASE_KEY, "selected", []));
  const [openModal, setOpenModal] = useState(false);
  const [modalData, setModalData] = useState([]);
  const [titleDialogConfirm, setTitleDialogConfirm] = useState("");
  const [messageDialogConfirm, setMessageDialogConfirm] = useState("");
  const [buttonOkLabel, setButtonOkLabel] = useState("");
  const [buttonCancelLabel, setButtonCancelLabel] = useState("");
  const { getToken } = useContext(keycloakConf);

  const [openModalPieza, setOpenModalPieza] = useState(false);
  const [modalDataPieza, setModalDataPieza] = useState([]);
  const [openConfirmPieza, setOpenConfirmPieza] = useState(false);
  const [confirmDataPieza, setConfirmDataPieza] = useState([]);
  const { setItem } = useItem();
  const [personalJuzgado, setPersonalJuzgado] = useState([]);
  const [personaJuzgadoSelected, setPersonaJuzgado] = useState("");
  const [tipoEntrada, setTipoEntrada] = useState('');
  const [tipoBandejaOptions, setTipoBandejaOptions] = useState([]);

  useEffect(() => {
    if (hasRole("JUEZ")) {
      handleFetchPersonalJuzgado();
    }
  }, [getToken,]);

  /* Asegura que los checks aparezcan marcados en la página actual */
  const isSelected = (carpetaId, tipoEntrada) =>
    selectedIds.includes(`${carpetaId}-${tipoEntrada}`);

  useEffect(() => {
    loadBandejaAsignados(personaJuzgadoSelected);
  }, [personaJuzgadoSelected]);

  useEffect(() => {
    loadTipoEntradas();
  }, []);

  /* Sincroniza con LS cada vez que cambie */
  useEffect(() => {
    saveInLocalStorage(BASE_KEY, "selected", selectedIds);
  }, [selectedIds]);


  // Exponer la función handle de seleccion al componente padre
  useImperativeHandle(ref, () => ({
    handleSelectRow
  }));

  const loadTipoEntradas = async () => {

    const token = getToken();
    try {
      let response = await fetchFiltros(token, "ASIGNADOS");

      response.push({ clave: '', etiqueta: "Todas" })
      setTipoBandejaOptions(response);
    } catch (error) {
      console.log(error);

    }
  }


  const handleFetchPersonalJuzgado = async () => {

    try {
      const token = getToken();
      let personal = await fetchPersonalTurnado(token);
      personal.push({ id: "", nombre: "Mis asignaciones" })
      personal.sort((a, b) =>
        a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })
      );
      setPersonalJuzgado(personal);


    } catch (error) {
      console.log(error);

    }
  }

  const handleOpenModal = (items, modal = "") => {
  
    
    if (modal && modal === "pieza") {
      setModalDataPieza(items);
      setOpenModalPieza(true);

      return;
    }

    if (modal && modal === "confirm") {
      setOpenConfirmPieza(true);
      setConfirmDataPieza(items);

      return;
    }

    setModalData(items);
    setOpenModal(true);
  };

  const handleCloseModal = (event, modal = "") => {

    if (modal && modal === "pieza") {
      setOpenModalPieza(false);
      setModalDataPieza({});
    }

    if (modal && modal === "confirm") {
      setOpenConfirmPieza(false);
    }

    setOpenModal(false);

    if(loadFromLocalStorage(BASE_KEY, "selected", []).length === 0){
      setSelectedIds([]);
    }

  };

  const handleSelectRow = (item) => {
    const { carpetaId, tipoEntrada } = item;
    const uid = `${carpetaId}-${tipoEntrada}`;

    setSelectedIds((prev) => {
      const yaEstaba = prev.includes(uid);
      const nuevosIds = yaEstaba
        ? prev.filter((id) => id !== uid)
        : [...prev, uid];

      /* --- sincroniza carrito global que vive en el P A D R E --- */
      setCartItems((prevCart) => {
        const yaEnCarrito = prevCart.some(
          (c) => c.carpetaId === carpetaId && c.tipoEntrada === tipoEntrada
        );

        if (yaEstaba && yaEnCarrito) {
          // lo quitaron → se elimina del carrito
          return prevCart.filter(
            (c) => !(c.carpetaId === carpetaId && c.tipoEntrada === tipoEntrada)
          );
        }

        if (!yaEstaba && !yaEnCarrito) {
          // lo añadieron → se agrega al carrito
          return [...prevCart, item];
        }

        return prevCart; // sin cambios
      });

      return nuevosIds;
    });
  };


  const handleSingleTurnar = (carpetaId) => {
    const itemToAdd = bandeja.find((item) => item.carpetaId === carpetaId);
    const isItemInCart = cartItems.some((cartItem) => cartItem.carpetaId === carpetaId);
    handleOpenModal([itemToAdd]);

    //if (!isItemInCart && itemToAdd) {
    //  setCartItems((prevItems) => [...prevItems, itemToAdd]);
    //  handleOpenModal([itemToAdd]);
    //b}

  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      /* IDs y objetos NUEVOS de la página actual */
      const nuevosIds = bandeja.map((i) => `${i.carpetaId}-${i.tipoEntrada}`);
      const nuevosObjs = bandeja.filter(
        (i) =>
          !cartItems.some(
            (c) => c.carpetaId === i.carpetaId && c.tipoEntrada === i.tipoEntrada
          )
      );

      setSelectedIds((prev) => [...new Set([...prev, ...nuevosIds])]);
      setCartItems((prev) => [...prev, ...nuevosObjs]);
    } else {
      /* Des‑checkear sólo lo visible */
      const idsPagina = bandeja.map((i) => `${i.carpetaId}-${i.tipoEntrada}`);
      setSelectedIds((prev) => prev.filter((id) => !idsPagina.includes(id)));
      setCartItems((prev) =>
        prev.filter(
          (c) =>
            !idsPagina.includes(`${c.carpetaId}-${c.tipoEntrada}`) // quita los de la página
        )
      );
    }
  };


  const handleRefresh = (tipoEntrada) => {
    setSearchQuery('');
    setPage(0);
    loadBandejaAsignados(null, tipoEntrada);
  };

  const addToTurnado = () => {
    if (cartItems.length === 0) {
      showSnackbar("Selecciona al menos un registro", "error");
      return;
    }
    handleOpenModal(cartItems);
  };


  const handleConfirmPieza = async () => {
    try {
      await acoplarPieza(getToken(), confirmDataPieza);

      if (confirmDataPieza.estatus === "CANCELADO")
        showSnackbar('Pieza cancelada', 'success');
      else
        showSnackbar('Pieza intregada exitosamente', 'success');

      handleRefresh();
    } catch (error) {
      console.log(error);
      if (error.response) {
        showSnackbar(error.response.data.detail, error);
      } else {
        showSnackbar("¡Algo salió mal!", error);
      }
    }
  }

  const verExpediente = (expediente) => {


    if (expediente.tipoEntrada !== 'Promocion' && expediente.estatus !== 'Turnado') {
      setItem(expediente);
      let data = { item: expediente, tabnav: 0 };
      if (personaJuzgadoSelected !== "") {
        data.isConsulta = true;
      }

      navigate('/api/bandeja/expediente', { state: data });
    }
  }

  const isCarpetaAsignadaPromocion = (carpetaId) => {
    const result = bandeja.find((element) => element.carpetaId === carpetaId && element.tipoEntrada === 'Demanda' && element.estatus === 'Asignado');
    return result !== undefined;
  }

  const pageSelectedCount = bandeja.filter((item) =>
    selectedIds.includes(`${item.carpetaId}-${item.tipoEntrada}`)
  ).length;

  return (
    <>
      <Box
        mb={2}
        display="flex"
        flexDirection={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
        gap={2}
      >
        {/* Izquierda: Breadcrumbs + Botones */}
        <Box
          display="flex"
          flexWrap="wrap"
          alignItems="center"
          gap={1.5}
          flexGrow={1}
        >
          <Breadcrumbs istitulo="true" className="title2" />

          <RefreshButton onClick={handleRefresh} />

          <SendButton onClick={addToTurnado} />

          <ModalTurnado
            open={openModal}
            onClose={handleCloseModal}
            data={modalData}
            handleRefresh={handleRefresh}
          />
          <ModalPieza
            open={openModalPieza}
            onClose={handleCloseModal}
            data={modalDataPieza}
            handleRefresh={handleRefresh}
          />

          {/* Select de tipo de entrada */}
          <Select
            value={tipoEntrada}
            onChange={(e) => {
              const nuevoValor = e.target.value;
              setTipoEntrada(nuevoValor);
              handleRefresh(nuevoValor);
            }}
            displayEmpty
            inputProps={{ 'aria-label': 'Tipo de Bandeja' }}
            sx={{
              minWidth: { xs: '100%', sm: 200 },
              ml: { md: 'auto' },
            }}
          >
            <MenuItem key={"primary"} disabled value="">
              <em>Seleccione alguna entrada a visualizar</em>
            </MenuItem>
            {tipoBandejaOptions.map((option) => (
              <MenuItem key={option.clave} value={option.clave}>
                {option.etiqueta}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {/* Derecha: Select del juez (solo si aplica) */}
        {hasRole("JUEZ") && (
          <Box
            sx={{
              width: { xs: '100%', md: '30%' },
              mt: { xs: 1, md: 0 },
            }}
          >
            <FormControl fullWidth>
              <InputLabel id="personal-juzgado-label">Personal del juzgado</InputLabel>
              <Select
                labelId="personal-juzgado-label"
                value={personaJuzgadoSelected}
                onChange={(e) => setPersonaJuzgado(e.target.value)}
                label="Personal del juzgado"
              >
                {personalJuzgado.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        )}
      </Box>

      <Box sx={{ width: "100%" }}>
        <Paper sx={{ width: "100%", mb: 2 }}>
          <PaginationGeneric
            pageable={pageable}
            page={page}
            setPage={setPage}
            rowsPerPage={rowsPerPage}
            setRowsPerPage={setRowsPerPage}
          />
          <TableContainer sx={{ maxHeight: 600, overflowY: "auto" }}>
            <Table stickyHeader sx={{ minWidth: 750 }}>
              <TableHead>
                <TableRow>
                  <TableCell className="table-header" padding="checkbox">
                    <Checkbox
                      indeterminate={
                        pageSelectedCount > 0 && pageSelectedCount < bandeja.length
                      }
                      checked={
                        bandeja.length > 0 && pageSelectedCount === bandeja.length
                      }
                      onChange={handleSelectAll}
                      disabled={personaJuzgadoSelected !== ""}
                    />

                  </TableCell>
                  <TableCell className="table-header" align="center">
                    {text.NoExpediente}
                  </TableCell>
                  <TableCell className="table-header" align="center">
                    {text.TipoEntrada}
                  </TableCell>
                  <TableCell className="table-header" align="center">
                    {text.Concepto}
                  </TableCell>
                  <TableCell className="table-header" align="center">
                    {text.FechaTurnado}
                  </TableCell>
                  <TableCell className="table-header" align="center">
                    {text.FechaTermino}
                  </TableCell>
                  <TableCell className="table-header" align="center">
                    {text.Estatus}
                  </TableCell>
                  <TableCell className="table-header" align="center">
                    {text.Acciones}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bandeja.map((item) => {
                  const isItemSelected = isSelected(item.carpetaId);
                  
                  return (
                    <StyledTableRow
                      key={item.movimientoId}
                      hover
                      style={{ cursor: "pointer" }}
                      selected={isSelected(item.carpetaId, item.tipoEntrada)}
                      onClick={(e) => {
                        verExpediente(item);
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={isSelected(item.carpetaId, item.tipoEntrada)}
                          onChange={() => handleSelectRow(item)}
                          disabled={item.estatus === "Turnado" || personaJuzgadoSelected !== ""}
                          onClick={(e) => e.stopPropagation()}

                        />
                      </TableCell>
                      <TableCell align="center" >
                        {item.expediente}
                      </TableCell>
                      <TableCell align="center" >
                        {item.tipoEntrada === "Promocion" ? 'Promoción' : item.tipoEntrada}
                        {item.tipoPromocion === "CORREO_ELECTRONICO" ? ' Electrónica' : ""}
                      </TableCell>
                      <TableCell align="center" >{item.concepto}</TableCell>
                      <TableCell align="center" >
                        {new Date(item.fechaTurnado).toLocaleString()}
                      </TableCell>
                      <TableCell align="center" >
                        {item.fechaTermino != null && (new Date(item.fechaTermino).toLocaleString())}
                        {item.fechaTermino == null && ("-")}
                      </TableCell>
                      <TableCell align="center" >
                        {item.estatus}
                      </TableCell>
                      <TableCell >

                        <ButtonsAccionRapida
                          item={item}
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


                      </TableCell>
                    </StyledTableRow>
                  );
                })}
                {bandeja.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      No hay registros disponibles.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <PaginationGeneric
            pageable={pageable}
            page={page}
            setPage={setPage}
            rowsPerPage={rowsPerPage}
            setRowsPerPage={setRowsPerPage}
          />
        </Paper>
      </Box>

      <ConfirmationDialog
        open={openConfirmPieza}
        onClose={(e) => handleCloseModal(e, "confirm")}
        onConfirm={handleConfirmPieza}
        message={messageDialogConfirm}
        title={titleDialogConfirm}
        btnLeft={buttonCancelLabel}
        btnRight={buttonOkLabel}
      />
    </>
  );
});

export default TableBandejaAsignados;
