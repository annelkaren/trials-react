import React, { useEffect, useState, useContext } from 'react';
import OficialiasTable from './CRUD/OficialiasTable';
import { fetchOficialias, deleteOficialia, fetchOficialiasMaterias, updateOficialia } from './OficialiasService';
import { useToastAlertUpdate } from '../../components/Alert/ToastAlertUpdate/ToastAlertUpdate';
import KeycloakConf from '../../api/keycloakConf';
import { Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import ToastAlertDelete from '../../components/Alert/ToastAlertDelete/ToastAlertDelete';
import ConfirmationDialog from '../../components/Alert/ConfirmationDialog';
import ButtonAdd from '../../components/Button/ButtonAdd';
import RefreshButton from '../../components/Button/RefreshButton';

const Oficialias = () => {

  const [oficialias, setOficialias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [materias, setMaterias] = useState([]); 
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const { getToken } = useContext(KeycloakConf);
  const navigate = useNavigate();
  const { showSnackbar: showUpdateSnackbar } = useToastAlertUpdate();

  const loadOficialias = async () => {
    setLoading(true);
    const token = getToken();
    try {
        const [oficialiasData] = await Promise.all([
          fetchOficialias(token, page, rowsPerPage),
        ]);

        // Agrupar materias por oficialía
        const groupedOficialias = oficialiasData.content.reduce((acc, oficialia) => {
            const { id, nombre, estado, tipoOficialiaNombre, tipoId, materiaNombresList, juzgadoNombre, materiaNombres, materiaId, sedeId, juzgadoId} = oficialia;

            if (!acc[id]) {
                acc[id] = {
                    id,
                    nombre,
                    estado,
                    materiaNombres: [],
                    materiaNombresList,
                    materiaId:[],
                    sedeId,
                    tipoOficialiaNombre,
                    tipoId,
                    juzgadoNombre,
                    juzgadoId
                };
            }

            acc[id].materiaNombres.push(materiaNombres);
            acc[id].materiaId.push(materiaId);
            return acc;
        }, {});

        // Convertir el objeto agrupado en un array
        const result = Object.values(groupedOficialias).map(oficialia => ({
            ...oficialia,
            materiaNombresList: oficialia.materiaNombres.join(', ')
        }));

        setOficialias(result);
        setPageable(oficialiasData.page);
    } catch (error) {
      console.error('Error cargando oficialias:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOficialias();
  }, [getToken, page, rowsPerPage]);

  const handleDelete = async (oficialia) => {
    const token = getToken();
    const ids = oficialia.materiaId
    .filter(materiaId => materiaId !== null)
    .map(materiaId => ({ id: materiaId }));
    console.log(ids);
    console.log(oficialia.juzgadoId);
    if (ids.length > 0 || oficialia.juzgadoId !== null) {
        setDialogMessage(`El registro será desactivado en el sistema.`);
        oficialia.estado = 'INACTIVE'; 
        try {         
          let formDataToSubmit = {
            id: oficialia.id,
            estado: oficialia.estado,
            nombre: oficialia.nombre,
            responsable: oficialia.responsable,
            tipoOficialia: { id: oficialia.tipoId },
            sede: { id: oficialia.sedeId },
            juzgado: { id: oficialia.juzgadoId },
            audit: {},
            "materia": ids
          };
            await updateOficialia(token, formDataToSubmit); 
            showUpdateSnackbar('Registro desactivado con éxito', 'success');
            loadOficialias();
        } catch (error) {
            setToastMessage('Error al desactivar el registro');
            setToastType('error');
            setToastOpen(true);
        }
    } else {
        setDialogMessage(`El registro seleccionado será permanentemente eliminado del sistema.`);
        setItemToDelete(oficialia.id);
        setDialogOpen(true);
    }
};


  const handleConfirmDelete = async () => {
    const token = getToken();
    try {
      await deleteOficialia(token, itemToDelete);
      setOficialias(oficialias.filter(oficialia => oficialia.id !== itemToDelete));
      setToastMessage('Registro eliminado con éxito');
      setToastType('success');
    } catch (error) {
      setToastMessage('El registro no fue eliminado');
      setToastType('error');
    }
    setToastOpen(true);
    setDialogOpen(false);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleCloseToast = () => {
    setToastOpen(false);
  };

  const handleRefresh = (item) => {
    loadOficialias();
  };

  const handleEditOficialia = (oficialia) => {
    navigate('/api/core/oficialias/editar_oficialia', { state: { oficialia } });
  };

  return (
      <div>
        <h1>Oficialias</h1>
        <Box mb={2} display="flex" >
          <RefreshButton onClick={handleRefresh} />
          &nbsp;
          <Link to="/api/core/oficialias/crear_oficialia">
            <ButtonAdd ariaLabel="añadir nueva oficialia" />
          </Link>
        </Box>
        <Box>
          {loading ? <p>Cargando...</p> : (
              <OficialiasTable
                  oficialias={oficialias.map(oficialia => ({
                    ...oficialia,
                  }))}
                  onDelete={handleDelete}
                  onEdit={handleEditOficialia}
                  pageable = {pageable}
                  page = {page}
                  setPage = {setPage}
                  rowsPerPage = {rowsPerPage}
                  setRowsPerPage = {setRowsPerPage}
              />
          )}
        </Box>

        <ConfirmationDialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          onConfirm={handleConfirmDelete}
          message={dialogMessage}
        />

        <ToastAlertDelete
          open={toastOpen}
          onClose={handleCloseToast}
          message={toastMessage}
          type={toastType}
        />
      </div>
  );
};

export default Oficialias;