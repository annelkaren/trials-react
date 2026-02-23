import { Grid, Tab, Tabs } from "@mui/material";
import Acciones from "../../../components/Acciones/Acciones";
import { useState, useRef } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import General from "./Tabs/General";
import Asistencia from "./Tabs/Asistencia";
import DetallesPruebas from "./Tabs/DetallesPruebas";
import { useItem } from "../../../components/ItemProvider/ItemContext";

const VistaAudienciaGeneral = () => {
    const { item } = useItem();
    const location = useLocation();
    const locationState = location.state || {};
    const itemFromLocation = locationState?.item;
    const hasLocationAudiencia = Boolean(itemFromLocation?.id);
    const itemToUse = hasLocationAudiencia ? itemFromLocation : (item || {});
    
    const isConsulta = locationState?.isConsulta ?? false;
    const tabnav = locationState?.tabnav ?? 0;
    const isTab = locationState?.isTab ?? false;
    const returnFrom = locationState?.from || location.pathname;
    const generalRef = useRef();
    const [tabvalue, setTabValue] = useState(tabnav);
    const navigate = useNavigate();


    const isDetallesPruebasVisible = () => {
        const tipoJuicio = itemToUse.tipoJuicio?.toLowerCase() || "";
        return tipoJuicio.includes("mercantil") && tipoJuicio.includes("oral");
    };
    
    const handleActualizarAudiencia = async () => {
        if (generalRef.current) {
            await generalRef.current.handleActualizarAudiencia();
        }
    };
    
    const accion1 = () => {
        alert("Accion 1 lista");
    };

    const accion2 = () => {
        isTab
            ? navigate('/api/bandeja/expediente', {
                state: {
                    carpetaId: itemToUse?.carpetaId || itemToUse?.idCarpeta,
                    tabnav: 3,
                    from: returnFrom
                }
            })
            : navigate('/api/bandeja/audiencias');
    };

    // Cambio a tabs
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    return (
        <>
            <Acciones accion1={handleActualizarAudiencia} accion2={accion2} isDisabled={isConsulta} />
            <Grid className="box-sombra">
                <Grid item xs={12} sx={{ marginBottom: 4 }}>
                    <Tabs value={tabvalue} onChange={handleTabChange} variant="fullWidth">
                        <Tab label="General" />
                        <Tab label="Asistencia" />
                        {/* Solo se muestra la pestaña de Detalles Pruebas si isDetallesPruebasVisible es verdadero */}
                        {isDetallesPruebasVisible() && <Tab label="Detalles pruebas" />}
                    </Tabs>
                </Grid>

                {tabvalue === 0 && (
                    <General
                        item={itemToUse}
                        ref={generalRef}
                        isConsulta={isConsulta}
                        isTabF={isTab}
                        itemToUse={itemToUse}
                    />
                )}

                {tabvalue === 1 && (
                    <Asistencia item={itemToUse} isConsulta={isConsulta} />
                )}

                {tabvalue === 2 && (
                    <DetallesPruebas
                        item={itemToUse}
                        isConsulta={isConsulta}
                        ref={generalRef}
                    />
                )}
            </Grid>
        </>
    );
};

export default VistaAudienciaGeneral;
