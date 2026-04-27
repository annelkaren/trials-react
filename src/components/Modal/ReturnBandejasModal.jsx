import { useState } from 'react';
import { Button, Select, MenuItem, TextField, Typography } from '@mui/material';
import FormModal from './FormModal';

const destinos = [
    { id: 1, nombre: "Bandeja de entrada", estado: "CAPTURA" },
    { id: 2, nombre: "Digitalización", estado: "CAPTURA" },
    { id: 3, nombre: "Bandeja de salida", estado: "SALIDA" },
];

const ReturnBandejasModal = ({ isOpen, onClose, expediente, onSave }) => {
    const [motivoPersonalizado, setMotivoPersonalizado] = useState('');
    const [destino, setDestino] = useState('');

    const expedienteNombre = expediente?.expediente || 'N/A';

    const handleClose_ = () => {
        setMotivoPersonalizado('');
        setDestino('');
        onClose();
    };

    const handleConfirm = () => {
        const estado = destinos.find(d => d.nombre === destino)?.estado;
        onSave({
            carpetaId: expediente?.carpetaId,
            documentoId: expediente?.documentoId,
            motivoDevolucion: motivoPersonalizado,
            estado,
        });
        handleClose_();
    };

    return (
        <FormModal
            open={isOpen}
            onClose={handleClose_}
            title="Devolver a bandeja"
            maxWidth="700px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={handleConfirm} disabled={!destino}>
                        Devolver
                    </Button>
                </>
            }
        >
            <Typography sx={{ mb: 1 }}>Seleccione el destino:</Typography>
            <Select value={destino} onChange={(e) => setDestino(e.target.value)} fullWidth>
                {destinos.map(d => (
                    <MenuItem key={d.id} value={d.nombre}>{d.nombre}</MenuItem>
                ))}
            </Select>

            <Typography sx={{ mt: 2, mb: 1 }}>
                Motivo por el cual se devuelve el expediente {expedienteNombre}:
            </Typography>
            <TextField
                label="Especificar motivo"
                value={motivoPersonalizado}
                onChange={(e) => setMotivoPersonalizado(e.target.value)}
                fullWidth
            />
        </FormModal>
    );
};

export default ReturnBandejasModal;
