import { Button, Typography } from "@mui/material";
import FormModal from '@/components/Modal/FormModal';

const ConfirmAndDownloadListaModal = ({ open, onClose, onConfirm, numRegistros }) => (
    <FormModal
        open={open}
        onClose={onClose}
        title="Éxito"
        maxWidth="700px"
        actions={
            <Button className="button-save" onClick={() => { onConfirm(); onClose(); }}>
                Descargar lista
            </Button>
        }
    >
        <Typography>
            Se han marcado <strong>{numRegistros}</strong> expedientes en ruta.
        </Typography>
    </FormModal>
);

export default ConfirmAndDownloadListaModal;
