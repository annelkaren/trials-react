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
    Divider,
    Switch,
    FormControlLabel
} from '@mui/material';
import { addOficialia, updateOficialia } from '../../OficialiasService';
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import { useNavigate } from 'react-router-dom';
import { findAll } from '../../../Sedes/SedeService';
import { fetchTipoOficialia } from '../../../../shared/services/TipoOficialiaService';
import { useToastAlert } from '../../../../components/Alert/ToastAlertSave/ToastAlertSave';
import { useToastAlertUpdate } from '../../../../components/Alert/ToastAlertUpdate/ToastAlertUpdate';

const FormOficialia = ({ token, onAddOficialia, oficialiaToEdit }) => {
    const navigate = useNavigate();
    const { showSnackbar, showConfirmDialog } = useToastAlert(); 
    const { showSnackbar: showUpdateSnackbar } = useToastAlertUpdate();

    const [formData, setFormData] = useState({
        id: '',
        nombre: '',
        responsable: '',
        estado: '',
        fechaAlta: '',
        fechaEdita: '',
        sede: {
          id: ''
        },
        tipo: {
          id: ''
        }
    });

    const [errorMessages, setErrorMessages] = useState({});
    const [sedes, setSedes] = useState([]);
    const [tipos, setTipoOficialias] = useState([]);

    useEffect(() => {
      loadSedes();
      loadTipoOficialia();
      if (oficialiaToEdit) {
        setFormData({
            ...oficialiaToEdit,
            sede: oficialiaToEdit.sede || { id: '' },
            tipo: oficialiaToEdit.tipo || { id: '' }
        });
      }
    }, [token, oficialiaToEdit]);

    const loadSedes = async () => {
      try {
        const response = await findAll(token);
        if (response && Array.isArray(response.content)) {
          setSedes(response.content);
        } else {
          console.error('La respuesta no contiene un array en `content`:', response);
        }
      } catch (error) {
        console.error('Error al obtener las sedes:', error);
      }
    };

    const loadTipoOficialia = async () => {
      try {
        const tipoOficialiaData = await fetchTipoOficialia(token);    
        if (Array.isArray(tipoOficialiaData)) {
          setTipoOficialias(tipoOficialiaData);
        } else {
          console.error('La respuesta no es un array:', tipoOficialiaData);
        }
      } catch (error) {
        console.error('Error al obtener los tipos de oficialia:', error);
      }
    };

    const resetForm = () => {
      setFormData({
        id: '',
        nombre: '',
        responsable: '',
        estado: '',
        sede: { 
          id: '' 
        },
        tipo: { 
          id: '' 
        }
      });
      setErrorMessages({});
    };

    const handleChange = (e) => {
      const { name, value } = e.target;
  
      if (name.startsWith('sede.')) {
        const fieldName = name.split('.')[1];
        setFormData(prevData => ({
          ...prevData,
          sede: { ...prevData.sede, [fieldName]: value }
        }));
      } else if (name.startsWith('tipo.')) {
        const fieldName = name.split('.')[1];
        setFormData(prevData => ({
          ...prevData,
          tipo: { ...prevData.tipo, [fieldName]: value }
        }));
      } else {
        setFormData(prevData => ({
          ...prevData,
          [name]: value
        }));
      }
  
      setErrorMessages(prevErrors => ({
        ...prevErrors,
        [name]: ''
      }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const rules = {
            nombre: { required: true },
            estado: { required: true },
        };

        const errors = validateFields(formData, rules);
        if (Object.keys(errors).length > 0) {
            setErrorMessages(errors);
            return;
        }

        let formDataToSubmit  = {
            ...formData,
            fechaEdita: new Date().toISOString(),
        };

        try {
            if (formData.id) {
                await updateOficialia(token, formDataToSubmit);
                showUpdateSnackbar('Registro actualizado con éxito', 'success');
            } else {
                await addOficialia(token, formDataToSubmit);
                showSnackbar('Registro guardado con éxito', 'success');
            }

            if (onAddOficialia) {
                onAddOficialia();
            }

            resetForm();
        } catch (error) {
            console.error('Error al guardar oficialia:', error);
            showSnackbar('¡Algo salió mal!', 'error');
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
                        {formData.id ? "Actualizar" : "Guardar"}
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
                    <FormControl fullWidth variant="outlined" error={!!errorMessages['tipo.id']}>
                      <InputLabel id="tipo-label">Tipo Oficialia</InputLabel>
                      <Select
                        labelId="tipo-label"
                        name="tipo.id"
                        value={formData.tipo.id}
                        onChange={handleChange}
                        label="Tipo Oficialia"
                        error={!!errorMessages['tipo.id']}
                      >
                        {tipos.map((tipo) => (
                          <MenuItem key={tipo.id} value={tipo.id}>{tipo.nombre}</MenuItem>
                        ))}
                      </Select>
                      {errorMessages['tipo.id'] && <FormHelperText>{errorMessages['tipo.id']}</FormHelperText>}
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <TextField
                        name="nombre"
                        label="Nombre de Oficialia *"
                        variant="outlined"
                        fullWidth
                        value={formData.nombre}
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
                        value={formData.responsable}
                        onChange={handleChange}
                        error={!!errorMessages.responsable}
                    />
                    {errorMessages.responsable && <FormHelperText error>{errorMessages.responsable}</FormHelperText>}
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined">
                      <FormControlLabel
                          control={
                              <Switch
                                  checked={formData.estado === "ACTIVE"}
                                  onChange={(event) => handleChange({
                                      target: {
                                          name: 'estado',
                                          value: event.target.checked ? 'ACTIVE' : 'INACTIVE'
                                      }
                                  })}
                                  color="primary"
                              />
                          }
                          label="Estado *"
                      />
                      {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined" error={!!errorMessages['sede.id']}>
                      <InputLabel id="sede-label">Sede</InputLabel>
                      <Select
                        labelId="sede-label"
                        name="sede.id"
                        value={formData.sede.id}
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