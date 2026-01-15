import { useEffect, useState, useContext } from 'react';
import KeycloakConf from '../../../../api/keycloakConf';
import { Box, Grid } from '@mui/material';
import RefreshButton from '../../../../components/Button/RefreshButton';
import Progress from '../../../../components/Progress/Progress';
import Breadcrumbs from '../../../../components/Breadcrumb/breadcrumbs';
import EnviosTable from './EnviosTable';
import { getAll } from '../../../../shared/services/ArchivoJudicialService';
import ButtonRecibir from '../../../../components/Button/RecibirButton';

const ArchivoJudicialEnvios = () => {

  const [envios, setEnvios] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const { getToken } = useContext(KeycloakConf);
  const [selectedIds, setSelectedIds] = useState([]);

  const loadEnvios = async () => {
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
  };

  useEffect(() => {
    loadEnvios();
  }, [getToken, page, rowsPerPage]);

  const handleRefresh = (item) => {
    setSearchQuery("");
    loadEnvios();
  };

  return (
    <div>
      <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center">
          {(selectedIds.length > 0) && (
            <ButtonRecibir />
          )}
          &nbsp;
          <RefreshButton onClick={handleRefresh} />
        </Box>
      </Box>
      <Grid className="box-sombra">
        <Breadcrumbs istitulo="true" className="title2" label={'Pendientes de recibir (' + envios.length + ')'} />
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
              />
            )}
        </Box>
      </Grid>
    </div>
  );
};

export default ArchivoJudicialEnvios;
