import { Alert, Autocomplete, Box, Divider, FormControl, FormHelperText, Grid2, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { getJuecesByJuzgado } from "@/shared/services/DemandaService";
import { useAnexos } from "@/hooks/useAnexos";

import Anexo from "@/pages/Registro/Demanda/Form/RegistrosDemanda/Anexo";

export default function General({
    formData,
    handleInputChange,
    setFormData,
    nombreJuicio,
    errors,
    tiposAudiencias,
    materiaId,
    materia
}) {


    const [jueces, setJueces] = useState([]);

    // Adaptador: el hook trabaja con setAnexos(array), nosotros actualizamos el estado anidado
    const setAnexos = (next) => setFormData(prev => ({
        ...prev,
        general: { ...prev.general, anexos: next }
    }));

    const {
        anexosErrors,
        previewAnexos,
        anexoRefs,
        handleAnexoChange,
        handleAddAnexo,
        handleRemoveAnexo,
        handlePreviewAnexos,
    } = useAnexos(formData.general.anexos, setAnexos);

    useEffect(() => { obtenerJueces(); }, []);

    const obtenerJueces = async () => {
        const response = await getJuecesByJuzgado(materiaId);
        setJueces(response);
    }

    const isExpedientillo = nombreJuicio === "Expedientillo de Control Judicial" || nombreJuicio === "Expedientillo de Control De Actos De Investigación";
    const isCausasPenales = nombreJuicio === "Causas Penales por Orden De Aprehensión";

    return (
        <Box sx={{ mt: 2 }}>

            {/* Sección 1: Datos del Promovente */}
            <Typography variant="subtitle1" fontWeight="bold" className="text-primary" gutterBottom>
                Datos del Promovente
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid2 container spacing={2} sx={{ mb: 4 }}>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth>
                        <TextField
                            value={formData?.general?.nombrePromovente || ""}
                            name="general.nombrePromovente"
                            label="Nombre del promovente"
                            error={!!errors["general.nombrePromovente"]}
                            helperText={errors["general.nombrePromovente"] || ''}
                            onChange={handleInputChange}
                        />
                    </FormControl>
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth>
                        <TextField
                            value={formData?.general?.apellidoPaternoPromovente || ""}
                            label="Apellido paterno"
                            name="general.apellidoPaternoPromovente"
                            error={!!errors["general.apellidoPaternoPromovente"]}
                            helperText={errors["general.apellidoPaternoPromovente"] || ''}
                            onChange={handleInputChange}
                        />
                    </FormControl>
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth>
                        <TextField
                            value={formData?.general?.apellidoMaternoPromovente || ""}
                            label="Apellido materno"
                            name="general.apellidoMaternoPromovente"
                            error={!!errors["general.apellidoMaternoPromovente"]}
                            helperText={errors["general.apellidoMaternoPromovente"] || ''}
                            onChange={handleInputChange}
                        />
                    </FormControl>
                </Grid2>
            </Grid2>

            {/* Sección 2: Datos del Proceso */}
            <Typography variant="subtitle1" fontWeight="bold" className="text-primary" gutterBottom>
                Datos del Proceso
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid2 container spacing={2} sx={{ mb: 4 }}>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth error={!!errors["general.tipoJuzgado"]}>
                        <InputLabel id="tipo-juzgado-label">Tipo Juzgado</InputLabel>
                        <Select
                            labelId="tipo-juzgado-label"
                            value={formData?.general?.tipoJuzgado || ""}
                            name="general.tipoJuzgado"
                            label="Tipo Juzgado"
                            onChange={handleInputChange}
                        >
                            <MenuItem value="0">Control</MenuItem>
                            <MenuItem value="1">Ejecución</MenuItem>
                            <MenuItem value="2">Enjuiciamiento</MenuItem>
                        </Select>
                        <FormHelperText>{errors["general.tipoJuzgado"] || ""}</FormHelperText>
                    </FormControl>
                </Grid2>
                {formData.general.tipoJuzgado === "2" && (
                    <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                        <FormControl fullWidth error={!!errors["general.juez"]}>
                            <InputLabel id="jueces-label">Jueces</InputLabel>
                            <Select
                                labelId="jueces-label"
                                value={formData?.general?.juez || ""}
                                name="general.juez"
                                label="Jueces"
                                onChange={handleInputChange}
                            >
                                {jueces.map(element => <MenuItem key={element.id} value={element.id}>{element.nombreCompleto}</MenuItem>)}
                            </Select>
                            <FormHelperText>{errors["general.juez"] || ""}</FormHelperText>
                        </FormControl>
                    </Grid2>
                )}
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth>
                        <TextField
                            value={formData?.general?.numOficio || ""}
                            name="general.numOficio"
                            label="Número de Oficio"
                            error={!!errors["general.numOficio"]}
                            helperText={errors["general.numOficio"] || ''}
                            onChange={handleInputChange}
                        />
                    </FormControl>
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth>
                        <TextField
                            value={formData?.general?.numCarpetaInv || ""}
                            label="Número de Carpeta de Investigación"
                            name="general.numCarpetaInv"
                            error={!!errors["general.numCarpetaInv"]}
                            helperText={errors["general.numCarpetaInv"] || ''}
                            onChange={handleInputChange}
                        />
                    </FormControl>
                </Grid2>
            </Grid2>

            {/* Sección 3: Hechos */}
            <Typography variant="subtitle1" fontWeight="bold" className="text-primary" gutterBottom>
                Hechos
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid2 container spacing={2} sx={{ mb: 4 }}>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth>
                        <TextField
                            value={formData?.general?.lugarHecho || ""}
                            label="Lugar del hecho"
                            name="general.lugarHecho"
                            error={!!errors["general.lugarHecho"]}
                            helperText={errors["general.lugarHecho"] || ''}
                            onChange={handleInputChange}
                        />
                    </FormControl>
                </Grid2>
                <Grid2 size={{ xs: 6, md: materia === "Penal" ? 2 : 4 }}>
                    <FormControl fullWidth>
                        <TextField
                            value={formData?.general?.fechaHecho || ""}
                            label="Fecha del hecho"
                            type="date"
                            name="general.fechaHecho"
                            InputLabelProps={{ shrink: true }}
                            error={!!errors["general.fechaHecho"]}
                            helperText={errors["general.fechaHecho"] || ''}
                            onChange={handleInputChange}
                        />
                    </FormControl>
                </Grid2>
                {materia === "Penal" && (
                    <Grid2 size={{ xs: 6, md: 2 }}>
                        <FormControl fullWidth>
                            <TextField
                                value={formData?.general?.fechaPresentacion || ""}
                                label="Fecha de presentación"
                                type="date"
                                name="general.fechaPresentacion"
                                InputLabelProps={{ shrink: true }}
                                error={!!errors["general.fechaPresentacion"]}
                                helperText={errors["general.fechaPresentacion"] || ''}
                                onChange={handleInputChange}
                            />
                        </FormControl>
                    </Grid2>
                )}

                {isExpedientillo && (
                    <>
                        <Grid2 size={{ xs: 12 }}>
                            <Alert severity="info">
                                Los siguientes campos son requeridos para el tipo de juicio seleccionado: Hora formal, Hora material y Lugar de disposición.
                            </Alert>
                        </Grid2>
                        <Grid2 size={{ xs: 6, md: 2 }}>
                            <FormControl fullWidth>
                                <TextField
                                    value={formData?.general?.horaFormal || ""}
                                    label="Hora formal"
                                    name="general.horaFormal"
                                    type="time"
                                    InputLabelProps={{ shrink: true }}
                                    error={!!errors["general.horaFormal"]}
                                    helperText={errors["general.horaFormal"] || ''}
                                    onChange={handleInputChange}
                                />
                            </FormControl>
                        </Grid2>
                        <Grid2 size={{ xs: 6, md: 2 }}>
                            <FormControl fullWidth>
                                <TextField
                                    value={formData?.general?.horaMaterial || ""}
                                    label="Hora material"
                                    name="general.horaMaterial"
                                    type="time"
                                    InputLabelProps={{ shrink: true }}
                                    error={!!errors["general.horaMaterial"]}
                                    helperText={errors["general.horaMaterial"] || ''}
                                    onChange={handleInputChange}
                                />
                            </FormControl>
                        </Grid2>
                        <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                            <FormControl fullWidth>
                                <TextField
                                    value={formData?.general?.lugarDisposicion || ""}
                                    name="general.lugarDisposicion"
                                    label="Lugar de disposición"
                                    error={!!errors["general.lugarDisposicion"]}
                                    helperText={errors["general.lugarDisposicion"] || ''}
                                    onChange={handleInputChange}
                                />
                            </FormControl>
                        </Grid2>
                    </>
                )}

                {isCausasPenales && (
                    <>
                        <Grid2 size={{ xs: 12 }}>
                            <Alert severity="info">
                                Seleccione el tipo de solicitud de audiencia requerido para este juicio.
                            </Alert>
                        </Grid2>
                        <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                            <FormControl fullWidth error={!!errors["general.tipoSolAudiencia"]}>
                                <InputLabel id="tipo-solicitud-label">Tipo de solicitud de audiencia</InputLabel>
                                <Select
                                    labelId="tipo-solicitud-label"
                                    value={formData?.general?.tipoSolAudiencia || ""}
                                    name="general.tipoSolAudiencia"
                                    label="Tipo de solicitud de audiencia"
                                    onChange={handleInputChange}
                                >
                                    <MenuItem value="porEscrito">Por escrito</MenuItem>
                                    <MenuItem value="privada">Privada</MenuItem>
                                </Select>
                                <FormHelperText>{errors["general.tipoSolAudiencia"] || ""}</FormHelperText>
                            </FormControl>
                        </Grid2>
                    </>
                )}
            </Grid2>

            {/* Sección 4: Audiencia Inicial */}
            <Typography variant="subtitle1" fontWeight="bold" className="text-primary" gutterBottom>
                Audiencia Inicial
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid2 container spacing={2} sx={{ mb: 4 }}>
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <Autocomplete
                        fullWidth
                        options={tiposAudiencias}
                        getOptionLabel={(option) => option.nombre || ""}
                        value={tiposAudiencias.find(element => element.id === formData?.general?.tipoAudiencia) || null}
                        onChange={(event, newValue) => {
                            handleInputChange({
                                target: {
                                    name: "general.tipoAudiencia",
                                    value: newValue?.id || ""
                                }
                            });
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Tipo de audiencia"
                                error={!!errors["general.tipoAudiencia"]}
                                helperText={errors["general.tipoAudiencia"] || ""}
                                variant="outlined"
                            />
                        )}
                        renderOption={(props, option) => (
                            <li {...props} key={option.id}>
                                {option.nombre}
                            </li>
                        )}
                    />
                </Grid2>
            </Grid2>

            {/* Anexos */}
            <Typography variant="subtitle1" fontWeight="bold" className="text-primary" gutterBottom>
                Anexos
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid2 container spacing={2}>
                <Anexo
                    anexos={formData.general.anexos}
                    handleAnexoChange={handleAnexoChange}
                    handleRemoveAnexo={handleRemoveAnexo}
                    handleAddAnexo={handleAddAnexo}
                    anexosErrors={anexosErrors}
                    anexoRefs={anexoRefs}
                    isPreviewDemanda={false}
                    handlePreviewAnexos={handlePreviewAnexos}
                    isEditable={false}
                />
                {previewAnexos.length > 0 && (
                    <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
                        <Divider sx={{ mb: 2 }} />
                        <Typography variant="subtitle1" color="textSecondary" fontWeight="bold" gutterBottom>
                            Vista previa de anexos:
                        </Typography>
                        <Grid2 container spacing={2}>
                            {previewAnexos.map((item, index) => (
                                <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                                    <TextField
                                        label={`Anexo ${index + 1}`}
                                        fullWidth
                                        InputProps={{ readOnly: true }}
                                        value={item}
                                        variant="filled"
                                    />
                                </Grid2>
                            ))}
                        </Grid2>
                    </Grid2>
                )}
            </Grid2>
        </Box>
    );
}
