import { Box, Divider, Grid, Tab, Tabs } from "@mui/material";
import Acciones from "../../components/Acciones/Acciones";
import { useState, useRef } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import General from "./Tabs/General";
import Asistencia from "./Tabs/Asistencia"
import DetallesPruebas from "./Tabs/DetallesPruebas"

const VistaAudienciaGeneral = () => {
    const location = useLocation();
    
    const  item  = location.state.item || {};  //USAR item PARA MAPEAR DATOS DEL SELECCIONADO
    const  isConsulta  = location.state.isConsulta || {};  //USAR item PARA MAPEAR DATOS DEL SELECCIONADO
    const  tabnav  = location.state.tabnav || 0;
    const generalRef = useRef();
    const [tabvalue, setTabValue] = useState(tabnav);
    const navigate = useNavigate();

    const handleActualizarAudiencia = async () => {
        if (generalRef.current) {
        await generalRef.current.handleActualizarAudiencia();
        }
    };
    
    const accion1 = () => {
        alert("Accion 1 lista");
    }

    const accion2 = () => {
        navigate('/api/bandeja/audiencias');
    }

    //Cambio a tabs
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    return <>
        <Acciones accion1={handleActualizarAudiencia} accion2={accion2} isDisabled={isConsulta} />
            
        <Grid item xs={12} sx={{ marginBottom: 4 }}>
            <Tabs value={tabvalue} onChange={handleTabChange} variant="fullWidth">
                <Tab label="General" />
                <Tab label="Asistencia" />
                <Tab label="Detalles pruebas" />
            </Tabs>
        </Grid>

            {tabvalue === 0 && (<General item={item} ref={generalRef} isConsulta={isConsulta} />)}

            {tabvalue === 1 && (<Asistencia item={ item } isConsulta={isConsulta} />)}

            {tabvalue === 2 && (<DetallesPruebas item={item} isConsulta={isConsulta} />)}

    </>
}

export default VistaAudienciaGeneral;