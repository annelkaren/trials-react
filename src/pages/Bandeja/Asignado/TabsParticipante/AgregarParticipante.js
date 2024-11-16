import React, { useState, useEffect, useContext } from 'react';
import { Box, Button, Grid, Typography, Tabs, Tab, Divider } from '@mui/material';
import DatosGenerales from './DatosGenerales';
import DatosContacto from './DatosContacto';
import DatosEstadistica from './DatosEstadisticos';
import KeycloakConf from '../../../../api/keycloakConf';
import ConfirmationDialogGeneric from '../../../../components/Alert/ConfirmationDialog';
import { useNavigate } from 'react-router-dom'; // Importa useNavigate


const AgregarParticipante = () => {
    const [activeTab, setActiveTab] = useState(0);
    const navigate = useNavigate();  
    
    const initialParticipante = {
        datosGenerales: {
            tipo: [],
            nombre: '',
            pseudonimo: '',
            nacionalidad: '',
            rfc: '',
            rol: '',
            apellidoPaterno: '',
            sexo: '',
            edad: '',
            curp: '',
            tipoPersona: '',
            apellidoMaterno: '',
            fechaNacimiento: '',
            estadoCivil: '',
            razonSocial: '',
            cedula: '',
            tipoDefensor: '',
            adscripcion: '',
            enRepresentacion: '',
            genero: ''
        },
        datosContacto: {
            pais: '',
            estado: '',
            municipio: '',
            codigoPostal: '',
            colonia: '',
            calle: '',
            numeroExterior: '',
            numeroInterior: '',
            domicilio: '',
            tipoDomicilio: '',
            correo: '',
            telefono: '',
        },
        datosEstadistica: {
            escolaridad: '',
            paisNacimiento: '',
            condicionMigratoria: '',
            lenguaExtranjeraDetalle: '',
            profesion: '',
            entidadNacimiento: '',
            lenguaIndigena: '',
            grupoVulnerable: '',
            recibePercepciones: '',
            dicapacidad: '',
            municipioNacimiento: '',
            sabeLeer: '',
            ingresosMensuales: '',
            frecuenciaIngreso: '',
            lugarTrabajo: '',
            hablaEspanol: false,
            senias: '',
            grupoEtnico: '',
            datosPrivados: '',
            detallesDependientes: '',
            tieneDependientes: '',
            estado: ''
        }
    };

    const [participante, setParticipante] = useState(initialParticipante);    
    
    const [openDialog, setOpenDialog] = useState(false);
    const { getToken } = useContext(KeycloakConf);
    const token = getToken(); 
  
    const [currentDateTime, setCurrentDateTime] = useState({
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
    });

    const handleChange = (event, newValue) => {
        setActiveTab(newValue);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false); 
    };

    const handleTipoChange = (newTipo) => {
        setParticipante({
            ...initialParticipante,
            datosGenerales: {
                ...initialParticipante.datosGenerales,
                tipo: [newTipo], 
            }
        });
    };

    const handleCancelClick = () => {
        setOpenDialog(true); 
    };

    const onInputChange = (section, name, value) => {
        setParticipante((prevData) => {
            if (prevData[section][name] === (value || "")) {
                return prevData;
            }
            return {
                ...prevData,
                [section]: {
                    ...prevData[section],
                    [name]: value || ""
                }
            };
        });
    };

    const handleFechaNacimientoChange = (e) => {
        const fechaNacimiento = e.target.value;
        const edad = calculateAge(fechaNacimiento);
        setParticipante(prevData => ({
            ...prevData,
            datosGenerales: {
                ...prevData.datosGenerales,
                fechaNacimiento,
                edad
            }
        }));
    };

    const calculateAge = (fechaNacimiento) => {
        const birthDate = new Date(fechaNacimiento);
        const currentDate = new Date();
        let age = currentDate.getFullYear() - birthDate.getFullYear();
        const month = currentDate.getMonth();
        if (month < birthDate.getMonth() || (month === birthDate.getMonth() && currentDate.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const handleSubmit = () => {
      if(participante != null){
        alert("Datos guardados correctamente.");
      }
    };

    
    const handleConfirm = () => {
        navigate('/api/bandeja/asignados');
        setOpenDialog(false);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentDateTime({
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString(),
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);    

    return (
        <Grid container spacing={2} alignItems="center" sx={{ width: '100%' }}>
            <Grid item xs={12} sm={6} md={6}>
                <Button type="button" variant="contained" onClick={handleSubmit} className="button-save">
                    Guardar
                </Button>
                <Button
                    type="button"
                    variant="contained"
                    className="button-close"
                    onClick={handleCancelClick}
                    style={{ marginLeft: '10px' }}
                >
                    Cerrar
                </Button>
                <ConfirmationDialogGeneric
                    open={openDialog}  
                    onClose={handleCloseDialog}
                    onConfirm={handleConfirm}
                    title={"Se perderán todos los dtos ingresados"}
                    message={"¿Desea cancelar?"}
                    btnLeft={"No, continuar"}
                    btnRight={"Sí. cancelar"}
                />
            </Grid>
            <Grid item xs={12} sm={6} md={6} container justifyContent="flex-end">
                <Typography variant="body1">
                    Fecha: {currentDateTime.date} | Hora: {currentDateTime.time}
                </Typography>
            </Grid>
            <Grid item xs={12} sx={{ width: '100%' }}>
                <Divider sx={{ width: '100%' }} />
            </Grid>          
           
            <Box sx={{ mt: 2, width: '100%' }}>
                <Tabs value={activeTab} onChange={handleChange}>
                    <Tab label="General" />
                    <Tab label="Datos de Contacto" />
                    <Tab label="Datos de Estadística" />
                </Tabs>
                {activeTab === 0 && (
                    <DatosGenerales token={token}
                        participante={participante.datosGenerales}
                        onInputChange={(name, value) => {
                            onInputChange("datosGenerales", name, value);
                            if (name === 'tipo') {
                                setParticipante(prevData => ({
                                    ...prevData,
                                    datosGenerales: {
                                        ...prevData.datosGenerales,
                                        tipo: value
                                    }
                                }));
                            }
                        }}
                        handleFechaNacimientoChange={handleFechaNacimientoChange}
                        handleTipoChange={handleTipoChange} 
                    />
                )}
                {activeTab === 1 && (
                    <DatosContacto token={token}
                        participante={participante.datosContacto}
                        onInputChange={(name, value) => onInputChange("datosContacto", name, value)}
                        tipoSeleccionado={participante.datosGenerales.tipo}
                        tipoPersona={participante.datosGenerales.tipoPersona}
                    />
                )}
                {activeTab === 2 && (
                    <DatosEstadistica token={token}
                        participante={participante.datosEstadistica}
                        onInputChange={(name, value) => onInputChange("datosEstadistica", name, value)}
                        tipoSeleccionado={participante.datosGenerales.tipo}
                        tipoPersona={participante.datosGenerales.tipoPersona}
                    />
                )}
            </Box>
        </Grid>
    );
};

export default AgregarParticipante;
