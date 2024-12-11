import { Grid, Tab, Tabs, Tooltip } from "@mui/material";
import InfoIcon from '@mui/icons-material/Info';
import Acciones from "../../../components/Acciones/Acciones";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import General from "./Tabs/General/General";
import Historico from "./Tabs/Historico";
import Documentos from "./Tabs/Documentos";
import Acuerdos from "./Tabs/Acuerdos";
import Audiencias from "./Tabs/Audiencias";
import { useItem } from "../../../components/ItemProvider/ItemContext";

const Asignado = () => {
    const { initialItem, setItem } = useItem();
    const location = useLocation();

    const item = location.state.item || {};  //USAR item PARA MAPEAR DATOS DEL SELECCIONADO
    const tabnav = location.state.tabnav || 0;
    const isConsulta = location.state.isConsulta || false;

    useEffect(() => {
        if (JSON.stringify(initialItem) !== JSON.stringify(item)) {
          setItem(item);
        }
      }, [item, initialItem, setItem]);

    const [tabvalue, setTabValue] = useState(tabnav);
    const navigate = useNavigate();

    const [general, setGeneral] = useState({
        expediente: "",
        tipoJuicio: "",
        tipoCausa: "",
        juezAsignado: "",
        fechaPresentacion: "",
        asunto: "",
        tipoProcedimiento: "",
        rubros: "",
        etapaProcesal: "",
        participantes: [],
        razonDevolucion: ""
    });

    const accion1 = () => {
        alert("Accion 1 lista");
    }

    const accion2 = () => {
        navigate('/api/bandeja/asignados');
    }

    //Cambio a tabs
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };    

    const toopTips = () => {

        if (tabvalue === 3) {

            return <>
                <Tooltip title="Audiencia: Acto procesal en el que las partes exponen sus argumentos ante el juez o tribunal para que este tome una decisión sobre el caso.">
                    <InfoIcon color="action" />
                </Tooltip>
            </>
        }
        else
            return null

    }

    return <>
        <Acciones accion1={accion1} accion2={accion2} toolTip={toopTips} isDisabled={isConsulta} />

        <Grid item xs={12} sx={{ marginBottom: 4 }}>
            <Tabs value={tabvalue} onChange={handleTabChange} variant="fullWidth">
                <Tab label="General" />
                <Tab label="Documentos" />
                <Tab label="Acuerdos" />
                <Tab label="Audiencias" />
                <Tab label="Histórico" />
            </Tabs>
        </Grid>

        {tabvalue === 0 && (<General item={item} general={general} setGeneral={setGeneral} isConsulta={isConsulta}/>)}

        {tabvalue === 1 && (<Documentos item={item} general={general} isConsulta={isConsulta}/>)}

        {tabvalue === 2 && (<Acuerdos item={item} general={general} isConsulta={isConsulta} />)}

        {tabvalue === 3 && (<Audiencias item={item} general={general} isConsulta={isConsulta} />)}

        {tabvalue === 4 && (<Historico item={item} general={general} isConsulta={isConsulta} />)}

    </>
}

export default Asignado;