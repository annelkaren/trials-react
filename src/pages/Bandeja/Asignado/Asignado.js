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
    //variables de acuerdos
    const [pageableAcuerdos, setPageableAcuerdos] = useState([]);
    const [pageAcuerdos, setPageAcuerdos] = useState(0);
    const [rowsPerPageAcuerdos, setRowsPerPageAcuerdos] = useState(25);
    const [acuerdos, setAcuerdos] = useState();

    //variables audiencias
    const [pageableAudiencias, setPageableAudiencias] = useState([]);
    const [pageAudiencias, setPageAudiencias] = useState(0);
    const [rowsPerPageAudiencias, setRowsPerPageAudiencias] = useState(25);
    const [audiencias, setAudiencias] = useState();


    //variables de documentos
    const [pageableDocumento, setPageableDocumento] = useState([]);
    const [pageDocumento, setPageDocumento] = useState(0);
    const [rowsPerPageDocumento, setRowsPerPageDocumento] = useState(25);
    const [documentos, setDocumentos] = useState();
    const [tipoDocumentos, setTipoDocumentos] = useState([
        { id:1, nombre:"General" },
        { id:2, nombre:"Promoción" },
        { id:3, nombre:"Amparo" },
        { id:4, nombre:"Pieza" },
        { id:5, nombre:"Oficio" },
        { id:6, nombre:"pieza" },
        { id:7, nombre:"Presentación de Demanda" }
    ]);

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

        },
        acuerdos:{
           
        }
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

    const loadAcuerdos = async () => {
         //aqui se tiene que remplazaer estos valores estaticos por los que vengan del service que se tiene que crear.
         try {
            const acuerdosData = {
                content: [
                    { id: 1, numeroAcuerdo:"3532312", fechaAcuerdo: "26 feb 2021", resumen: "Admisión", estatus: "Creado" },
                    { id: 2, numeroAcuerdo:"3532312", fechaAcuerdo: "26 feb 2021", resumen: "Admisión", estatus: "Publicado" },
                    { id: 3, numeroAcuerdo:"3532312", fechaAcuerdo: "26 feb 2021", resumen: "Admisión", estatus: "Publicado" },
                ],
                page: {
                    number: 0,
                    size: 25,
                    totalElements: 4,
                    totalPages: 1
                }
            }
            setAcuerdos(acuerdosData.content);
            setPageableAcuerdos(acuerdosData.page);
        } catch (error) {

        } finally {

        }
    }

    //carga datos tab Documentos:
    const loadDocumentos = async () => {
        //aqui se tiene que remplazaer estos valores estaticos por los que vengan del service que se tiene que crear.

        try {
            const documentosData = {
                content: [
                    { id: 1, origen: 'Oficialia Común', tipo: 'Promoción', identificador: '123456', fechaRecepcion: new Date().toISOString(), observaciones: 'Requerimiento' },
                    { id: 2, origen: 'Secretario', tipo: 'Amparo', identificador: '22456', fechaRecepcion: new Date().toISOString(), observaciones: 'Urgente' },
                    { id: 3, origen: 'Secretario', tipo: 'Pieza', identificador: '000122/2024/AM01', fechaRecepcion: new Date().toISOString(), observaciones: '' },
                    { id: 4, origen: 'Oficial Mayor', tipo: 'Oficio', identificador: '22156', fechaRecepcion: new Date().toISOString(), observaciones: 'Entrega directa' },
                    { id: 5, origen: 'Oficial Mayor', tipo: 'Pieza', identificador: '000122/2024/AC01', fechaRecepcion: new Date().toISOString(), observaciones: '' },
                    { id: 6, origen: 'Oficialia Común', tipo: 'Presentación de Demanda', identificador: '1123545', fechaRecepcion: new Date().toISOString(), observaciones: '' },
                ],
                page: {
                    number: 0,
                    size: 25,
                    totalElements: 4,
                    totalPages: 1
                }
            }
            setDocumentos(documentosData.content);
            setPageableDocumento(documentosData.page)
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
        if(newValue == 1){  loadDocumentos() }
        if(newValue == 2) { loadAcuerdos() }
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
            <General general={data.general} />
        )}

        {tabvalue === 1 && (
           
            <Documentos
                tipoDocumentoData={tipoDocumentos}
                loadTipoDocumentos={ loadDocumentos }
                documentosData={ documentos }
                pageable={ pageableDocumento }
                page={ pageDocumento }
                setPage={ setPageDocumento  }
                rowsPerPage={ rowsPerPageDocumento }
                setRowsPerPage={ setRowsPerPageDocumento }
            />
        )}

        {tabvalue === 2 && (
            <Acuerdos 
                data={acuerdos}
                loadAcuerdos={loadAcuerdos}
                pageable={ pageableAcuerdos }
                page={ pageAcuerdos }
                setPage={ setPageAcuerdos  }
                rowsPerPage={ rowsPerPageAcuerdos }
                setRowsPerPage={ setRowsPerPageAcuerdos }
            />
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