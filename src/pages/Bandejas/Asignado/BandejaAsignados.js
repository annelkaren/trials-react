import {
  Box, Divider, Modal, IconButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Grid
} from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import keycloakConf from "../../../api/keycloakConf";
import TableBandejaAsignados from "./Grid/TableBandejaAsignados";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import { fetchAsignados } from "./BandejaAsignadosService";
import HeaderBandejaAsignados from "./Grid/HeaderBandejaAsignados";
import CloseIcon from "@mui/icons-material/Close";
import { loadFromLocalStorage, saveInLocalStorage } from "../../../shared/LocalStorageUtils";
import { useItem } from "../../../components/ItemProvider/ItemContext";
import { useNavigate } from "react-router-dom";

const Bandeja = () => {
  const [bandeja, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { getToken } = useContext(keycloakConf);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const indicadoresRef = useRef();
  const selecciones = useRef();
  const BASE_KEY = "bandejaAsignados";
  const { item, setItem } = useItem();
  const navigate = useNavigate();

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

  useEffect( () =>{
    if(item && item?.searchPieza){
      navigate('/api/bandeja/expediente', { state: { item:  item.carpetaId , tabnav: 0, isConsulta: item.isConsulta } });
    
    }
    
  }, [item]);

  useEffect(() => { loadBandejaAsignados(); }, [page, rowsPerPage]);

  /* ------------------ C A R G A  I N I C I A L ------------------ */
  useEffect(() => {
    setCartItems(loadFromLocalStorage(BASE_KEY, "cart", []));
  }, []);

  /* ------------------ P E R S I S T I R ------------------ */
  useEffect(() => {
    saveInLocalStorage(BASE_KEY, "cart", cartItems);
  }, [cartItems]);

  const loadBandejaAsignados = async (personaId, tipoEntrada) => {
    const regex = /^[a-zA-Z]\.\d+$/;
    const token = getToken();

    try {
      const bandejaData = await fetchAsignados(
        personaId,
        token,
        page,
        rowsPerPage,
        "",
        searchQuery,
        tipoEntrada
      );

      indicadoresRef.current.loadIndicadores();
      setData(bandejaData.content);
      setPageable(bandejaData.page);
     if(regex.test(searchQuery) && bandejaData.content.length === 1){
       selecciones.current.handleSelectRow(bandejaData.content[0])
      setSearchQuery("");
       
      }
    } catch (error) {
      console.error("Error cargando registros:", error);
    }
  };

  const handleCloseDialog = () => setDialogOpen(false);


  const handleRemoveFromCart = (movimientoId) => {
    const updatedCartItems = cartItems.filter((item) => item.movimientoId !== movimientoId);
    setCartItems(updatedCartItems);
    const removedItem = cartItems.find((item) => item.movimientoId === movimientoId);
    if (
      removedItem &&
      !bandeja.some((item) => item.movimientoId === removedItem.movimientoId)
    ) {
      setData((prevBandejas) => [...prevBandejas, removedItem]);
    }
  };

  return (
    <>
      { /* MODAL CARRITO SALIDA */}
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
                  {cartItems.map((item) => {
                    
                    
                    (
                    <TableRow key={item.movimientoId}>
                      <TableCell align="center">{item.folio}</TableCell>
                      <TableCell align="center">{item.expediente}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          onClick={() => handleRemoveFromCart(item.movimientoId)}
                        >
                          <CloseIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  )} )}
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
          )
          }
        </Box>
      </Modal>

      {  /* Cerrar, indicadores y campo de busqueda. */}
      <HeaderBandejaAsignados
        loadBandejas={loadBandejaAsignados}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        setDrawerOpen={setModalOpen}
        setDialogOpen={setDialogOpen}
        ref={indicadoresRef}
      />

      <Box sx={{ marginTop: 2, marginBottom: 3 }}>
        <Divider />
      </Box>

      <Grid className="box-sombra">
        <TableBandejaAsignados
          bandeja={bandeja}
          pageable={pageable}
          page={page}
          setPage={setPage}
          rowsPerPage={rowsPerPage}
          setRowsPerPage={setRowsPerPage}
          loadBandejaAsignados={loadBandejaAsignados}
          toastOpen={toastOpen}
          setToastOpen={setToastOpen}
          cartItems={cartItems}
          setCartItems={setCartItems}
          setSearchQuery={setSearchQuery}
          ref={selecciones}
        />
      </Grid>


      <ConfirmationDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        title={"Confirmar salida"}
        btnLeft={"No, cancelar"}
        btnRight={"Sí, dar salida"}
      />

    </>
  );
};

export default Bandeja;
