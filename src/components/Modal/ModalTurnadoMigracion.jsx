import React, { useContext, useEffect, useMemo, useState } from "react";
import {
    Autocomplete, Button, Dialog, DialogActions, DialogContent,
    DialogTitle, FormControl, FormHelperText, Grid, TextField,
    CircularProgress, Table, TableBody, TableCell, TableHead, TableRow, Box, Typography,
    Paper,
    Divider
} from "@mui/material";
import { fetchPersonalTurnado } from "../../shared/services/PersonasService";
import keycloakConf from "../../api/keycloakConf";
const ModalTurnadoMigracion = ({
    openModal,
    onClose,
    expedientes,
    /** Opcional: callback para enviar datos al padre */
    onSubmit = () => { },
}) => {
    const { getToken } = useContext(keycloakConf);
    const token = getToken?.();

    // Estado
    const [personas, setPersonas] = useState([]);
    const [personasLoading, setPersonasLoading] = useState(false);
    const [personasError, setPersonasError] = useState(null);
    const [selectedPersonaId, setSelectedPersonaId] = useState("");
    const [selectedConceptoId, setSelectedConceptoId] = useState("");
    const [urgente, setUrgente] = useState(false);

    // Derivados
    const selectedPersona = useMemo(
        () => personas.find((p) => String(p.id) === String(selectedPersonaId)) || null,
        [personas, selectedPersonaId]
    );

    // Cargas
    const fetchPersonas = async () => {
        try {
            setPersonasLoading(true);
            setPersonasError(null);
            const data = await fetchPersonalTurnado(token);
            setPersonas(Array.isArray(data) ? data : []);
        } catch (err) {
            setPersonasError("Error al cargar personal turnado");
        } finally {
            setPersonasLoading(false);
        }
    };

    // Cuando se abre el modal, cargar datos
    useEffect(() => {
        if (openModal) {
            fetchPersonas();
        }
    }, [openModal]);

    // Reset limpio al cerrar
    useEffect(() => {
        if (!openModal) {
            setSelectedPersonaId("");
            setSelectedConceptoId("");
            setUrgente(false);
        }
    }, [openModal]);

    const handleChangePersona = (_event, newValue) => {
        const id = newValue ? newValue.id : "";
        setSelectedPersonaId(id);
    };

    const handleSubmit = () => {
        console.log(expedientes);

        const payload = {
            personaId: selectedPersonaId,
            idMigracion: expedientes[0].idMigracion,
            expediente: expedientes[0].expediente,
            asignacionAnterior: expedientes[0].asignacionAnterior,
            carpetaId: expedientes[0].carpetaId,

        };
        onSubmit(payload);
    };

    const canSubmit = selectedPersonaId && expedientes?.length > 0;

    return (
        <Dialog open={openModal}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            scroll="paper"
            PaperProps={{ sx: { maxHeight: '80vh' } }}>
            <DialogTitle>Turnar expediente</DialogTitle>
            <DialogContent dividers sx={{ pt: 2 }}>
                <Grid container spacing={4}>


                    {/* Tabla */}
                    <Grid item xs={12} sx={{ overflowX: "auto" }}>
                        {(expedientes || []).map((row, index) => (<>

                            <Typography variant="subtitle2">

                                <Autocomplete
                                    value={selectedPersona}
                                    onChange={handleChangePersona}
                                    options={personas}
                                    getOptionLabel={(option) => option?.nombre ?? ""}
                                    isOptionEqualToValue={(option, value) => String(option.id) === String(value.id)}
                                    loading={personasLoading}
                                    noOptionsText={personasLoading ? "Cargando..." : "Sin opciones"}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Persona destino"
                                            size="small"
                                            error={!!personasError}
                                            helperText={personasError}
                                            InputProps={{
                                                ...params.InputProps,
                                                endAdornment: (
                                                    <>
                                                        {personasLoading ? <CircularProgress size={20} /> : null}
                                                        {params.InputProps.endAdornment}
                                                    </>
                                                ),
                                            }}

                                        />
                                    )}
                                />
                            </Typography>
                            <Divider sx={{ my: 1 }} />
                            <Box
                                sx={{
                                    display: 'grid',
                                    gap: 1.5,
                                    gridTemplateColumns: {
                                        xs: '1fr',                    // móvil: 1 columna
                                        sm: 'repeat(2, minmax(0,1fr))', // tablet: 2 columnas
                                        md: 'repeat(3, minmax(0,1fr))', // desktop mediano: 3
                                    },
                                }}
                            >
                                <Box>
                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>Expediente</Typography>
                                    <Typography variant="body2">{row.expediente}</Typography>
                                </Box>

                                <Box>
                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>Persona destino</Typography>
                                    <Typography variant="body2">{selectedPersona?.nombre || '-'}</Typography>
                                </Box>

                                <Box>
                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>Asignación anterior</Typography>
                                    <Typography variant="body2">{row.asignacionAnterior}</Typography>
                                </Box>

                                {row.nombreConcepto !== undefined && (
                                    <Box>
                                        <Typography variant="caption" sx={{ opacity: 0.7 }}>Concepto</Typography>
                                        <Typography variant="body2">{row.nombreConcepto}</Typography>
                                    </Box>
                                )}

                                {row.diasTurnado !== undefined && (
                                    <Box>
                                        <Typography variant="caption" sx={{ opacity: 0.7 }}>Días</Typography>
                                        <Typography variant="body2">{row.diasTurnado}</Typography>
                                    </Box>
                                )}
                            </Box>

                        </>))}
                    </Grid>

                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cerrar</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit}>
                    Turnar
                </Button>
            </DialogActions>
        </Dialog >
    );
};

export default ModalTurnadoMigracion;
