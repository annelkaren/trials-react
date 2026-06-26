import { Grid, Tab, Tabs, Tooltip } from "@mui/material";
import InfoIcon from '@mui/icons-material/Info';
import Acciones from "@/components/Acciones/Acciones";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import General from "./Tabs/General/General";
import Historico from "./Tabs/Historico";
import Documentos from "./Tabs/Documentos";
import Acuerdos from "./Tabs/Acuerdos";
import Audiencias from "./Tabs/Audiencias";
import Breadcrumbs from "@/components/Breadcrumb/breadcrumbs";
import { useItem } from "@/components/ItemProvider/ItemContext";
import { isCentroTrabajo } from "@/shared/Util";

const EXPEDIENTE_VIEW_STORAGE_KEY = "expedienteViewMeta";

// Lee la metadata de navegación del expediente (tab, origen, modo consulta) para soportar refresh.
const readStoredViewMeta = () => {
    try {
        const raw = sessionStorage.getItem(EXPEDIENTE_VIEW_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (_error) {
        sessionStorage.removeItem(EXPEDIENTE_VIEW_STORAGE_KEY);
        return null;
    }
};

// Persiste metadata mínima de la vista; no guarda todo el expediente.
const persistViewMeta = (meta) => {
    sessionStorage.setItem(EXPEDIENTE_VIEW_STORAGE_KEY, JSON.stringify(meta));
};

const Asignado = () => {
    const location = useLocation();
    const { item, setItem } = useItem();
    const storedMeta = useMemo(() => readStoredViewMeta(), []);
    const hasLocationState = location.state !== undefined && location.state !== null;
    const locationState = location.state || {};
    const locationItem = locationState.item;
    const locationCarpetaId = locationState.carpetaId;
    const [tabvalue, setTabValue] = useState(
        hasLocationState ? (locationState?.tabnav ?? 0) : (storedMeta?.tabnav ?? 0)
    );
    const navigate = useNavigate();
    const isConsulta = hasLocationState
        ? Boolean(locationState?.isConsulta)
        : Boolean(storedMeta?.isConsulta ?? false);
    const fromPath = hasLocationState
        ? (locationState?.from ?? "/api/bandeja/asignados")
        : (storedMeta?.from ?? "/api/bandeja/asignados");

    // Normaliza el identificador de carpeta entrante para evitar ramificaciones repetidas.
    const incomingCarpetaId = useMemo(() => {
        if (typeof locationItem === "object" && locationItem !== null)
            return locationItem.carpetaId ?? locationItem.idCarpeta ?? null;

        if (typeof locationItem === "number" || typeof locationItem === "string")
            return locationItem;

        if (typeof locationCarpetaId === "number" || typeof locationCarpetaId === "string")
            return locationCarpetaId;

        return null;
    }, [locationItem, locationCarpetaId]);

    // Marca si la ruta trajo contexto suficiente para abrir expediente sin depender del hook.
    const hasIncomingContext = useMemo(() => {
        if (typeof locationItem === "object" && locationItem !== null)
            return Boolean(locationItem.carpetaId || locationItem.idCarpeta);

        return incomingCarpetaId !== null && incomingCarpetaId !== undefined;
    }, [locationItem, incomingCarpetaId]);

    // Sincroniza ItemContext con lo que llega por navegación:
    // 1) Si llega objeto, se fusiona para no perder datos previos útiles.
    // 2) Si llega solo id de carpeta, se hidrata mínimo para que los tabs carguen.
    useEffect(() => {
        if (typeof locationItem === "object" && locationItem !== null) {
            const newCarpetaId = locationItem.carpetaId ?? locationItem.idCarpeta;

            if (newCarpetaId && item?.carpetaId !== newCarpetaId) {
                setItem((prev) => ({ ...(prev || {}), ...locationItem }));
            }
            return;
        }

        if (incomingCarpetaId && item?.carpetaId !== incomingCarpetaId) {
            setItem((prev) => ({ ...(prev || {}), carpetaId: incomingCarpetaId }));
        }
    }, [locationItem, incomingCarpetaId, setItem, item?.carpetaId]);

    // Permite reposicionar tab cuando se navega al mismo componente con otro tab por state.
    useEffect(() => {
        if (typeof locationState?.tabnav === "number")
            setTabValue(locationState.tabnav);
    }, [locationState?.tabnav]);

    // Guarda el estado de vista actual para recuperar contexto tras refresh.
    useEffect(() => {
        persistViewMeta({ tabnav: tabvalue, isConsulta, from: fromPath });
    }, [tabvalue, isConsulta, fromPath]);

    // Si no hay item en contexto ni información entrante de ruta, redirige a la bandeja origen.
    useEffect(() => {
        if (!item?.carpetaId && !hasIncomingContext) {
            navigate("/api/bandeja/asignados", { replace: true });
        }
    }, [item?.carpetaId, hasIncomingContext, navigate]);

    // Acción del botón Cerrar:
    // - Caso especial: si vino de vista de audiencia, se regresa con state mínimo requerido.
    // - Caso normal: vuelve al origen registrado.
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

    // Limpia solo la bandera transitoria searchPieza para no mutar directamente el objeto del contexto.
    useEffect(() => {
        if (!item?.searchPieza)
            return;

        setItem((prev) => ({ ...(prev || {}), searchPieza: false }));
    }, [item?.searchPieza, setItem]);

    // Cambia tab activo de la vista de expediente.
    const handleTabChange = (event, newValue) => setTabValue(newValue);

    // Tooltip contextual: solo se muestra cuando el tab activo es Audiencias.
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
                <Breadcrumbs mode="title" className="title2" />
                <Grid size={{ xs: 12 }} sx={{ marginBottom: 4 }}>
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
