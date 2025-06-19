import React, { useContext, useEffect, useState } from 'react';
import { Box, Grid, IconButton, MenuItem, Paper, Select, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import AddTaskIcon from '@mui/icons-material/AddTask';
import UndoIcon from '@mui/icons-material/Undo';
import text from '../../../assets/Glosario';
import ReturnTurnadoModal from "../../../components/Modal/ReturnTurnadoModal";
import RecepcionModal from '../../../components/ModalPersonalJuzgado/RecepcionModal';
import Breadcrumbs from '../../../components/Breadcrumb/breadcrumbs';
import RefreshButton from '../../../components/Button/RefreshButton';
import Recepcion from './Recepcion';
import { fetchItemById } from './BandejaService';
import keycloakConf from '../../../api/keycloakConf';
import StyledTableRow from '../../../shared/css/StylesTablesRows';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { UpdateEstatusAnexos } from '../Entrada/BandejaService';
import { movimientoPersonalJuzgado } from '../../../shared/services/DocumentoService';
import { fetchFiltros } from '../Asignado/BandejaAsignadosService';
const RecepcionTable = ({
  bandejas,
  pageable,
  loadBandejas,
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage,
  handleRefresh,
  searchQuery,
  triggerSearch,
  setSearchQuery
}) => {
  const { showSnackbar } = useSnackbar();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpediente, setSelectedExpediente] = useState(null);
  const [isRecepcionModalOpen, setIsRecepcionModalOpen] = useState(false);
  const [recepcionItem, setRecepcionItem] = useState(null);
  const [isRecepcionMultiOpen, setIsRecepcionMultiOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const { getToken } = useContext(keycloakConf);
  const [modalAnotaciones, setModalAnotaciones] = useState(false);
  const [dataRecepcion, setDataRecepcion] = useState();
  const [tipoEntrada, setTipoEntrada] = useState('');
  const [tipoBandejaOptions, setTipoBandejaOptions] = useState([]);


  const getItemsInLocalStorage = () => {
    return JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
  }

  const getItemInLocalStorage = (item) => {
    const tempData = JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
    const existingItem = tempData.find((i) => i.documentoId === item.documentoId);
    return existingItem;
  }

  useEffect(() => {
    const expresionQR = /^[A-Z].\d+$/;


    if (bandejas.length === 1 && expresionQR.test(searchQuery)) {
      const item = bandejas[0];

      item.isInterno ? handleShowModalWithConcepto(item) : handleShowModalAnotaciones(item)
    }
  }, [triggerSearch, bandejas]);

    useEffect(() => {
      loadTipoEntradas();
    }, []);
  
    const loadTipoEntradas = async () => {
  
      const token = getToken();
      try {
        let response = await fetchFiltros(token, "RECEPCION");
        
        response.push({ clave: '', etiqueta: "Todas" })
        setTipoBandejaOptions(response);
      } catch (error) {
        console.log(error);
  
      }
    }

  const isItemSelected = (item) =>
    selectedItems.some((s) => s.documentoId === item.documentoId && s.tipoEntrada === item.tipoEntrada);


  const handleShowModalAnotaciones = async (item) => {
    try {
      let data = await fetchItemById(getToken(), item.documentoId);
      let tempData = getItemInLocalStorage(item);


      data.documentoId = item.documentoId;
      data.observaciones = tempData ? tempData.observaciones : "";
      data.recomendaciones = tempData ? tempData.recomendaciones : "";
      data.anexos = tempData ? tempData.anexos : data.anexos;

      setDataRecepcion(data);
      setModalAnotaciones(true);


    } catch (error) {
      console.error("Error al cargar los datos:", error);
    }


  }


  //funcion handle concepto:
  const handleShowModalWithConcepto = (item) => {

    setRecepcionItem(item);
    setIsRecepcionModalOpen(true);
  }

  const recibirCorrespondenciaIndividual = async (item) => {

    const token = getToken();
    const formData = [{
      documentoId: item.documentoId,
      anexos: item.anexos || [],
      observaciones: item.observaciones || "",
      recomendaciones: item.recomendaciones || ""
    }];
    try {
      await UpdateEstatusAnexos(token, formData);

      showSnackbar("Correspondencia recibida correctamente.", "success");
      handleRefresh();
    } catch (error) {
      console.log("Error al recepcionar la correspondencia: ", error);

      showSnackbar("Ha ocurrido error", "error");
    }

  }

  const recibirCorrespondenciaIndividualInterno = async (item) => {

    try {
      const token = getToken();

      const formData = [{
        idDocumentoRecepcion: item.idDocumentoRecepcion,
        idConcepto: item.idConcepto,
        idCarpetaRecepcion: item.idCarpetaRecepcion,
        tipoEntrada: item.tipoEntrada,
      }];

      const result = await movimientoPersonalJuzgado(token, formData);
      handleRefresh();
      showSnackbar('Recepción de correspondencia realizada con éxito', 'success');
    } catch (error) {
      console.log("Error al recepcionar la conrrespondencia ", error);
      showSnackbar("Ha ocurrido un error", "error");

    }
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Grid className="box-sombra">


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
            {/* Select de tipo de entrada */}
            <Select
              value={tipoEntrada}
              onChange={(e) => {
                const nuevoValor = e.target.value;
                setTipoEntrada(nuevoValor);
                loadBandejas(nuevoValor);
              }}
              displayEmpty
              inputProps={{ 'aria-label': 'Tipo de Bandeja' }}
              sx={{
                minWidth: { xs: '100%', sm: 200 },
                ml: { md: 'auto' },
              }}
            >
              <MenuItem disabled value="">
                <em>Seleccione alguna entrada a visualizar</em>
              </MenuItem>
              {tipoBandejaOptions.map((option) => (
                <MenuItem key={option.clave} value={option.clave}>
                  {option.etiqueta}
                </MenuItem>
              ))}
            </Select>
          </Box>



        </Box>

        <Paper sx={{ width: '100%', mb: 2 }}>
          <PaginationGeneric
            pageable={pageable}
            page={page}
            setPage={setPage}
            rowsPerPage={rowsPerPage}
            setRowsPerPage={setRowsPerPage}
          />
          <TableContainer sx={{ maxHeight: 600 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell className="table-header">{text.Folio}</TableCell>
                  <TableCell className="table-header">{text.NoExpediente}</TableCell>
                  <TableCell className="table-header">{text.TipoEntrada}</TableCell>
                  <TableCell className="table-header">{text.Origen}</TableCell>
                  <TableCell className="table-header">{text.Concepto}</TableCell>
                  <TableCell className="table-header">{text.FechaHoraEnvio}</TableCell>
                  <TableCell className="table-header">{text.Acciones}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bandejas.map((item) => (
                  <StyledTableRow
                    key={item.documentoId}
                    hover
                    selected={isItemSelected(item)}
                  >
                    <TableCell>{item.folio}</TableCell>
                    <TableCell>{item.expediente}</TableCell>
                    <TableCell>{item.tipoPromocion === 'CORREO_ELECTRONICO' ? 'Promoción Electrónica' : item.tipoEntrada}</TableCell>
                    <TableCell>{item.origen}</TableCell>
                    <TableCell>{item.concepto}</TableCell>
                    <TableCell>{new Date(item.fechaHoraEnvio).toLocaleString()}</TableCell>
                    <TableCell>
                      {item.tipoPromocion != 'CORREO_ELECTRONICO' && (
                        <Tooltip title="Devolver">
                          <UndoIcon
                            style={{ marginRight: '10px' }}
                            className="icon-color"
                            onClick={
                              () => {
                                setSelectedExpediente({ expediente: item.expediente, documentoId: item.carpetaId, isInterno: item.isInterno }); { /*  corregir nombre de documentoID a carpetaId para tener semantica */ }
                                setIsModalOpen(true)
                              }

                            }
                          />
                        </Tooltip>
                      )}
                      <Tooltip title="Anotaciones">
                        <AddTaskIcon
                          style={{ marginRight: '10px' }}
                          className="icon-color"
                          onClick={() =>
                            item.isInterno
                              ? handleShowModalWithConcepto(item)
                              : handleShowModalAnotaciones(item)
                          }

                        />
                      </Tooltip>
                    </TableCell>
                  </StyledTableRow>
                ))}
                {bandejas.length === 0 && (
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

        {/* Modales */}

        {  /*  MODAL PARA REGRESAR YA SEA A OFICIALIA O A RL ORIGEN.  */}
        <ReturnTurnadoModal
          isOpen={isModalOpen}
          handleClose={() => { setIsModalOpen(false); }}
          expediente={selectedExpediente}
          handleSave={() => setIsModalOpen(false)}
          handleRefresh={handleRefresh}

        />

        {  /* MODAL DE RECEPCIÓN CUANDO ES INTERNO: */}
        <RecepcionModal
          open={isRecepcionModalOpen}
          onClose={() => { setIsRecepcionModalOpen(false); setSearchQuery(""); }}
          onSave={(data) => { recibirCorrespondenciaIndividualInterno(data);  }}
          item={recepcionItem}
          handleRefresh={handleRefresh}
        />

        {  /* MODAL DE RECEPCIÓN CUANDO NO ES INTERNO */}
        <Recepcion
          item={recepcionItem}
          onOpen={modalAnotaciones}
          onClose={() => { setModalAnotaciones(false); setSearchQuery(""); }}
          onSave={(data) => { recibirCorrespondenciaIndividual(data) }}
          data={dataRecepcion}
          devolverCorrespondencia={() => {
            setModalAnotaciones(false);
            setSelectedExpediente({ expediente: dataRecepcion.expediente, documentoId: dataRecepcion.carpetaId, isInterno: dataRecepcion.isInterno }); { /*  corregir nombre de documentoID a carpetaId para tener semantica */ }
            setIsModalOpen(true)
          }}
        />


      </Grid>
    </Box>
  );
};

export default RecepcionTable;