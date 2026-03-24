import React, { useState } from 'react';
import { Box } from "@mui/material";
import CarpetaTable from "./Grid/CarpetaTable";

import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";

const Carpeta = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');

  return (
    <>
        <Box>
          <CarpetaTable />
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
