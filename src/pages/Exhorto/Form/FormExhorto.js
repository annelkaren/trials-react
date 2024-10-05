import React, { useState, useEffect, useContext} from "react";
import { Box, Button, Grid, TextField, Typography, Container, IconButton, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { Delete as DeleteIcon, AddCircleOutline as AddCircleOutlineIcon } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { ToastAlertValidation, useToastAlertValidation } from '../../../components/Alert/ToastAlertValidation/ToastAlertValidation.js';
import  SweetAlertSave  from "../../../components/Alert/SweetAlertSave/SweetAlertSave.js";
import { sendExhorto } from "../ExhortoService.js";
import KeycloakConf from '../../../api/keycloakConf'; 
import { getSello } from "../../Demanda/DemandaService.js";
import ConfirmationModal from '../../../components/Modal/ConfirmationModal';

function FormularioExhortos() {
    const { getToken } = useContext(KeycloakConf);
    const { showSnackbar } = useToastAlertValidation();
    const [formData, setFormData] = useState({
        tipoExhorto: '',
        procedencia: '',
        observaciones: '',
        anexos: []   
    });

    
    const [errors, setErrors] = useState({
      tipoExhorto: false,
      procedencia: false,
      observaciones: false
    });
  
    const [touched, setTouched] = useState({
        tipoExhorto: false,
        procedencia: false,
        observaciones: false
    });


    const [isEditAnexos, setIsEditAnexos] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);

    const [fechaHoraActual, setFechaHoraActual] = useState({ fecha: '', hora: '' });

    useEffect(() => {
      const obtenerFechaHora = () => {
          const ahora = new Date();
          const fecha = ahora.toLocaleDateString(); 
          const hora = ahora.toLocaleTimeString();  
          setFechaHoraActual({ fecha, hora });
      };

      obtenerFechaHora();
  }, []);

    const location = useLocation();
    const navigate = useNavigate();

    const tiposExhortos = ['Exhorto', 'Carta rogatoria', 'Despacho', 'Cooperación Judicial e Internacional', 'Oficio'];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
          ...formData,
          [name]: value,
        });
    };

    const validateForm = () => {
      let hasError = false;
      const newErrors = {
          tipoExhorto: !formData.tipoExhorto,
          procedencia: !formData.procedencia,
      };
  
      if (newErrors.tipoExhorto || newErrors.procedencia) {
          hasError = true;
      }
  
      setErrors(newErrors);
    
      if (hasError) {
          setTouched({
              tipoExhorto: true,
              procedencia: true,
              observaciones: true,
          });
  
          showSnackbar('Todos los campos deben ser completados.', 'error');
          return false; 
      }
  
      return true;
  };
  

  const handleButtonClick = async (e) => {
    e.preventDefault();
   
  
    const isValid = validateForm(); 
    if (!isValid) return; 
    
    setModalOpen(true);
    };

    
    const handleConfirm = async () => {
        try {
          const token = getToken(); 
          const response = await sendExhorto(token, formData);
      
          showSnackbar('Exhorto generado con éxito', 'success');
          navigate('/api/bandeja/entrada');
        } catch (error) {
          showSnackbar('Error al generar exhorto', 'error');
        } finally {
          setModalOpen(false);
        }
      };

    const handleSubmit = async () => {
      SweetAlertSave.showSuccess();
    };

    const handleAnexoChange = (index, value) => {
        const newAnexos = [...formData.anexos];
        newAnexos[index] = value;
        setFormData({ ...formData, anexos: newAnexos });
    };

    const handleAddAnexo = () => {
        setFormData({ ...formData, anexos: [...formData.anexos, ''] });
    };

    const handleRemoveAnexo = (index) => {
        const newAnexos = formData.anexos.filter((_, i) => i !== index);
        setFormData({ ...formData, anexos: newAnexos });
    };

    const isEditRoute = location.pathname === '/api/workflow/exhorto';

    const handleClose = async () => {
      const result = await SweetAlertSave.confirmClose();
      if (result.isConfirmed) {
          if (isEditRoute) {
              navigate('/api/bandeja/entrada');
          } else {
              navigate('/api/workflow/demanda');
          }
      }
    };
    
    const handleTipoExhortoChange = (event) => {
      setFormData({
        ...formData,
        tipoExhorto: event.target.value
      })
    }

    return (
        <Container maxWidth={false} sx={{ px: 4 }}>
           <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, pb: 1, borderBottom: '1px solid #e0e0e0'}}>
           <Box sx={{ display: 'flex', gap: 2 }}>
            
            <Button type="button" variant="contained" color="success" onClick={handleButtonClick}>
              Guardar
            </Button>

              <Button variant="contained" color="error" onClick={handleClose} sx={{ ml: 2 }}>
                Cerrar
              </Button>
              </Box>
              <Box sx={{ textAlign: 'right', fontSize: '13px', color: '#666', display: 'flex', gap: 2  }}>
                  <Typography variant="body1" sx={{ mr: 2 }}>Fecha: {fechaHoraActual.fecha}</Typography>
                  <Typography variant="body1" >Hora: {fechaHoraActual.hora}</Typography>
                 
              </Box>
          </Box>

          <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: 2 }}>
              <form onSubmit={handleSubmit}>
                  <Grid container spacing={2}>
                      <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" sx={{ minWidth: '150px' }}>Tipo </Typography>
      
                      <FormControl fullWidth>
                          <InputLabel>Tipo</InputLabel>
                          <Select value={formData.tipoExhorto} label="Tipo" onChange={handleTipoExhortoChange}>
                              {tiposExhortos.map((tipo) => (
                                  <MenuItem key={tipo} value={tipo} disabled={tipo !== 'Exhorto'}>
                                      {tipo}
                                  </MenuItem>
                              ))}
                              error={errors.procedencia && touched.procedencia}
                          </Select>
                          <Typography color="red" variant="caption" sx={{ display: errors.tipoExhorto && touched.tipoExhorto ? 'block' : 'none' }}>
                              *Campo requerido
                          </Typography>
                      </FormControl>
                      </Box>
                             
                      </Grid>
                      <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" sx={{ minWidth: '150px' }}>Procedencia</Typography>     
                      <TextField
                          fullWidth
                            label="Procedencia"
                            name="procedencia"
                            value={formData.procedencia}
                            onChange={handleChange}
                            placeholder="Procedencia"
                            error={errors.procedencia && touched.procedencia} 
                            helperText={errors.procedencia && touched.procedencia ? '*Campo requerido' : ''}
                            InputProps={{
                                style: {
                                    color: errors.procedencia && touched.procedencia ? 'red' : 'black'
                                }
                            }}
                        />
                        </Box>
                      </Grid>

                      <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" sx={{ minWidth: '150px' }}>Observaciones</Typography>  
                          <TextField
                              fullWidth
                              label="Observaciones"
                              name="observaciones"
                              value={formData.observaciones}
                              onChange={handleChange}
                              placeholder="Observaciones"
                          />
                        </Box>
                      </Grid>
                      
                   
                      <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" sx={{ minWidth: '150px' }}>Anexos</Typography>
                      <Box sx={{ flexGrow: 2 }}>
                          {formData.anexos.map((anexo, index) => (
                              <Grid container key={index} sx={{ mb: 1 }}>
                              <Grid item xs={11}>
                                      <TextField
                                          label={`Anexo ${index + 1}`}
                                          fullWidth
                                          value={anexo}
                                          onChange={(e) => handleAnexoChange(index, e.target.value)}
                                      />
                                  </Grid>
                                  <Grid item>
                                      <IconButton onClick={() => handleRemoveAnexo(index)} color="error">
                                          <DeleteIcon />
                                      </IconButton>
                                  </Grid>
                                  
                              </Grid>
                          ))}
                          </Box>
                          </Box>
                          <Grid item xs={12}>
                            <Grid container justifyContent="flex-end">
                                <Button
                                startIcon={<AddCircleOutlineIcon />}
                                variant="contained"
                                onClick={handleAddAnexo}
                                >
                                Agregar Anexo
                                </Button>
                            </Grid>
                            </Grid>
                      </Grid>
                      
                  </Grid>
              </form>
          </Box>
        <ConfirmationModal
            open={modalOpen && !isEditAnexos}
            onClose={() => setModalOpen(false)}
            onConfirm={handleConfirm}  // Aquí se llama la función de confirmación
            title="¿Generar exhorto?"
            message="Se generará un nuevo exhorto en el sistema."
            confirmationButton="Sí, generar"
            closeButton="No, cancelar"
        />
                </Container>

    );
}

export default FormularioExhortos;
