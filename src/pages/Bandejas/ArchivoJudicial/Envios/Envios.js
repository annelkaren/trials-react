import { useCallback, useEffect, useState } from 'react';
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
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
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

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAll(page, pageSize, '', q);
      setEnvios(data.content);
      setPageable(data.page);
    } catch (error) {
      console.error('Error cargando registros:', error);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, q]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleRefresh = () => {
    setQ("");
    loadList();
  };

  const buildPayload = (ids) => {
    return ids.map(id => {
      const [idExpediente, tipo] = id.split('-');
      return { id: Number(idExpediente), tipo };
    });
  };

  const handleRecibirConfirm = async () => {
    setLoading(true);
    try {
      const payload = buildPayload(recibirIds);
      const response = await recibir(payload);
      setOpenRecibirModal(false);
      setSelectedIds([]);
      loadList();
      showSnackbar(response, 'success');
    } catch (error) {
      console.error('Error al recibir expedientes', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center">
          {selectedIds.length > 0 && (
            <ButtonRecibir onClick={() => openRecibir({ origen: 'multiple', ids: selectedIds })} />
          )}
          &nbsp;
          <RefreshButton onClick={handleRefresh} />
        </Box>
      </Box>
      <Grid className="box-sombra">
        <Breadcrumbs mode="title" className="title2" titleOverride={`Pendientes de recibir (${envios.length})`} />
        <Box>
          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center">
              <Progress />
            </Box>
          ) : (
            <EnviosTable
              envios={envios}
              pageable={pageable}
              page={page}
              setPage={setPage}
              rowsPerPage={pageSize}
              setRowsPerPage={setPageSize}
              selectedIds={selectedIds}
              setSelectedIds={setSelectedIds}
              onRecibirSingle={(item) =>
                openRecibir({ origen: 'single', ids: [`${item.id}-${item.tipo}`] })
              }
            />
          )}
        </Box>
      </Grid>

      <Modal open={openRecibirModal} onClose={() => setOpenRecibirModal(false)}>
        <Box sx={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600, bgcolor: 'background.paper', boxShadow: 24, p: 4,
          display: 'flex', flexDirection: 'column', borderRadius: 2,
        }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Recibir</Typography>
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
            <Button variant="contained" className="button-save" onClick={handleRecibirConfirm}>
              Recibir
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default ArchivoJudicialEnvios;
