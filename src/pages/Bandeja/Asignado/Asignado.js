import { Box, Divider, Grid, Tab, Tabs } from "@mui/material";
import Acciones from "../../../components/Acciones/Acciones";
import { useState } from "react";
import General from "./Tabs/General/General";
import Historico from "./Tabs/Historico";
import Documentos from "./Tabs/Documentos";
import Acuerdos from "./Tabs/Acuerdos";
import Audiencias from "./Tabs/Audiencias";

const Asignado = () => {
    const [tabvalue, setTabValue] = useState(0);

    //variables audiencias
    const [pageableAudiencias, setPageableAudiencias] = useState([]);
    const [pageAudiencias, setPageAudiencias] = useState(0);
    const [rowsPerPageAudiencias, setRowsPerPageAudiencias] = useState(25);
    const [audiencias, setAudiencias] = useState();

    const [data, setData] = useState({
        historico: {
            data: [
                { origen: "Oficialia comun", destino: "Oficialia Mayor", fechaEnvio: new Date().toISOString, fechaRecepcion: new Date().toISOString, conceptoEnvio: "Distribuir", conceptoRecepcion: "Distribuir", diasTermino: 1 }
            ]
        },
    })

    const loadAudiencias = async () => {
         //aqui se tiene que remplazaer estos valores estaticos por los que vengan del service que se tiene que crear.
         try {
            const audienciasData = {
                content: [
                    {  id:1, tipo: "Presentación de Pruebas", juez: "Raul Santos Lopez", lugar:"Privada del Juez", fecha:"28 de abril 2024", horario:"11:30:00", estatus:"Programada" },
                    {  id:2, tipo: "Presentación de Pruebas", juez: "Raul Santos Lopez", lugar:"Privada del Juez", fecha:"28 de abril 2024", horario:"11:30:00", estatus:"Programada"},
                    {  id:3, tipo: "Presentación de Pruebas", juez: "Raul Santos Lopez", lugar:"Privada del Juez", fecha:"27 de abril 2024", horario:"11:30:00", estatus:"Incomparecencia"},
                    {  id:4, tipo: "Audiencia Inicial", juez: "Raul Santos Lopez", lugar:"Sala 1", fecha:"26 de abril 2024", horario:"11:30:00", estatus:"Desahogada"},
                    {  id:5, tipo: "Audiencia Inicial", juez: "Raul Santos Lopez",  lugar:"Sala 1", fecha:"25 de abril 2024", horario:"11:30:00", estatus:"Desahogada"},
                    {  id:6, tipo: "Audiencia Inicial", juez: "Raul Santos Lopez",  lugar:"Sala 1", fecha:"24 de abril 2024", horario:"11:30:00", estatus:"Desahogada"},
                ],
                page: {
                    number: 0,
                    size: 25,
                    totalElements: 4,
                    totalPages: 1
                }
            }
            setAudiencias(audienciasData.content);
            setPageableAudiencias(audienciasData.page);
        } catch (error) {

        } finally {

        }
    }



    const accion1 = () => {
        alert("Accion 1 lista");
    }

    const accion2 = () => {
        alert("Accion 2 lista");
    }

    //Cambio a tabs
    const handleTabChange = (event, newValue) => {
        if(newValue == 3) { loadAudiencias() }
        setTabValue(newValue);
    };

    return <>
        <Acciones accion1={accion1}
            accion2={accion2} />
        <Box sx={{ marginTop: 2 }}>
            <Divider />
        </Box>
        <Grid item xs={12} sx={{ marginBottom: 4 }}>
            <Tabs value={tabvalue} onChange={handleTabChange} variant="fullWidth">
                <Tab label="General" />
                <Tab label="Documentos" />
                <Tab label="Acuerdos" />
                <Tab label="Audiencias" />
                <Tab label="Histórico" />
            </Tabs>
        </Grid>

        {tabvalue === 0 && (
            <General />
        )}

        {tabvalue === 1 && (
           
            <Documentos />
        )}

        {tabvalue === 2 && (
            <Acuerdos />
        )}

        {tabvalue === 3 && (
            <Audiencias 
            data={audiencias}
            loadAudiencias={loadAudiencias}
            pageable={ pageableAudiencias }
            page={ pageAudiencias }
            setPage={ setPageAudiencias  }
            rowsPerPage={ rowsPerPageAudiencias }
            setRowsPerPage={ setRowsPerPageAudiencias }
            />

        )}

        {tabvalue === 4 && (

            <Historico data={data.historico.data} />

        )}
    </>
}

export default Asignado;