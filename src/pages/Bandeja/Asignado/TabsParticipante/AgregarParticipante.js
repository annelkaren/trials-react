import React, { useState, useEffect, useContext } from 'react';
import { Box, Button, Grid, Typography, Tabs, Tab, Divider } from '@mui/material';
import DatosGenerales from './DatosGenerales';
import DatosContacto from './DatosContacto';
import DatosEstadistica from './DatosEstadisticos';
import KeycloakConf from '../../../../api/keycloakConf';
import ConfirmationDialogGeneric from '../../../../components/Alert/ConfirmationDialog';
import { useNavigate } from 'react-router-dom'; 
import Acciones from '../../../../components/Acciones/Acciones';
import ConfirmationModal from '../../../../components/Modal/ConfirmationModal';
import { useToastAlertValidation } from '../../../../components/Alert/ToastAlertValidation/ToastAlertValidation';
import { addNewParticipant } from './Service/ParticipanteService';

const AgregarParticipante = () => {
    const [activeTab, setActiveTab] = useState(0);
    const navigate = useNavigate();  

    const { showSnackbar } = useToastAlertValidation(); 


    const initialParticipante = {
        datosGenerales: {
            tipo: [],
            nombre: '',
            pseudonimo: '',
            nacionalidad: '',
            rfc: '',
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
            idCarpeta: ''
        },

        datosContacto: {
            pais: "484",
            estado: '',
            municipio: '',
            codigoPostal: '',
            colonia: '',
            calle: '',
            numeroExterior: '',
            numeroInterior: '',
            tipoDomicilio: '',
            correoElectronico: '',
            telefono: '',
        },
        datosEstadistica: {
            escolaridad: '',
            paisNacimiento: "Estados Unidos Mexicanos",
            condicionMigratoria: '',
            lenguaExtranjeraDetalle: '',
            profesion: '',
            entidadNacimiento: '',
            lenguaIndigena: '',
            grupoVulnerable: '',
            recibePercepciones: '',
            dicapacidad: '',
            municipioNacimiento: '',
            sabeLeer: false,
            ingresosMensuales: '',
            frecuenciaIngreso: '',
            lugarTrabajo: '',
            hablaEspanol: false,
            senias: '',
            grupoEtnico: '',
            datosPrivados: false,
            detallesDependientes: '',
            tieneDependientes: '',
            documento: ''
        }
    };

    const [participante, setParticipante] = useState(initialParticipante);    
    
    const [modalOpen, setModalOpen] = useState(false);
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

    const handleClose = () => {
        navigate('/api/bandeja/asignados'); 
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
        setModalOpen(true);
    };

    
    const handleConfirm = async () => {
        setModalOpen(false); 
        try {
            const response = await addNewParticipant(token, participante);
            showSnackbar("Participante generado con éxito", "success");
            navigate('/api/bandeja/asignados');  
        } catch (error) {
            console.error("Error al guardar el participante:", error);
            showSnackbar("Hubo un error al generar el participante", "error");
        }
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
            <Acciones accion1={handleSubmit} accion2={handleCancelClick}/>         

            <ConfirmationDialogGeneric
                open={openDialog}  
                onClose={handleCloseDialog}
                onConfirm={handleClose}
                title={"Se perderán todos los datos ingresados"}
                message={"¿Desea cancelar?"}
                btnLeft={"No, continuar"}
                btnRight={"Sí. cancelar"}
            />
           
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

            <ConfirmationModal
                open={modalOpen} 
                onClose={() => setModalOpen(false)} 
                onConfirm={handleConfirm} 
                title="¿Guardar participante?"
                message="Se generará un nuevo registro"
                confirmationButton="Sí, generar"
                closeButton="No, cancelar"
            />
        </Grid>
    );
};

export default AgregarParticipante;
