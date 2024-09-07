import React, { useState, useEffect } from 'react';
import {
    TextField,
    Button,
    Box,
    Grid,
    FormHelperText,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Divider
} from '@mui/material';
import { addOficialia, updateOficialia } from '../../OficialiasService';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import SweetAlertSave from '../../../../components/Alert/SweetAlertSave/SweetAlertSave';
import { useNavigate } from 'react-router-dom';
import { findAll } from '../../../Sedes/SedeService';
import { fetchTipoOficialia } from '../../../../shared/services/TipoOficialiaService';

const FormOficialia = ({ token, onAddOficialia, oficialiaToEdit }) => {
    const navigate = useNavigate();

    const [oficialia, setOficialia] = useState({
        id: '',
        tipo: '',
        nombre: '',
        responsable: '',
        estado: '',
        fechaAlta: '',
        fechaEdita: '',
        sede: {
          id: ''
        },
        tipoOficialia: {
          id: ''
        }
    });

    const [errorMessages, setErrorMessages] = useState({});
    const [sedes, setSedes] = useState([]);
    const [tipoOficialias, setTipoOficialias] = useState([]);

    useEffect(() => {
      loadSedes();
      loadTipoOficialia();
      if (oficialiaToEdit) {
        setOficialia({
            ...oficialiaToEdit,
            sede: oficialiaToEdit.sede || { id: '' },
            tipoOficialia: oficialiaToEdit.tipoOficialia || { id: '' }
        });
      }
    }, [token, oficialiaToEdit]);

    const loadSedes = async () => {
      try {
        const sedesData = await findAll(token);
        setSedes(sedesData);
      } catch (error) {
        console.error('Error al obtener las sedes:', error);
      }
    };

    const loadTipoOficialia = async () => {
      try {
        const tipoOficialiaData = await fetchTipoOficialia(token);
        setTipoOficialias(tipoOficialiaData);
      } catch (error) {
        console.error('Error al obtener los tipos de oficialia:', error);
      }
    };

    const resetForm = () => {
        setOficialia({
            id: '',
            tipo: '',
            nombre: '',
            responsable: '',
            estado: '',
            fechaAlta: '',
            fechaEdita: '',
            sede: {
              id: ''
            },
            tipoOficialia: {
              id: ''
            }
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
                    <Button type="submit" variant="contained" color="success">
                        {oficialia.id ? "Actualizar" : "Guardar"}
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        onClick={handleCancel}
                        style={{ marginLeft: '10px', backgroundColor: 'red', color: 'white' }}
                    >
                        Cerrar
                    </Button>
                </Grid>
            </Grid>
            <Box sx={{ marginTop: 2 }}>
              <Divider />
            </Box>
            <Grid container spacing={2} sx={{ marginTop: 1 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined" error={!!errorMessages['tipoOficialia.id']}>
                      <InputLabel id="tipoOficialia-label">Tipo Oficialia</InputLabel>
                      <Select
                        labelId="tipoOficialia-label"
                        name="tipoOficialia.id"
                        value={oficialia.tipoOficialia.nombre}
                        onChange={handleChange}
                        label="Tipo Oficialia"
                        error={!!errorMessages['tipoOficialia.id']}
                      >
                        {tipoOficialias.map((tipoOficialia) => (
                          <MenuItem key={tipoOficialia.id} value={tipoOficialia.id}>{tipoOficialia.nombre}</MenuItem>
                        ))}
                      </Select>
                      {errorMessages['tipoOficialia.id'] && <FormHelperText>{errorMessages['tipoOficialia.id']}</FormHelperText>}
                    </FormControl>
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
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined" error={!!errorMessages['sede.id']}>
                      <InputLabel id="sede-label">Sede</InputLabel>
                      <Select
                        labelId="sede-label"
                        name="sede.id"
                        value={oficialia.sede.nombre}
                        onChange={handleChange}
                        label="Sede"
                        error={!!errorMessages['sede.id']}
                      >
                        {sedes.map((sede) => (
                          <MenuItem key={sede.id} value={sede.id}>{sede.nombre}</MenuItem>
                        ))}
                      </Select>
                      {errorMessages['sede.id'] && <FormHelperText>{errorMessages['sede.id']}</FormHelperText>}
                    </FormControl>
                </Grid>
            </Grid>
        </form>
    );
};

export default FormOficialia;