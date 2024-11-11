import { useContext, useEffect, useState } from "react";
import keycloakConf from "../../../../../api/keycloakConf";
import Acciones from "../../../../../components/Acciones/Acciones";
import { useToastAlert } from "../../../../../components/Alert/ToastAlertSave/ToastAlertSave";
import { useToastAlertValidation } from "../../../../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import { validateFields } from "../../../../../components/Alert/ValidationRequired/validationRequired";
import { onlyAlphaNumericSpace, onlyNumbers } from "../../../../../components/Caracteres/caracteresEspeciales";
import { Box, Divider, Grid, Tab, Tabs } from "@mui/material";
import General from "./Tabs/General";
import AcuerdoTab from "./Tabs/AcuerdoTab";
import { useNavigate, useLocation } from "react-router-dom";
import { crearAcuerdo, fetchEtapasProcesaes, fetchPromocionesCarpeta, fetchRubrosAutoComplete, fetchTipoAcuerdos } from "./AcuerdoService";

const Acuerdo = () => {

    const { getToken } = useContext(keycloakConf);
    const location  = useLocation();
    const { item2 } = location.state || {};
    console.log(item2);
    
    
    const [errors, setErrors] = useState({});
    const tipoJuicio = 100; //debe de enviarse desde el grid
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();
    const [etapasProcesales, setEtapasProcesales] = useState([]);
    const [tiposAcuerdos, setTiposAcuerdos] = useState([]);
    const [promociones, setPromociones] = useState([]);
    const [rubros, setRubros] = useState([]);
    const navigate = useNavigate();
    const [tabvalue, setTabValue] = useState(0);
    const formatos = {
        'numeroExpediente': onlyNumbers,
        'anioExpediente': onlyNumbers,
        'asunto': onlyAlphaNumericSpace
    }
    const [formdata, setFormData] = useState({
        general:{
            tipoAcuerdo:"",
            fechaResolucion:"",
            etapaProcesal:"",
            rubros:[],
            promocionesRelacionadas:[],
            recomendaciones:["Requerimiento y prevención", "requerimiento 2"]
        },
        acuerdo: {
            tamanioPapel:"",
            textoEditor:"",
            acuerdoPublicado:""
        }
    });

    useEffect(() => {
        loadEtapasProcesales();
        loadRubros();
        loadTipoAcuerdos();
        loadPromociones();
        console.log(item2)
    }, [])

    const loadEtapasProcesales = async () => {
        const token = getToken();
        try {
            let etapasProcesales = await fetchEtapasProcesaes(token, tipoJuicio);
            setEtapasProcesales(etapasProcesales);
        } catch (error) {
            console.log(error);
        }
    }

    const loadRubros = async (query = "") => {
        const token = getToken();
        try {
            let rubros = await fetchRubrosAutoComplete(token, 0, 200, 51, query); //sustituir 51 por el id principal
            setRubros(rubros.content);
        } catch (error) {
            console.log("Ha ocurrido un error: ", error);
        }
    }

    const loadTipoAcuerdos = async () => {
        const token = getToken();
        try {
            let rubros = await fetchTipoAcuerdos(token, 51); //sustituir 51 por el id principal
            setTiposAcuerdos(rubros);
        } catch (error) {
            console.log("Ha ocurrido un error: ", error);

        }
    }

    const loadPromociones = async () => {
        const token = getToken();
        try {
            let promociones = await fetchPromocionesCarpeta(token, 51); //sustituir 51 por el id principal
            setPromociones(promociones);
        } catch (error) {
            console.log("Ha ocurrido un error: ", error);

        }
    }

    const handlerSave = async () => {
        try {
            const dataSend = {
                carpetaId: 51, // cambiar por el id correspondiente
                documentoId: 51, // cambiar por el id correspondiente.
                tipoAcuerdo: formdata.general.tipoAcuerdo,
                fechaResolucion: formdata.general.fechaResolucion,
                etapaProcesal: formdata.general.etapaProcesal,
                rubros: formdata.general.rubros,
                promocionesRelacionadas: formdata.general.promocionesRelacionadas,
                tamanioPapel: formdata.acuerdo.tamanioPapel,
                textoEditor: formdata.acuerdo.textoEditor,
            }

            console.log(dataSend);
            

            let response = await crearAcuerdo(getToken(), dataSend);
            console.log(response);
            
            showAlertValidate('Acuerdo generado con éxito ', 'success', '¡Excelente!');
            
        } catch (error) {

        }
    };

    const validacionCampos = () => {
        handlerSave();
        return;
        let rules = {
            "general.tipoAcuerdo": { required: true },
            "general.fechaResolucion": { required: true },
            "general.etapaProcesal": { required: true },
            "general.rubros": { required: true },
            "acuerdo.tamanioPapel": { required: true },
            "acuerdo.textoEditor": { required: true }
        }

        let validationErrors = validateFields(formdata, rules, showAlertValidate);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length === 0) {
            handlerSave();
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Verificar si el campo es uno que necesita la función de limpieza
        const caracterValue = (formatos[name] || ((val) => val))(value);

        // Dividir el name para saber en qué parte del objeto anidado debe ir el valor
        const nameParts = name.split('.');  // Dividimos por el punto: ["general", "acuerdo"]

        setFormData((prevState) => {
            let newFormData = { ...prevState };  // Clonamos el estado actual

            // Navegamos hasta el nivel correcto del objeto anidado
            let currentLevel = newFormData;
            for (let i = 0; i < nameParts.length - 1; i++) {
                currentLevel = currentLevel[nameParts[i]];
            }

            // Actualizamos el campo correcto
            currentLevel[nameParts[nameParts.length - 1]] = caracterValue;

            return newFormData;
        });

    };

    const handleTabChange = (event, tabnewValue) => {
        setTabValue(tabnewValue);
    }

    return (
        <>
            <Acciones accion1={validacionCampos} accion2={() =>  { navigate("/api/bandeja/expediente") } } />
            <Box sx={{ marginTop: 2, marginBottom: 4 }}>
                <Divider />
            </Box>
            <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={8}>
                    <Tabs value={tabvalue} onChange={handleTabChange}>
                        <Tab label="General" />
                        <Tab label="Acuerdo" />
                    </Tabs>
                </Grid>
                <Grid item xs={4}></Grid>

                {tabvalue === 0 && (
                    <General
                        formData={formdata} 
                        setFormData={setFormData}
                        handleInputChange={handleInputChange}
                        errors={errors}
                        etapasProcesales={etapasProcesales}
                        tiposAcuerdos={tiposAcuerdos}
                        promociones={promociones}
                        rubros={rubros}
                    />
                )}

                {tabvalue === 1 && (
                    <AcuerdoTab 
                        formData={formdata}
                        handleInputChange={handleInputChange}
                        setFormData={setFormData}
                        errors={errors}
                    />
                )}

            </Grid>
        </>
    )
}

export default Acuerdo;