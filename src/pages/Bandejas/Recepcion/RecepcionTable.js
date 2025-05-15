import React, { useContext, useEffect, useState } from 'react';
import { Box, Checkbox, Grid, IconButton, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import AddTaskIcon from '@mui/icons-material/AddTask';
import UndoIcon from '@mui/icons-material/Undo';
import text from '../../../assets/Glosario';
import ReturnTurnadoModal from "../../../components/Modal/ReturnTurnadoModal";
import RecepcionModal from '../../../components/ModalPersonalJuzgado/RecepcionModal';
import Breadcrumbs from '../../../components/Breadcrumb/breadcrumbs';
import RefreshButton from '../../../components/Button/RefreshButton';
import RecepcionMultipleModal from '../../../components/Modal/RecepcionMultipleModal';
import Recepcion from './Recepcion';
import { fetchItemById } from './BandejaService';
import keycloakConf from '../../../api/keycloakConf';
import StyledTableRow from '../../../shared/css/StylesTablesRows';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { UpdateEstatusAnexos } from '../Entrada/BandejaService';

const StyledButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: '#8c92bc', // Color de fondo del botón
  color: 'white', // Color del ícono
  borderRadius: '50%', // Hace que sea circular
  '&:hover': {
    backgroundColor: '#afb3d0', // Color al pasar el mouse
  },
}));

const RecepcionTable = ({
  bandejas,
  pageable,
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage,
  handleRefresh,
  searchQuery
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


  const saveItemInLocalStorage = (item) => {
    const tempData = JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
    const existingItem = tempData.find((i) => i.documentoId === item.documentoId);
    if (!existingItem) {
      tempData.push(item);
      localStorage.setItem('bandejaRecepcion', JSON.stringify(tempData));
    } else {
      updateItemInLocalStorage(item);
    }
  }

  const updateItemInLocalStorage = (item) => {
    const tempData = JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
    const existingItem = tempData.find((i) => i.documentoId === item.documentoId);
    if (existingItem) {
      existingItem.observaciones = item.observaciones;
      existingItem.recomendaciones = item.recomendaciones;
      existingItem.anexos = item.anexos;
      existingItem.idConcepto = item.idConcepto;
      existingItem.idDocumentoRecepcion = item.idDocumentoRecepcion;
      existingItem.conceptoSelected = item.conceptoSelected;
      localStorage.setItem('bandejaRecepcion', JSON.stringify(tempData));
    }
  }

  const removeItemInLocalStorage = (item) => {
    const tempData = JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
    const updatedData = tempData.filter((i) => i.documentoId !== item.documentoId);
    localStorage.setItem('bandejaRecepcion', JSON.stringify(updatedData));
  }

  const getItemsInLocalStorage = () => {
    return JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
  }

  const getItemInLocalStorage = (item) => {
    console.log(item);

    const tempData = JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
    console.log(tempData);

    const existingItem = tempData.find((i) => i.documentoId === item.documentoId);
    return existingItem;
  }

  useEffect(() => {
    const expresionQR = /^[A-Z]-\d+$/;


    if (bandejas.length === 1 && expresionQR.test(searchQuery)) {
      const item = bandejas[0];

      item.isInterno ? handleShowModalWithConcepto(item) : handleShowModalAnotaciones(item)
    }
  }, [searchQuery, bandejas]);

  const isItemSelected = (item) =>
    selectedItems.some((s) => s.documentoId === item.documentoId && s.tipoEntrada === item.tipoEntrada);

  const handleSelectRow = (item) => {
    const isSelected = isItemSelected(item);
    setSelectedItems((prev) =>
      isSelected
        ? prev.filter((s) => !(s.documentoId === item.documentoId && s.tipoEntrada === item.tipoEntrada))
        : [...prev, item]
    );
  };

  const addToRecepcion = () => {

    const items = localStorage.getItem('bandejaRecepcion');
    if (items) {
      setIsRecepcionMultiOpen(true);
    } else {
      showSnackbar("No hay registros validados.", "error");
    }


  };

  const handleRemoveFromCart = (id) => {
    const updated = selectedItems.filter((item) => item.id !== id);
    setSelectedItems(updated);
  };

  const handleShowModalAnotaciones = async (item) => {
    try {
      let data = await fetchItemById(getToken(), item.documentoId);
      let tempData = getItemInLocalStorage(item);
      console.log(tempData);

      data.documentoId = item.documentoId;
      data.observaciones = tempData ? tempData.observaciones : "";
      data.recomendaciones = tempData ? tempData.recomendaciones : "";
      data.anexos = tempData ? tempData.anexos : "";

      setDataRecepcion(data);
      setModalAnotaciones(true);


    } catch (error) {
      console.error("Error al cargar los datos:", error);
    }


  }

  const handleSaveTemporal = (data) => {

    saveItemInLocalStorage(data);
    /*
    const bandejasNew = bandejas.map(item => {

      if (item.documentoId === data.id && !item.isInterno) {
        item['anexos'] = data.anexos;
        item['observaciones'] = data.observaciones;
        item['recomendaciones'] = data.recomendaciones;
      }

      if (item.documentoId === data.idDocumentoRecepcion && item.isInterno) {
        item['idDocumentoRecepcion'] = data.idDocumentoRecepcion;
        item['idConcepto'] = data.idConcepto;
        item['conceptoSelected'] = data.conceptoSelected;
      }
      return item;
    });


    setBandejas(bandejasNew);
    */
    setIsRecepcionModalOpen(false);
    setModalAnotaciones(false);

    showSnackbar("Anotaciones actualizadas.", "success");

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
      removeItemInLocalStorage(item);
    } catch (error) {
      console.log("Error al recepcionar la correspondencia: ", error);

      showSnackbar("Ha ocurrido error", "error");
    }

  }



  return (
    <Box sx={{ width: '100%' }}>
      <Grid className="box-sombra">
        <Box mb={2} display="flex" alignItems="center">
          <Breadcrumbs istitulo="true" className="title2" />
          <Box display="flex" alignItems="center" sx={{ marginLeft: 2 }}>
            <RefreshButton onClick={handleRefresh} />
          </Box>
          <Box display="flex" alignItems="center" sx={{ ml: 1 }}>
            <Tooltip title="Turnar">
              <StyledButton onClick={addToRecepcion}>
                <AddTaskIcon />
              </StyledButton>
            </Tooltip>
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
                    <TableCell>{item.tipoEntrada === 'Promocion' ? 'Promoción' : item.tipoEntrada}</TableCell>
                    <TableCell>{item.origen}</TableCell>
                    <TableCell>{item.concepto}</TableCell>
                    <TableCell>{new Date(item.fechaHoraEnvio).toLocaleString()}</TableCell>
                    <TableCell>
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
          handleClose={() => setIsModalOpen(false)}
          expediente={selectedExpediente}
          handleSave={() => setIsModalOpen(false)}
          handleRefresh={handleRefresh}
        />

        {  /* MODAL DE RECEPCIÓN CUANDO ES INTERNO: */}
        <RecepcionModal
          open={isRecepcionModalOpen}
          onClose={() => setIsRecepcionModalOpen(false)}
          onSave={(data) => { handleSaveTemporal(data); }}
          item={recepcionItem}
          handleRefresh={handleRefresh}
        />

        {  /* MODAL DE RECEPCIÓN CUANDO NO ES INTERNO */}
        <Recepcion
          item={recepcionItem}
          onOpen={modalAnotaciones}
          onClose={() => { setModalAnotaciones(false) }}
          onSave={(data) => { handleSaveTemporal(data); }}
          data={dataRecepcion}
          devolverCorrespondencia={() => {
            setModalAnotaciones(false);
            setSelectedExpediente({ expediente: dataRecepcion.expediente, documentoId: dataRecepcion.carpetaId, isInterno: dataRecepcion.isInterno }); { /*  corregir nombre de documentoID a carpetaId para tener semantica */ }
            setIsModalOpen(true)
          }}
          recibirCorrespondenciaIndividual={(data) => {
            console.log(data);
            recibirCorrespondenciaIndividual(data)
          }}
        />

        { /*  MODAL PARA CONFIRMAR LOS REGISTROS SELECCIONADOS Y A ENVIAR. */}
        <RecepcionMultipleModal
          isOpen={isRecepcionMultiOpen}
          handleClose={() => { setIsRecepcionMultiOpen(false); }}
          removeItemInLocalStorage={removeItemInLocalStorage}
          getItemsInLocalStorage={getItemsInLocalStorage}
          handleRefresh={handleRefresh}
        />
      </Grid>
    </Box>
  );
};

export default RecepcionTable;