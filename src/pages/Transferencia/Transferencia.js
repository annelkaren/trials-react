import React, { useEffect, useState, useContext } from 'react';
import KeycloakConf from '../../api/keycloakConf';

import { fetchAsignados } from '../BandejaAsignados/BandejaAsignadosService';

const Transferencia = () =>{
    const [expedientes, setExpedientes] = useState([]);
    const { getToken } = useContext(KeycloakConf);
    const [loading, setLoading] = useState(true);

    const loadExpedientes = async (personaEntregaId) =>{
        const token = getToken();

        try{
            const response = await fetchAsignados(token, personaEntregaId);
            setExpedientes(response)
        }catch(error){
            console.error(error);
        }
    }

    useEffect(()=>{
        loadExpedientes()
    },[getToken])


}

export default Transferencia