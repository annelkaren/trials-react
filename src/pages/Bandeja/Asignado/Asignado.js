import { Box, Divider, Grid, Tab, Tabs } from "@mui/material";
import Acciones from "../../../components/Acciones/Acciones";
import { useState } from "react";
import General from "./Tabs/General/General";
import Historico from "./Tabs/Historico";

const Asignado = () => {
    const [tabvalue, setTabValue] = useState(0);
    const [data, setData] = useState({
        general: {
            tipoProcedimiento: "PROCEDIMIENTOS ESPECIALES",
            tipoJuicio: "Oralidad Familiar (Alimentos)",
            tipoCausa: "Orden de aprensión",
            juezAsignado: "Juan Ramon Santos Ayala",
            fechaPresentacion: "26/12/2024 a las 9:10:00 horas.",
            tipoProcedimientos2: "Jornadas inhumanas, arrendamiento de habitaciones, determinación de anriguedad, pago de prima de antiguerdad, indeminización por caso de muerte.",
            asunto: "texto generico",
            etapaProcesal: "FASE DE AUDIENCIA DE JUICIO",
            tipoDemanda: "Laboral",
            participantes: [
                { tipo: "Actores", data: [{ id: 1, nombre: "Saul Santos Mendoza" }, { id: 2, nombre: "Miguel Lopez Sanchez" }] },
                { tipo: "Demandados", data: [] },
                { tipo: "Tercero Involucrado", data: [] }
            ]
        },
        historico: {
            data: [
                { origen: "Oficialia comun", destino: "Oficialia Mayor", fechaEnvio: new Date().toISOString, fechaRecepcion: new Date().toISOString, conceptoEnvio: "Distribuir", conceptoRecepcion: "Distribuir", diasTermino: 1 }
            ]
        }
    })

    const accion1 = () => {
        alert("Accion 1 lista");
    }

    const accion2 = () => {
        alert("Accion 2 lista");
    }

    //Cambio a tabs
    const handleTabChange = (event, newValue) => {

        setTabValue(newValue);
    };

    return <>
        <Acciones accion1={accion1}
            accion2={accion2} />
        <Box sx={{ marginTop: 2 }}>
            <Divider />
        </Box>
        <Grid item xs={12}>
            <Tabs value={tabvalue} onChange={handleTabChange} variant="fullWidth">
                <Tab label="General" />
                <Tab label="Documentos" />
                <Tab label="Acuerdos" />
                <Tab label="Audiencias" />
                <Tab label="Histórico" />
            </Tabs>
        </Grid>



        {tabvalue === 0 && (

            <General

                general={data.general}
            />

        )}



        {tabvalue === 1 && (
            <p>Documentos</p>
        )}

        {tabvalue === 2 && (
            <p>acuerdossss</p>
        )}

        {tabvalue === 3 && (
            <p>audienciasss</p>

        )}

        {tabvalue === 4 && (

            <Historico data={data.historico.data} />

        )}
    </>
}

export default Asignado;