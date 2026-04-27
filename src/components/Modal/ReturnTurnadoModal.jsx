import { useState, useEffect } from 'react';
import { Button, Select, MenuItem, TextField, Typography } from '@mui/material';
import { fetchMotivosDevolucion } from '@/shared/services/BandejaRecepcionService';
import { hasRole } from '@/shared/Util';
import FormModal from './FormModal';

const ReturnTurnadoModal = ({ isOpen, onClose, expediente, onSave }) => {
    const [motivoPersonalizado, setMotivoPersonalizado] = useState('');
    const [motivo, setMotivo] = useState('');
    const [motivos, setMotivos] = useState([]);

    const expedienteNombre = expediente?.expediente || 'N/A';
    const isInterno = expediente?.isInterno;
    const isOficialMayor = hasRole("OFICIAL_MAYOR") && isInterno === false;

    useEffect(() => {
        if (!isOpen) return;
        fetchMotivosDevolucion()
            .then(setMotivos)
            .catch((err) => console.error('Error al obtener los motivos:', err));
    }, [isOpen]);

    const handleClose_ = () => {
        setMotivo('');
        setMotivoPersonalizado('');
        onClose();
    };

    const handleConfirm = () => {
        const motivoFinal = motivo === 'Otro' ? motivoPersonalizado : motivo;
        onSave({ motivo: motivoFinal, documentoId: expediente?.documentoId, isOficialMayor });
        handleClose_();
    };

    return (
        <FormModal
            open={isOpen}
            onClose={handleClose_}
            title={isOficialMayor ? 'Devolver a oficialia' : 'Devolver turnado'}
            maxWidth="700px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={handleConfirm} disabled={!motivo}>
                        Devolver
                    </Button>
                </>
            }
        >
            <Typography sx={{ mb: 1 }}>
                Motivo por el cual se devuelve el expediente {expedienteNombre}:
            </Typography>
            <Select value={motivo} onChange={(e) => setMotivo(e.target.value)} fullWidth>
                {motivos.map(m => (
                    <MenuItem key={m.id} value={m.nombre}>{m.nombre}</MenuItem>
                ))}
            </Select>

            {motivo === 'Otro' && (
                <TextField
                    label="Especificar otro motivo"
                    value={motivoPersonalizado}
                    onChange={(e) => setMotivoPersonalizado(e.target.value)}
                    fullWidth
                    sx={{ mt: 2 }}
                />
            )}
        </FormModal>
    );
};

export default ReturnTurnadoModal;
