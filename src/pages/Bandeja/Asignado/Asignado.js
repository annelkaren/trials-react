import { Box, Divider, Grid, Tab, Tabs } from "@mui/material";
import Acciones from "../../../components/Acciones/Acciones";
import { useState } from "react";
import General from "./Tabs/General/General";
import Historico from "./Tabs/Historico";

const Asignado = () => {
    const [tabvalue, setTabValue] = useState(0);
    const [pageableDocumento, setPageableDocumento] = useState([]);
    const [pageDocumento, setPageDocumento] = useState(0);
    const [rowsPerPageDocumento, setRowsPerPageDocumento] = useState(25);
  
    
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
        },
        documento: {

        }
    })

    //carga datos tab Documentos:
    const loadDocumentos = async () => {
        //aqui se tiene que remplazaer estos valores estaticos por los que vengan del service que se tiene que crear.
        
        try{
            const documentosData =  {
                content: [
                    {id: 1, origen: 'Oficialia Común', tipo: 'Promoción', identificador: '123456', fechaRecepcion: new Date().toISOString, observaciones: 'Requerimiento' },
                    {id: 2, origen: 'Secretario', tipo: 'Amparo', identificador: '22456', fechaRecepcion: new Date().toISOString, observaciones: 'Urgente' },
                    {id: 3, origen: 'Secretario', tipo: 'Pieza', identificador: '000122/2024/AM01', fechaRecepcion: new Date().toISOString, observaciones: '' },
                    {id: 4, origen: 'Oficial Mayor', tipo: 'Oficio', identificador: '22156', fechaRecepcion: new Date().toISOString, observaciones: 'Entrega directa' },
                    {id: 5, origen: 'Oficial Mayor', tipo: 'Pieza', identificador: '000122/2024/AC01', fechaRecepcion: new Date().toISOString, observaciones: '' },
                    {id: 6, origen: 'Oficialia Común', tipo: 'Presentación de Demanda', identificador: '1123545', fechaRecepcion: new Date().toISOString, observaciones: '' },
                ],
                page:{
                    number: 0,
                    size: 25, 
                    totalElements: 4, 
                    totalPages: 1
                }

            setDocumentos(documentos)
            }  
        }catch(error) {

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