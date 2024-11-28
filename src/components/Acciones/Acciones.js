import { Box, Button, Typography, Grid, Tooltip } from "@mui/material";
import { useEffect, useState } from "react";
import InfoIcon from '@mui/icons-material/Info';

const Acciones = ({ accion1, textoBoton1 = "Guardar", accion2, textoAccion2 = "Cerrar", isTabAudiencia = false}) => {
    const [fechaHoraActual, setFechaHoraActual] = useState({ fecha: '', hora: '' });
    
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            setFechaHoraActual({ fecha: now.toLocaleDateString(), hora: now.toLocaleTimeString() });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <Grid item xs={12}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                    pb: 1.5,
                    borderBottom: "1px solid #e0e0e0",
                }}
            >
                {/* Sección de botones */}
                <Box>
                    <Button
                        type="button"
                        variant="contained"
                        className="button-save"
                        onClick={accion1}
                    >
                        {textoBoton1}
                    </Button>
                    <Button
                        type="button"
                        variant="contained"
                        className="button-close"
                        onClick={accion2}
                        style={{ marginLeft: "10px" }}
                    >
                        {textoAccion2}
                    </Button>
                </Box>

                {/* Sección de fecha y hora en una sola línea */}
                <Grid item xs={12} sm={6} md={6} container justifyContent="flex-end" alignItems="center">
                    <Typography variant="body1" sx={{ mr: 2 }}>Fecha: {fechaHoraActual.fecha} | Hora: {fechaHoraActual.hora}</Typography>
                    {isTabAudiencia && (
                        <Tooltip title="Audiencia: Acto procesal en el que las partes exponen sus argumentos ante el juez o tribunal para que este tome una decisión sobre el caso.">
                            <InfoIcon color="action" />
                        </Tooltip>
                    )}
                </Grid>
            </Box>
        </Grid>
    );
};

export default Acciones;
