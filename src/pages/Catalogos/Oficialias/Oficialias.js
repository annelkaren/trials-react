import  { useEffect, useState, useContext } from 'react';
import OficialiasTable from './CRUD/OficialiasTable';
import { fetchOficialias, deleteOficialia, updateOficialia } from './OficialiasService';
import KeycloakConf from '../../../api/keycloakConf';
import { Box, Grid } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import ConfirmationDialog from '../../../components/Alert/ConfirmationDialog';
import ButtonAdd from '../../../components/Button/ButtonAdd';
import RefreshButton from '../../../components/Button/RefreshButton';
import SearchInput from "../../../components/Search/SearchInput";
import Breadcrumbs from '../../../components/Breadcrumb/breadcrumbs';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';

const Oficialias = () => {

  const [oficialias, setOficialias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { getToken } = useContext(KeycloakConf);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const loadOficialias = async (searchQuery="") => {
    setLoading(true);
    const token = getToken();
    try {
      const [oficialiasData] = await Promise.all([
        fetchOficialias(token, page, rowsPerPage,"",searchQuery),
      ]);

      // Agrupar materias por oficialía
      const groupedOficialias = oficialiasData.content.reduce((acc, oficialia) => {
        const { id, nombre, estado, tipoOficialiaNombre, tipoId, materiaNombresList, juzgadoNombre, materiaNombres, materiaId, sedeId, juzgadoId, tipoDocumentos  } = oficialia;

        if (!acc[id]) {
          acc[id] = {
            id,
            nombre,
            estado,
            materiaNombres: [],
            materiaNombresList,
            materiaId: [],
            sedeId,
            tipoOficialiaNombre,
            tipoId,
            juzgadoNombre,
            juzgadoId,
            tipoDocumentos: tipoDocumentos || []
          };
        }

        if (!acc[id].materiaNombres.includes(materiaNombres)) {
          acc[id].materiaNombres.push(materiaNombres);
        }

        acc[id].materiaId = materiaId;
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getToken, page, rowsPerPage]);

  const handleDelete = async (oficialia) => {
    const token = getToken();
    const ids = oficialia.materiaId
      .filter(materiaId => materiaId !== null)
      .map(materiaId => ({ id: materiaId }));

  const nuevoEstado = oficialia.estado === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  const mensajeAccion = nuevoEstado === 'ACTIVE' ? 'activado' : 'desactivado';


    if (ids.length > 0 || oficialia.juzgadoId !== null) {
      
      setDialogMessage(`El registro será ${mensajeAccion} en el sistema.`)
      oficialia.estado = nuevoEstado;
    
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
    
        showSnackbar(`Registro ${mensajeAccion} con éxito`, 'success');
        loadOficialias();
      } catch (error) {
     
        showSnackbar(`Error al ${mensajeAccion} el registro`, 'error');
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
      showSnackbar('Registro eliminado con éxito', 'sucess');
      
    } catch (error) {
      showSnackbar('El registro no fue eliminado', 'error');
    }
    setDialogOpen(false);
  };

  const handleCloseDialog = () => setDialogOpen(false);
  const handleRefresh = () => loadOficialias();

  const handleEditOficialia = (oficialia) => {
    console.log("oficialia desde archivo oficialia: ", oficialia);
    
    navigate('/api/core/oficialias/editar_oficialia', { state: { oficialia } });
  };

  return (
    <div>
      <Box mb={2} display="flex" justifyContent="space-between" alignItems="center" >
      <Box ml={2}>
        <Link to="/api/core/oficialias/crear_oficialia">
          <ButtonAdd ariaLabel="añadir nueva oficialia" />
        </Link>
        &nbsp;
        <RefreshButton onClick={handleRefresh} />
        </Box>
        <Box flexBasis="300px" ml={2}>
                <SearchInput
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                    }}
                    placeholder="Buscar..."
                    ariaLabel="Campo de busqueda para instituciones"
                    tooltipTitle="Escriba para buscar"
                    onKeyDown={(e) => e.key === 'Enter' && loadOficialias(searchQuery)}
                />
        </Box>
      </Box>
      <Grid className="box-sombra">
        <Breadcrumbs istitulo="true" className="title2"/>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <OficialiasTable
            oficialias={oficialias.map(oficialia => ({
              ...oficialia,
            }))}
            onDelete={handleDelete}
            onEdit={handleEditOficialia}
            pageable={pageable}
            page={page}
            setPage={setPage}
            rowsPerPage={rowsPerPage}
            setRowsPerPage={setRowsPerPage}
          />
        )}
      </Box>
      </Grid>

      <ConfirmationDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmDelete}
        message={dialogMessage}
      />

    </div>
  );
};

export default Oficialias;