import { useState } from 'react';
import {
    Button, TextField, Select, MenuItem, FormControl,
    InputLabel, Table, TableBody, TableCell, TableHead, TableRow
} from '@mui/material';
import FormModal from '@/components/Modal/FormModal';

const ProrrogaValidacionMasivaModal = ({ open, onClose, items, onSave }) => {
    const [estado, setEstado] = useState("");
    const [fechaAutorizacion, setFechaAutorizacion] = useState("");

    const handleClose_ = () => {
        setEstado("");
        setFechaAutorizacion("");
        onClose();
    };

    const handleGuardar = () => {
        if (!estado) return;
        if (estado === "AUTORIZADA" && !fechaAutorizacion) return;
        const payload = items.map(item => ({
            solicitudProrrogaId: item.id,
            fechaAutorizacion: estado === "AUTORIZADA" ? fechaAutorizacion : "",
            observaciones: "",
            estadoProrroga: estado
        }));
        onSave(payload);
        handleClose_();
    };

    return (
        <FormModal
            open={open}
            onClose={handleClose_}
            title="Validación Masiva de Prórrogas"
            maxWidth="900px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose_}>Cancelar</Button>
                    <Button className="button-save" onClick={handleGuardar}>Guardar</Button>
                </>
            }
        >
            <FormControl fullWidth margin="dense">
                <InputLabel id="estado-select-label">Autorización</InputLabel>
                <Select
                    labelId="estado-select-label"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                    label="Autorización"
                >
                    <MenuItem value="AUTORIZADA">Autorizar</MenuItem>
                    <MenuItem value="RECHAZADA">Rechazar</MenuItem>
                </Select>
            </FormControl>

            {estado === "AUTORIZADA" && (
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

            <Table sx={{ mt: 2 }}>
                <TableHead>
                    <TableRow>
                        <TableCell>Solicitante</TableCell>
                        <TableCell>Motivo</TableCell>
                        <TableCell>Alta</TableCell>
                        <TableCell>Término actual</TableCell>
                        <TableCell>Nuevo término</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {items.map((item, idx) => (
                        <TableRow key={idx}>
                            <TableCell>{item.nombreCompleto}</TableCell>
                            <TableCell>{item.motivo}</TableCell>
                            <TableCell>{item.fechaAltaSolicitud?.split("T")[0]}</TableCell>
                            <TableCell>{item.fechaTermino?.split("T")[0]}</TableCell>
                            <TableCell>{item.fechaProrroga?.split("T")[0]}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </FormModal>
    );
};

export default ProrrogaValidacionMasivaModal;
