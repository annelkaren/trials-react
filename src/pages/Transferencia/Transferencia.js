import React, { useEffect, useState, useContext } from 'react';
import {
  Box,
  Grid,
  Button,
  Divider
} from "@mui/material";
import KeycloakConf from '../../api/keycloakConf';
import FormTransferencia from './Form/FormTransferencia';
import SearchInput from '../../components/Search/SearchInput';
import { fetchAsignados } from '../BandejaAsignados/BandejaAsignadosService';
import { fetchPersonalTurnado } from '../../shared/services/PersonasService';
import { fetchTransferencia } from './TransferenciaService';

const Transferencia = () =>{
    const [expedientes, setExpedientes] = useState([]);
    const { getToken } = useContext(KeycloakConf);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState([]);
    const [personalTurnadoOptions, setPersonalTurnadoOptions] = useState([]);
    const [personaEntrega, setPersonaEntrega] = useState({
        id: '',
        nombre: '',
        puesto: ''
        })
    const [error, setError] = useState([]);
    const [transferencia, setTransferencia] = useState([]);

    const loadExpedientes = async (personaEntregaId) =>{
        const token = getToken();

        try{
            const response = await fetchAsignados(token, personaEntregaId);
            setExpedientes(response)
        }catch(error){
            console.error(error);
        }
    };

    const loadRegistroTransferencia = async () => {
        const token = getToken();

        try{
            const response = await fetchTransferencia(token);
            setTransferencia(response);
        }catch(error){
            console.error(error);
        }
    }


    const handleCancel = () =>{

    };

    useEffect(()=>{
        const loadPersonalJuzgado = async () => {
            const token = getToken();
    
            try{
                const response = await fetchPersonalTurnado(token);

                console.log(response);
                setPersonalTurnadoOptions(response);
            }catch(error){
                setError((prevData)=>({
                    ...prevData,
                    personal: 'Error al obtener el personal del Juzgado'
                }));
            }
        };

        loadExpedientes();
        loadPersonalJuzgado();
        loadRegistroTransferencia();
    },[getToken])

    return(
        <div>
            <Grid container spacing={2} alignItems="center">
            {/* Botón de cerrar */}
                <Grid item xs={12} sm={4} md={2}>
                    <Button
                    className="button-close"
                    variant="contained"
                    color="error"
                    onClick={handleCancel}
                    sx={{ marginLeft: '10px' }}
                    >
                    Cerrar
                    </Button>
                </Grid>

                {/* Campo de búsqueda */}
                <Grid item xs={12} sm={8} md={4}>
                    <SearchInput
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar..."
                    ariaLabel="Campo de búsqueda"
                    tooltipTitle="Escriba para buscar"
                    onKeyDown={(e) => e.key === "Enter"}
                    />
                </Grid>
            </Grid>

            <Box sx={{ marginTop: 2, marginBottom: 3 }}>
                <Divider />
            </Box>

            <FormTransferencia 
            personalTurnadoOptions = {personalTurnadoOptions}  
            personaEntrega = {personaEntrega}
            />
        </div>
        
        
    );

}

export default Transferencia