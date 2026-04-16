import { useState } from 'react';
import { Button, TextField, Typography } from '@mui/material';
import FormModal from './FormModal';

const ModalProrrogaAtencion = ({ isOpen, handleClose, expediente, handleSave }) => {
    const [motivoProrroga, setMotivoProrroga] = useState('');
    const [fechaProrroga, setFechaProrroga] = useState('');
    const [error, setError] = useState('');

    const handleClose_ = () => {
        setMotivoProrroga('');
        setFechaProrroga('');
        setError('');
        handleClose();
    };

    const handleConfirm = () => {
        if (!motivoProrroga || !fechaProrroga) {
            setError('Por favor completa todos los campos.');
            return;
        }
        handleSave({ motivoProrroga, fechaProrroga, expediente });
        handleClose_();
    };

    return (
        <FormModal
            open={isOpen}
            onClose={handleClose_}
            title="Solicitar prórroga de atención"
            maxWidth="700px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={handleConfirm} disabled={!motivoProrroga || !fechaProrroga}>
                        Aceptar
                    </Button>
                </>
            }
        >
            <Typography sx={{ mb: 1 }}>Motivo de la prórroga:</Typography>
            <TextField
                value={motivoProrroga}
                onChange={(e) => setMotivoProrroga(e.target.value)}
                fullWidth
                multiline
                rows={3}
                placeholder="Describe el motivo por el cual solicitas la prórroga"
            />

            <Typography sx={{ mt: 2, mb: 1 }}>Fecha límite propuesta:</Typography>
            <TextField
                type="date"
                value={fechaProrroga}
                onChange={(e) => setFechaProrroga(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
            />

            {error && <Typography color="error" sx={{ mt: 1 }}>{error}</Typography>}
        </FormModal>
    );
};

export default ModalProrrogaAtencion;
