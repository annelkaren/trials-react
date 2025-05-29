import React, { useContext, useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Select, MenuItem, FormControl,
    InputLabel, Table, TableBody, TableCell, TableHead, TableRow
} from '@mui/material';
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { fetchValidarProrroga } from './ProrrogasService';
import keycloakConf from '../../../api/keycloakConf';

const ProrrogaValidacionMasivaModal = ({ open, onClose, items }) => {
    const { showSnackbar } = useSnackbar();
    const { getToken } = useContext(keycloakConf);
    const [estado, setEstado] = useState("");
    const [fechaAutorizacion, setFechaAutorizacion] = useState("");

    const handleGuardar = async () => {
        if (estado === "") {
            showSnackbar("Debes seleccionar un estatus de autorización valido.", "error");
            return;
        }

        if (estado === "AUTORIZADA" && fechaAutorizacion === "") {
            showSnackbar("Debes seleccionar una fecha de autorización", "error");
            return;
        }

        const payload = items.map(item => ({
            solicitudProrrogaId: item.id,
            fechaAutorizacion: estado === "AUTORIZADA" ? fechaAutorizacion : "",
            observaciones: "",
            estadoProrroga: estado
        }));

        try {
            const token = getToken();
            const response = await fetchValidarProrroga(token, payload);

            if (response.status === 200) {
                showSnackbar(response.message);
                onClose(); // cerrar modal
            }
        } catch (error) {
            if (error.response?.data?.code) {
                showSnackbar(error.response.data.message, "error");
            } else {
                showSnackbar("Error al guardar", "error");
            }
        }
        finally {
           onClose();
           setEstado("");
           setFechaAutorizacion("");
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>Validación Masiva de Prórrogas</DialogTitle>
            <DialogContent>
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


                <Table>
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
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button onClick={handleGuardar}>Guardar</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ProrrogaValidacionMasivaModal;
