import React, { useContext, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import keycloakConf from '../../../api/keycloakConf';
import { fetchValidarProrroga } from './ProrrogasService';
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";

const ProrrogaModal = ({ openModal, onClose, data }) => {
    const [fechaAutorizacion, setFechaAutorizacion] = useState("");
    const [autorizacion, setAutorizacion] = useState("");
    const { getToken } = useContext(keycloakConf);
    const { showSnackbar } = useSnackbar();

    const validarProrroga = async () => {

        if (autorizacion === "") {
            showSnackbar("Debes seleccionar un estatus de autorización valido.", "error");
            return;
        }

        if (autorizacion === "AUTORIZADA" && fechaAutorizacion === "") {
            showSnackbar("Debes seleccionar una fecha de autorización", "error");
            return;
        }

        let dataSend = [{
            solicitudProrrogaId: data.id,
            fechaAutorizacion: fechaAutorizacion,
            observaciones: "",
            estadoProrroga: autorizacion
        }]

        try {
            const token = getToken();
            let response = await fetchValidarProrroga(token, dataSend);
            if (response.status === 200) {
                showSnackbar(response.message);
                const localStorageBandeja = JSON.parse(localStorage.getItem("bandejaProrrogas")) || [];

                const filtered = localStorageBandeja.filter(item => item.id !== dataSend.solicitudProrrogaId);

                localStorage.setItem("bandejaProrrogas", JSON.stringify(filtered));

            }


        } catch (error) {
            if (error.response.data.code) {
                showSnackbar(error.response.data.message, "error");
            } else {
                showSnackbar("Ha ocurrido un error", "error");
            }

        } finally {
            onClose();
            setFechaAutorizacion("");
            setAutorizacion("");
        }
    }

    return (
        <Dialog open={openModal} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Autorización de Prórroga</DialogTitle>
            <DialogContent>

                {data && (
                    <>
                        <FormControl fullWidth margin="dense">
                            <InputLabel id="autorizacion-select-label">Autorización</InputLabel>
                            <Select
                                labelId="autorizacion-select-label"
                                id="autorizacion-select"
                                value={autorizacion}
                                label="Autorización"
                                onChange={(event) => setAutorizacion(event.target.value)}
                            >
                                <MenuItem value="AUTORIZADA">Autorizar</MenuItem>
                                <MenuItem value="RECHAZADA">Rechazar</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            label="Motivo de la Prórroga"
                            multiline
                            rows={4}
                            defaultValue={data.motivo}
                            margin="dense"
                            fullWidth
                            InputProps={{
                                readOnly: true,
                            }}
                        />
                        <TextField
                            label="Nombre del solicitante"
                            defaultValue={data.nombreCompleto}
                            margin="dense"
                            fullWidth
                            InputProps={{ readOnly: true }}
                        />
                        <TextField
                            label="Alta solicitud de prorroga"
                            type="date"
                            defaultValue={data.fechaAltaSolicitud ? data.fechaAltaSolicitud.split('T')[0] : ''}
                            margin="dense"
                            fullWidth
                            InputProps={{
                                readOnly: true,
                            }}
                        />
                        <TextField
                            label="Cumplimiento de termino"
                            type="date"
                            defaultValue={data.fechaTermino ? data.fechaTermino.split('T')[0] : ''}
                            margin="dense"
                            fullWidth
                            InputProps={{
                                readOnly: true,
                            }}
                        />

                        <TextField
                            label="Nuevo término propuesto"
                            type="date"
                            defaultValue={data.fechaProrroga ? data.fechaProrroga.split('T')[0] : ''}
                            margin="dense"
                            fullWidth
                            InputProps={{ readOnly: true }}
                        />

                        {autorizacion === "AUTORIZADA" && (
                            <TextField
                                label="Fecha de Autorización"
                                type="date"
                                margin="dense"
                                fullWidth
                                value={fechaAutorizacion}
                                onChange={(event) => {
                                    setFechaAutorizacion(event.target.value);
                                }}
                                InputLabelProps={{ shrink: true }}
                            />
                        )}

                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button onClick={() => {
                    validarProrroga();
                }}>Guardar</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ProrrogaModal;
