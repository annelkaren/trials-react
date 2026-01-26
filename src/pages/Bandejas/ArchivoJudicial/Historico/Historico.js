import { useState, useContext } from 'react';
import { Box } from "@mui/material";
import KeycloakConf from '../../../../api/keycloakConf';
import ConfirmationDialog from "../../../../components/Alert/ConfirmationDialog";
import HistoricoTable from './HistoricoTable';

const Historico = () => {

  const { getToken } = useContext(KeycloakConf);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');

  return (
    <>
      <Box>
        <HistoricoTable
          token={getToken()}
        />
      </Box>

      <ConfirmationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        message={dialogMessage}
      />
    </>
  );
};

export default Historico;
