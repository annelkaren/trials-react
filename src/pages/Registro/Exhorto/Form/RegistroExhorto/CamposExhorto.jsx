import React from "react";
import {
    Grid2,
    Box,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
} from "@mui/material";

const CamposExhorto = ({
    formData,
    handleTipoExhortoChange,
    handleChange,
    handleBlur,
    tiposExhortos,
    errors,
    touched,
    isDisabled
}) => (
    <Grid2 container spacing={2}>
        {/* Campo Tipo */}
        <Grid2 size={{ xs: 12 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography sx={{ minWidth: "150px" }}>Tipo</Typography>
                <FormControl fullWidth required disabled={isDisabled}>
                    <InputLabel>Tipo *</InputLabel>
                    <Select
                        value={formData.tipoExhorto}
                        label="Tipo *"
                        onChange={handleTipoExhortoChange}
                    >
                        {tiposExhortos.map((tipo) => (
                            <MenuItem
                                key={tipo}
                                value={tipo}
                                disabled={tipo !== "Exhorto"}
                            >
                                {tipo}
                            </MenuItem>
                        ))}
                    </Select>
                    <Typography
                        variant="caption"
                        sx={{
                            display: errors.tipoExhorto && touched.tipoExhorto ? "block" : "none",
                            color: "var(--color-error)",
                        }}
                    >
                        *Campo requerido
                    </Typography>
                </FormControl>
            </Box>
        </Grid2>

        {/* Campo Procedencia */}
        <Grid2 size={{ xs: 12 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography sx={{ minWidth: "150px" }}>Procedencia</Typography>
                <TextField
                    fullWidth
                    label="Procedencia"
                    name="procedencia"
                    required
                    value={formData.procedencia}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Ciudad o juzgado de origen"
                    error={errors.procedencia && touched.procedencia}
                    helperText={
                        errors.procedencia && touched.procedencia ? "Campo requerido" : ""
                    }
                    InputProps={{
                        sx: {
                            color:
                                errors.procedencia && touched.procedencia
                                    ? "var(--color-error)"
                                    : "var(--color-text-primary)",
                        },
                    }}
                />
            </Box>
        </Grid2>

        {/* Campo Observaciones */}
        <Grid2 size={{ xs: 12 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography sx={{ minWidth: "150px" }}>Observaciones</Typography>
                <TextField
                    fullWidth
                    label="Observaciones (Opcional)"
                    name="observaciones"
                    value={formData.observaciones}
                    onChange={handleChange}
                    disabled={isDisabled}
                    placeholder="Notas adicionales sobre el exhorto"
                    inputProps={{ maxLength: 300 }}
                    helperText={`${(formData.observaciones || '').length}/300 caracteres`}
                />
            </Box>
        </Grid2>
    </Grid2>
);

export default CamposExhorto;
