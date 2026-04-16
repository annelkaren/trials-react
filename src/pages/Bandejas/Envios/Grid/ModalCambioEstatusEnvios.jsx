import { Button, FormControl, Grid2, InputLabel, MenuItem, Select } from "@mui/material";
import FormModal from "@/components/Modal/FormModal";

const ModalCambioEstatusEnvios = ({
    open, onClose, onConfirm,
    mensajeros, estatusDisponibles, estatusSeleccionado,
    setEstatusSeleccionado, mensajeroSeleccionado, setMensajeroSeleccionado
}) => (
    <FormModal
        open={open}
        onClose={onClose}
        title="Cambio de estatus"
        maxWidth="700px"
        actions={
            <>
                <Button className="button-close" onClick={onClose}>Cancelar</Button>
                <Button className="button-save" onClick={() => { onConfirm(); onClose(); }}>Actualizar estatus</Button>
            </>
        }
    >
        <Grid2 container spacing={2} rowSpacing={2} mt={1}>
            <Grid2 size={{ xs: 12 }}>
                <FormControl fullWidth variant="outlined">
                    <InputLabel id="estatus-label">Estatus</InputLabel>
                    <Select
                        labelId="estatus-label"
                        label="Estatus"
                        value={estatusSeleccionado}
                        onChange={(e) => setEstatusSeleccionado(e.target.value)}
                    >
                        {estatusDisponibles.map((option) => (
                            <MenuItem key={option.value} value={option.value}>{option.nombre}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Grid2>
            {(estatusSeleccionado === "ENVIADO_DESTINO" || estatusSeleccionado === "RECIBIDO_DESTINO") && (
                <Grid2 size={{ xs: 12 }}>
                    <FormControl fullWidth>
                        <InputLabel id="mensajero-label">Mensajeros</InputLabel>
                        <Select
                            labelId="mensajero-label"
                            label="Mensajeros"
                            value={mensajeroSeleccionado}
                            onChange={(e) => setMensajeroSeleccionado(e.target.value)}
                        >
                            {mensajeros.map((option) => (
                                <MenuItem key={option.id} value={option.id}>{option.nombre}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid2>
            )}
        </Grid2>
    </FormModal>
);

export default ModalCambioEstatusEnvios;
