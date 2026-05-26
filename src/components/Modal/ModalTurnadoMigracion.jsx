import { useEffect, useMemo, useState } from "react";
import {
    Autocomplete, Button, Grid, TextField,
    CircularProgress, Box, Typography, Divider
} from "@mui/material";
import { fetchPersonalTurnado } from "@/shared/services/PersonasService";
import FormModal from "./FormModal";

const ModalTurnadoMigracion = ({ openModal, onClose, expedientes, onSubmit = () => {} }) => {
    const [personas, setPersonas] = useState([]);
    const [personasLoading, setPersonasLoading] = useState(false);
    const [personasError, setPersonasError] = useState(null);
    const [selectedPersonaId, setSelectedPersonaId] = useState(null);

    const selectedPersona = useMemo(
        () => personas.find((p) => String(p.id) === String(selectedPersonaId)) || null,
        [personas, selectedPersonaId]
    );

    const fetchPersonas = async () => {
        try {
            setPersonasLoading(true);
            setPersonasError(null);
            let data = await fetchPersonalTurnado();
            data.unshift({ id: 0, nombre: "Asignarme expediente" });
            setPersonas(Array.isArray(data) ? data : []);
        } catch {
            setPersonasError("Error al cargar personal turnado");
        } finally {
            setPersonasLoading(false);
        }
    };

    useEffect(() => {
        if (openModal) fetchPersonas();
    }, [openModal]);

    useEffect(() => {
        if (!openModal) setSelectedPersonaId(null);
    }, [openModal]);

    const handleSubmit = () => {
        const payload = {
            personaId: selectedPersonaId,
            idMigracion: expedientes[0].idMigracion,
            expediente: expedientes[0].expediente,
            asignacionAnterior: expedientes[0].asignacionAnterior,
            carpetaId: expedientes[0].carpetaId,
        };
        onSubmit(payload);
    };

    const canSubmit = selectedPersonaId !== null && expedientes?.length > 0;

    return (
        <FormModal
            open={openModal}
            onClose={onClose}
            title="Turnar expediente"
            maxWidth="900px"
            actions={
                <>
                    <Button className="button-close" onClick={onClose}>Cerrar</Button>
                    <Button className="button-save" onClick={handleSubmit} disabled={!canSubmit}>Turnar</Button>
                </>
            }
        >
            <Grid container spacing={4}>
                <Grid size={{ xs: 12 }} sx={{ overflowX: "auto" }}>
                    {(expedientes || []).map((row, index) => (
                        <div key={index}>
                            <Autocomplete
                                value={selectedPersona}
                                onChange={(_e, newValue) => setSelectedPersonaId(newValue?.id ?? null)}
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
                            <Divider sx={{ my: 1 }} />
                            <Box sx={{
                                display: 'grid',
                                gap: 1.5,
                                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: 'repeat(3, minmax(0,1fr))' },
                            }}>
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
                        </div>
                    ))}
                </Grid>
            </Grid>
        </FormModal>
    );
};

export default ModalTurnadoMigracion;
