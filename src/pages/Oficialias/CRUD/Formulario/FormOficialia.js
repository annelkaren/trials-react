import React, { useState } from 'react';
import {
    TextField,
    Button,
    Box,
    Grid,
    FormHelperText,
    MenuItem,
    Select,
    InputLabel,
    FormControl
} from '@mui/material';
import { addOficialia, updateOficialia } from '../../OficialiasService';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import SweetAlertSave from '../../../../components/Alert/SweetAlertSave/SweetAlertSave';
import { useNavigate } from 'react-router-dom';

const FormOficialia = ({ token, onAddOficialia }) => {
    const navigate = useNavigate();

    const [oficialia, setOficialia] = useState({
        id: '',
        tipo: '',
        nombre: '',
        responsable: '',
        estado: '',
        fechaAlta: '',
        fechaEdita: '',
    });

    const [errorMessages, setErrorMessages] = useState({});

    const resetForm = () => {
        setOficialia({
            id: '',
            tipo: '',
            nombre: '',
            responsable: '',
            estado: '',
            fechaAlta: '',
            fechaEdita: '',
        });
        setErrorMessages({});
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setOficialia({
            ...oficialia,
            [name]: value,
        });
        setErrorMessages({
            ...errorMessages,
            [name]: '',
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const rules = {
            nombre: { required: true },
            estado: { required: true },
        };

        const errors = validateFields(oficialia, rules);
        if (Object.keys(errors).length > 0) {
            setErrorMessages(errors);
            return;
        }

        let formData = {
            ...oficialia,
            fechaEdita: new Date().toISOString(),
        };

        try {
            if (oficialia.id) {
                await updateOficialia(token, formData);
            } else {
                await addOficialia(token, formData);
            }

            if (onAddOficialia) {
                onAddOficialia();
            }

            resetForm();
            SweetAlertSave.showSuccess();
        } catch (error) {
            console.error('Error al guardar oficialia:', error);
            SweetAlertSave.showError();
        }
    };

    const handleCancel = () => {
        navigate('/api/core/oficialias');
    };

    return (
        <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={4}>
                    <TextField
                        name="tipo"
                        label="Tipo *"
                        variant="outlined"
                        fullWidth
                        value={oficialia.tipo}
                        onChange={handleChange}
                        error={!!errorMessages.tipo}
                    />
                    {errorMessages.tipo && <FormHelperText error>{errorMessages.tipo}</FormHelperText>}
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <TextField
                        name="nombre"
                        label="Nombre de Oficialia *"
                        variant="outlined"
                        fullWidth
                        value={oficialia.nombre}
                        onChange={handleChange}
                        error={!!errorMessages.nombre}
                    />
                    {errorMessages.nombre && <FormHelperText error>{errorMessages.nombre}</FormHelperText>}
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <TextField
                        name="responsable"
                        label="Responsable *"
                        variant="outlined"
                        fullWidth
                        value={oficialia.responsable}
                        onChange={handleChange}
                        error={!!errorMessages.responsable}
                    />
                    {errorMessages.responsable && <FormHelperText error>{errorMessages.responsable}</FormHelperText>}
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined" error={!!errorMessages.estado}>
                        <InputLabel id="estado-label">Estado *</InputLabel>
                        <Select
                            labelId="estado-label"
                            name="estado"
                            value={oficialia.estado}
                            onChange={handleChange}
                            label="Estado"
                        >
                            <MenuItem value="A">Activo</MenuItem>
                            <MenuItem value="I">Inactivo</MenuItem>
                        </Select>
                        {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
                    </FormControl>
                </Grid>
            </Grid>
            <Box sx={{ marginTop: 2 }}>
                <Button type="submit" variant="contained" color="success">
                    {oficialia.id ? "Actualizar" : "Guardar"}
                </Button>
                <Button
                    variant="outlined"
                    color="error"
                    onClick={handleCancel}
                    style={{ marginLeft: '10px', backgroundColor: 'red', color: 'white' }}
                >
                    Salir
                </Button>
            </Box>
        </form>
    );
};

export default FormOficialia;