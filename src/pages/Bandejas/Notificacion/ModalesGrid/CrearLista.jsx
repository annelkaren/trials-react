import { useState } from 'react';
import { Button, TextField, Typography } from '@mui/material';
import FormModal from '@/components/Modal/FormModal';

const CrearLista = ({ isOpen, onClose, cantidadNotificaciones, onSave }) => {
    const [selectedDate, setSelectedDate] = useState('');
    const [error, setError] = useState('');

    const handleClose_ = () => {
        setSelectedDate('');
        setError('');
        onClose();
    };

    const handleConfirm = () => {
        if (!selectedDate) {
            setError('Seleccione una fecha de vencimiento.');
            return;
        }
        onSave(selectedDate);
        handleClose_();
    };

    return (
        <FormModal
            open={isOpen}
            onClose={handleClose_}
            title="Crear Lista"
            maxWidth="500px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={handleConfirm}>Crear lista oficial</Button>
                </>
            }
        >
            <Typography sx={{ mb: 3 }}>
                Se seleccionaron <strong>{cantidadNotificaciones}</strong> notificaciones para crear la lista del estado.
            </Typography>
            <TextField
                label="Fecha de vencimiento"
                type="date"
                fullWidth
                value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); setError(''); }}
                InputLabelProps={{ shrink: true }}
                error={!!error}
                helperText={error}
            />
        </FormModal>
    );
};

export default CrearLista;
