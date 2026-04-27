import { useState } from 'react';
import { Button, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import FormModal from '@/components/Modal/FormModal';

const ProrrogaModal = ({ openModal, onClose, data, onSave }) => {
    const [fechaAutorizacion, setFechaAutorizacion] = useState("");
    const [autorizacion, setAutorizacion] = useState("");

    const handleClose_ = () => {
        setFechaAutorizacion("");
        setAutorizacion("");
        onClose();
    };

    const handleGuardar = () => {
        if (!autorizacion) return;
        if (autorizacion === "AUTORIZADA" && !fechaAutorizacion) return;
        onSave([{
            solicitudProrrogaId: data.id,
            fechaAutorizacion,
            observaciones: "",
            estadoProrroga: autorizacion
        }]);
        handleClose_();
    };

    return (
        <FormModal
            open={openModal}
            onClose={handleClose_}
            title="Autorización de Prórroga"
            maxWidth="600px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={handleGuardar}>Guardar</Button>
                </>
            }
        >
            {data && (
                <>
                    <FormControl fullWidth margin="dense">
                        <InputLabel id="autorizacion-select-label">Autorización</InputLabel>
                        <Select
                            labelId="autorizacion-select-label"
                            value={autorizacion}
                            label="Autorización"
                            onChange={(e) => setAutorizacion(e.target.value)}
                        >
                            <MenuItem value="AUTORIZADA">Autorizar</MenuItem>
                            <MenuItem value="RECHAZADA">Rechazar</MenuItem>
                        </Select>
                    </FormControl>
                    <TextField label="Motivo de la Prórroga" multiline rows={4} defaultValue={data.motivo} margin="dense" fullWidth InputProps={{ readOnly: true }} />
                    <TextField label="Nombre del solicitante" defaultValue={data.nombreCompleto} margin="dense" fullWidth InputProps={{ readOnly: true }} />
                    <TextField label="Alta solicitud de prorroga" type="date" defaultValue={data.fechaAltaSolicitud ? data.fechaAltaSolicitud.split('T')[0] : ''} margin="dense" fullWidth InputProps={{ readOnly: true }} />
                    <TextField label="Cumplimiento de termino" type="date" defaultValue={data.fechaTermino ? data.fechaTermino.split('T')[0] : ''} margin="dense" fullWidth InputProps={{ readOnly: true }} />
                    <TextField label="Nuevo término propuesto" type="date" defaultValue={data.fechaProrroga ? data.fechaProrroga.split('T')[0] : ''} margin="dense" fullWidth InputProps={{ readOnly: true }} />
                    {autorizacion === "AUTORIZADA" && (
                        <TextField
                            label="Fecha de Autorización"
                            type="date"
                            margin="dense"
                            fullWidth
                            value={fechaAutorizacion}
                            onChange={(e) => setFechaAutorizacion(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />
                    )}
                </>
            )}
        </FormModal>
    );
};

export default ProrrogaModal;
