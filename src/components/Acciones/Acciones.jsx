import { Box, Button, Typography, Grid2 } from "@mui/material";
import { useEffect, useState } from "react";
import { useColorMode } from "@/shared/ThemeContext";

/**
 * Componente `Acciones` que muestra dos botones (con funcionalidad opcional) y la fecha y hora actual.
 * También incluye soporte para un tooltip personalizado.
 *
 * Props:
 * - `accion1`: Función que se ejecuta al hacer clic en el primer botón.
 * - `textoBoton1`: Texto que se muestra en el primer botón (por defecto, "Guardar").
 * - `isVisibleBtn1`: Booleano que determina si el primer botón es visible.
 * - `accion2`: Función que se ejecuta al hacer clic en el segundo botón.
 * - `textoAccion2`: Texto que se muestra en el segundo botón (por defecto, "Cerrar").
 * - `isVisibleBtn2`: Booleano que determina si el segundo botón es visible.
 * - `toolTip`: Función que devuelve un componente de tooltip adicional (opcional).
 * -  hasDateAndTime: Booleano que determina si se muestra la fecha y hora.
 */
const Acciones = ({
    accion1,
    textoBoton1 = "Guardar",
    isVisibleBtn1 = true,
    accion2,
    textoAccion2 = "Cerrar",
    isVisibleBtn2 = true,
    toolTip = false,
    isDisabled = false,
    hasDateAndTime = true
}) => {
    // Estado para almacenar la fecha y hora actual
    const [fechaHoraActual, setFechaHoraActual] = useState({ fecha: '', hora: '' });
    const { mode, toggleColorMode } = useColorMode();

    // useEffect para actualizar la fecha y hora actual cada segundo
    useEffect(() => {
        if (hasDateAndTime) {
            const interval = setInterval(() => {
                const now = new Date(); // Obtiene la fecha y hora actual
                setFechaHoraActual({
                    fecha: now.toLocaleDateString(), // Formato de fecha local
                    hora: now.toLocaleTimeString(), // Formato de hora local
                });
            }, 1000); // Actualiza cada 1000 ms (1 segundo)

            // Limpia el intervalo al desmontar el componente
            return () => clearInterval(interval);
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <Grid2 size={{ xs: 12 }} className="static-buttons">
            {/* Contenedor principal de la sección */}
            <Box
                sx={{
                    display: "flex", // Usa un layout flexible
                    flexDirection: { xs: "column", sm: "row" }, // Apila en columna en móvil
                    gap: { xs: 2, sm: 0 }, // Separador en móvil
                    justifyContent: "space-between", // Distribuye elementos uniformemente
                    alignItems: "center", // Alinea elementos verticalmente
                    mb: 1, // Margen inferior
                    pb: 1.5, // Padding inferior
                    pt: 1.5, // Padding superior para balancear el glassmorphism
                    px: 2, // Padding horizontal
                    borderRadius: "8px", // Esquinas redondeadas suaves
                    borderBottom: mode === "light" ? "1px solid rgba(0,0,0,0.1)" : "1px solid rgba(255,255,255,0.1)", // Línea separadora adaptativa

                    backdropFilter: "blur(12px)", // Filtro de desenfoque
                    boxShadow: mode === "light" ? "0 4px 6px rgba(0, 0, 0, 0.05)" : "0 4px 6px rgba(0, 0, 0, 0.5)", // Sombra sutil
                    transition: "all 0.3s ease-in-out", // Transición suave entre modos
                }}
            >
                {/* Sección de botones */}
                <Box sx={{ display: 'flex', width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                    {isVisibleBtn1 && (
                        <Button
                            type="button"
                            variant="contained"
                            className="button-save"
                            onClick={accion1} // Llama a la función asociada al botón 1
                            disabled={isDisabled}
                        >
                            {textoBoton1}
                        </Button>
                    )}

                    {isVisibleBtn2 && (
                        <Button
                            type="button"
                            variant="contained"
                            className="button-close"
                            onClick={accion2} // Llama a la función asociada al botón 2
                            style={{ marginLeft: "10px" }} // Margen izquierdo entre botones
                        >
                            {textoAccion2}
                        </Button>
                    )}
                </Box>

                {/* Sección de fecha y hora */}
                {hasDateAndTime && (
                    <Grid2
                        item
                        xs={12}
                        sm={6}
                        md={6}
                        container
                        justifyContent={{ xs: "center", sm: "flex-end" }} // Centrado en móvil, a la derecha en escritorio
                        alignItems="center" // Centra verticalmente
                    >
                        {/* Muestra la fecha y hora actual con estilo badge */}
                        <Typography
                            variant="body2"
                            sx={{
                                mr: 2,
                                px: 2,
                                py: 1,
                                borderRadius: "8px",
                                backgroundColor: mode === "light" ? "rgba(0, 0, 0, 0.04)" : "rgba(255, 255, 255, 0.08)",
                                color: mode === "light" ? "text.primary" : "#ffffff",
                                fontWeight: 500,
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                transition: "all 0.3s ease-in-out"
                            }}
                        >
                            <span style={{ opacity: mode === "light" ? 0.6 : 0.9 }}>Fecha:</span> {fechaHoraActual.fecha}
                            <span style={{ opacity: mode === "light" ? 0.3 : 0.5, margin: '0 4px' }}>|</span>
                            <span style={{ opacity: mode === "light" ? 0.6 : 0.9 }}>Hora:</span> {fechaHoraActual.hora}
                        </Typography>

                        {/* Renderiza el tooltip si está definido */}
                        {toolTip && toolTip()}
                    </Grid2>
                )}

            </Box>
        </Grid2>
    );
};

export default Acciones;
