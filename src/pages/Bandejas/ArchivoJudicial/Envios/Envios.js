import { useCallback, useEffect, useState, useContext } from 'react';
import KeycloakConf from '../../../../api/keycloakConf';
import { Box, Button, Grid, IconButton, Modal, Typography } from '@mui/material';
import RefreshButton from '../../../../components/Button/RefreshButton';
import Progress from '../../../../components/Progress/Progress';
import Breadcrumbs from '../../../../components/Breadcrumb/breadcrumbs';
import EnviosTable from './EnviosTable';
import { getAll, recibir } from '../../../../shared/services/ArchivoJudicialService';
import ButtonRecibir from '../../../../components/Button/RecibirButton';
import CloseIcon from '@mui/icons-material/Close';
import { useSnackbar } from '../../../../hooks/SnackbarProvider/SnackbarProvider';

const ArchivoJudicialEnvios = () => {

  const [envios, setEnvios] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const { getToken } = useContext(KeycloakConf);
  const [selectedIds, setSelectedIds] = useState([]);
  const [openRecibirModal, setOpenRecibirModal] = useState(false);
  const [recibirOrigen, setRecibirOrigen] = useState(null);
  const [recibirIds, setRecibirIds] = useState([]);
  const { showSnackbar } = useSnackbar();

  const openRecibir = ({ origen, ids }) => {
    setRecibirOrigen(origen);
    setRecibirIds(ids);
    setOpenRecibirModal(true);
  };

  const loadEnvios = useCallback(async () => {
    setLoading(true);
    const token = getToken();
    try {
      const data = await getAll(token, page, rowsPerPage, '', searchQuery);
      setEnvios(data.content);
      setPageable(data.page);
    } catch (error) {
      console.error('Error cargando registros:', error);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchQuery]); // getToken se llama en runtime, no se trackea como dep

  useEffect(() => {
    loadEnvios();
  }, [loadEnvios]);

  const handleRefresh = (item) => {
    setSearchQuery("");
    loadEnvios();
  };

  const buildPayload = (ids) => {
    return ids.map(id => {
      const [idExpediente, tipo] = id.split('-');
      return {
        id: Number(idExpediente),
        tipo
      };
    });
  };

  const handleRecibirConfirm = async () => {
    setLoading(true);
    try {
      const token = getToken();
      const payload = buildPayload(recibirIds);
      const response = await recibir(token, payload);
      setOpenRecibirModal(false);
      setSelectedIds([]);
      loadEnvios();
      showSnackbar(response, 'success');
    } catch (error) {
      console.error('Error al recibir expedientes', error);
    }
    setLoading(false);
  };

  return (
    <div>
      <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center">
          {(selectedIds.length > 0) && (
            <ButtonRecibir onClick={() =>
              openRecibir({
                origen: 'multiple',
                ids: selectedIds
              })
            } />
          )}
          &nbsp;
          <RefreshButton onClick={handleRefresh} />
        </Box>
      </Box>
      <Grid className="box-sombra">
        <Breadcrumbs mode="title" className="title2" titleOverride={'Pendientes de recibir (' + envios.length + ')'} />
        <Box>
          {loading ?
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
            >
              <Progress />
            </Box>
            : (
              <EnviosTable
                envios={envios}
                pageable={pageable}
                page={page}
                setPage={setPage}
                rowsPerPage={rowsPerPage}
                setRowsPerPage={setRowsPerPage}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                onRecibirSingle={(item) =>
                  openRecibir({
                    origen: 'single',
                    ids: [`${item.id}-${item.tipo}`]
                  })
                }
              />
            )}
        </Box>
      </Grid>

      <Modal open={openRecibirModal} onClose={() => setOpenRecibirModal(false)}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600,
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 2,
        }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Recibir
            </Typography>
            <IconButton onClick={() => setOpenRecibirModal(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Typography mt={3}>
            {recibirOrigen === 'single'
              ? '¿Desea recibir este expediente?'
              : `¿Desea recibir los ${recibirIds.length} expedientes seleccionados?`}
          </Typography>

          <Box display="flex" justifyContent="flex-end" mt={3} gap={2}>
            <Button variant="outlined" className="button-close" onClick={() => setOpenRecibirModal(false)}>
              Cerrar
            </Button>
            <Button
              variant="contained"
              className="button-save"
              onClick={handleRecibirConfirm}
            >
              Recibir
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default ArchivoJudicialEnvios;
