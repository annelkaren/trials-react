import { useState } from 'react';
import { Button, TextField, Typography } from '@mui/material';
import FormModal from '@/components/Modal/FormModal';

const AgregarNota = ({ isOpen, onClose, expediente, concepto, onSave }) => {
    const [nota, setNota] = useState('');
    const [error, setError] = useState('');

    const handleClose_ = () => {
        setNota('');
        setError('');
        onClose();
    };

    const handleConfirm = () => {
        if (nota.trim().length === 0) {
            setError('La nota no puede estar vacía');
            return;
        }
        onSave(nota);
        handleClose_();
    };

    return (
        <FormModal
            open={isOpen}
            onClose={handleClose_}
            title="Agregar nota"
            maxWidth="700px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={handleConfirm}>Agregar</Button>
                </>
            }
        >
            <Typography sx={{ mb: 1 }}>
                Expediente: <strong>{expediente || 'N/A'}</strong>
            </Typography>
            <Typography sx={{ mb: 2 }}>
                Concepto: <strong>{Array.isArray(concepto) && concepto.length > 0 ? concepto : 'N/A'}</strong>
            </Typography>
            <TextField
                label="Nota"
                multiline
                rows={4}
                value={nota}
                onChange={(e) => { setNota(e.target.value.slice(0, 500)); setError(''); }}
                fullWidth
                placeholder="Escribe una nota (máximo 500 caracteres)"
                error={!!error}
                helperText={error}
            />
        </FormModal>
    );
};

export default AgregarNota;
