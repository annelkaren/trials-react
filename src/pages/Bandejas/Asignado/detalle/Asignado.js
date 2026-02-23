import { Grid, Tab, Tabs, Tooltip } from "@mui/material";
import InfoIcon from '@mui/icons-material/Info';
import Acciones from "../../../../components/Acciones/Acciones";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import General from "./Tabs/General/General";
import Historico from "./Tabs/Historico";
import Documentos from "./Tabs/Documentos";
import Acuerdos from "./Tabs/Acuerdos";
import Audiencias from "./Tabs/Audiencias";
import Breadcrumbs from "../../../../components/Breadcrumb/breadcrumbs";
import { useItem } from "../../../../components/ItemProvider/ItemContext";
import { isCentroTrabajo } from "shared/Util";

const EXPEDIENTE_VIEW_STORAGE_KEY = "expedienteViewMeta";

const readStoredViewMeta = () => {
    try {
        const raw = sessionStorage.getItem(EXPEDIENTE_VIEW_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (_error) {
        sessionStorage.removeItem(EXPEDIENTE_VIEW_STORAGE_KEY);
        return null;
    }
};

const persistViewMeta = (meta) => {
    sessionStorage.setItem(EXPEDIENTE_VIEW_STORAGE_KEY, JSON.stringify(meta));
};

const Asignado = () => {
    const location = useLocation();
    const { item, setItem } = useItem();
    const storedMeta = useMemo(readStoredViewMeta, []);
    const locationState = location.state || {};
    const locationItem = locationState.item;
    const locationCarpetaId = locationState.carpetaId;
    const [tabvalue, setTabValue] = useState(locationState?.tabnav ?? storedMeta?.tabnav ?? 0);
    const navigate = useNavigate();
    const isConsulta = locationState?.isConsulta ?? storedMeta?.isConsulta ?? false;
    const fromPath = locationState?.from ?? storedMeta?.from ?? "/api/bandeja/asignados";

    useEffect(() => {
        if (typeof locationItem === "object" && locationItem !== null) {
            setItem((prev) => ({ ...(prev || {}), ...locationItem }));
            return;
        }

        if ((typeof locationItem === "number" || typeof locationItem === "string") && !item?.carpetaId) {
            setItem((prev) => ({ ...(prev || {}), carpetaId: locationItem }));
            return;
        }

        if ((typeof locationCarpetaId === "number" || typeof locationCarpetaId === "string") && !item?.carpetaId) {
            setItem((prev) => ({ ...(prev || {}), carpetaId: locationCarpetaId }));
        }
    }, [locationItem, locationCarpetaId, setItem, item?.carpetaId]);

    useEffect(() => {
        if (typeof locationState?.tabnav === "number") {
            setTabValue(locationState.tabnav);
        }
    }, [locationState?.tabnav]);

    useEffect(() => {
        persistViewMeta({ tabnav: tabvalue, isConsulta, from: fromPath });
    }, [tabvalue, isConsulta, fromPath]);

    useEffect(() => {
        const hasLocationItem =
            (typeof locationItem === "object" && locationItem !== null && locationItem.carpetaId) ||
            typeof locationItem === "number" ||
            typeof locationItem === "string" ||
            typeof locationCarpetaId === "number" ||
            typeof locationCarpetaId === "string";

        if (!item?.carpetaId && !hasLocationItem) {
            navigate("/api/bandeja/asignados", { replace: true });
        }
    }, [item?.carpetaId, navigate, locationItem, locationCarpetaId]);

    const accion2 = () => {
        if (fromPath === "/api/bandeja/audiencias/vista") {
            navigate(fromPath, {
                state: {
                    item,
                    isTab: true,
                    isConsulta,
                    tabnav: 0,
                    from: "/api/bandeja/expediente"
                }
            });
            return;
        }

        navigate(fromPath);
    }

    useEffect(() => {
        if (!item) {
            return;
        }

        if (item.searchPieza) {
            setItem((prev) => ({ ...(prev || {}), searchPieza: false }));
        }

        return () => {
            if (item?.searchPieza) {
                setItem({});
            }
        };
    }, [item, setItem]);


    // Cambio de tab
    const handleTabChange = (event, newValue) => setTabValue(newValue);

    // Tooltips específicos para el tab
    const toolTips = () => {
        if (tabvalue === 3) {
            return (
                <Tooltip title="Audiencia: Acto procesal en el que las partes exponen sus argumentos ante el juez o tribunal para que este tome una decisión sobre el caso.">
                    <InfoIcon color="action" />
                </Tooltip>
            );
        }
        return null;
    };

    return (
        <>
            <Acciones accion2={accion2} toolTip={toolTips} isDisabled={isConsulta} isVisibleBtn1={false} />

            <Grid className="box-sombra">
                <Breadcrumbs istitulo="true" className="title2" />
                <Grid item xs={12} sx={{ marginBottom: 4 }}>
                    {!isCentroTrabajo("Oficialía Común de Partes") && (<>
                        <Tabs value={tabvalue} onChange={handleTabChange} variant="fullWidth">
                            <Tab label="General" className="tab-lowercase" />
                            <Tab label="Documentos" className="tab-lowercase" />
                            <Tab label="Acuerdos y sentencias" className="tab-lowercase" />
                            <Tab label="Audiencias" className="tab-lowercase" />
                            <Tab label="Histórico" className="tab-lowercase" />
                        </Tabs>
                    </>)}
                </Grid>

                {tabvalue === 0 && (<General isConsulta={isConsulta} />)}
                {tabvalue === 1 && (<Documentos isConsulta={isConsulta} />)}
                {tabvalue === 2 && (<Acuerdos isConsulta={isConsulta} />)}
                {tabvalue === 3 && (<Audiencias isConsulta={isConsulta} />)}
                {tabvalue === 4 && (<Historico />)}
            </Grid>

        </>
    );
};

export default Asignado;
