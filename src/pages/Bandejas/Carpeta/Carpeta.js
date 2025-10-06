import React, { useState, useContext } from 'react';
import { Box } from "@mui/material";
import CarpetaTable from "./Grid/CarpetaTable";
import KeycloakConf from '../../../api/keycloakConf';
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";

const Carpeta = () => {

  const { getToken } = useContext(KeycloakConf);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');

  return (
    <>
        <Box>
          <CarpetaTable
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

export default Carpeta;
