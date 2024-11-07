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
import { useLocation, useNavigate } from "react-router-dom";
import { fetchRubrosAutoComplete } from "./AcuerdoService";

const Acuerdo = () => {
    const location = useLocation();

    
    const [modalOpen, setModalOpen] = useState(false);
    const [errors, setErrors] = useState({});
    const { getToken } = useContext(keycloakConf);
    const { showSnackbar, showConfirmDialog } = useToastAlert();
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();
    const [errorMessages, setErrorMessages] = useState({});
    const navigate = useNavigate();
    const [tabvalue, setTabValue] = useState(0);
    const formatos = {
        'numeroExpediente': onlyNumbers,
        'anioExpediente': onlyNumbers,
        'asunto': onlyAlphaNumericSpace
    }
    const [tiposAcuerdos, setTiposAcuerdos] = useState([]);
    const [formdata, setFormData] = useState({
        general:{
            tipoAcuerdo:"",
            fechaResolucion:"",
            etapaProcesal:"",
            rubros:[],
            promocionesRelacionadas:[
                {id:1, nombre:"nombre 1", archivo:"archivo 1"},
                {id:2, nombre:"nombre 2", archivo:"archivo 2"},
                {id:3, nombre:"nombre 3", archivo:"archivo 3"}
            ],
            recomendaciones:["Requerimiento y prevención", "requerimiento 2"]
        },
        acuerdo: {
            tamanioPapel:"",
            textoEditor:"",
            acuerdoPublicado:""
        }
    });

    useEffect(() => {
        loadTipoAcuerdos();
        loadRubros();
    }, []);

    const loadTipoAcuerdos = async () => {
        let tipoAcuerdo = [];
        setTiposAcuerdos(tiposAcuerdos);
    }

    const loadRubros = async() => {
        const token = getToken();

        
        //let rubros = await fetchRubrosAutoComplete(token, 0, 20, item.id);
        //console.log(rubros);
        
    }

    const handlerSave = async () => {
        try {
            let dataSend = {

            }

            //let response = await generarFolio(getToken(), dataSend);
            //showAlertValidate('Oficio generado con éxito con el número ' + response, 'success', '¡Excelente!');
            //limpiarFormulario();
        } catch (error) {

        }
    };

    const validacionCampos = () => {
        let rules = {
            tipoOficio: { required: true },
            numeroExpediente: { required: formdata.tipoOficio === "jurisdiccional" },
            anioExpediente: { required: formdata.tipoOficio === "jurisdiccional" },
            institucionId: { required: true },
            asunto: { required: true },
            fechaEmision: { required: true }
        }

        let validationErrors = validateFields(formdata, rules, showAlertValidate);

        if (formdata.institucionId === "otra") {
            validationErrors.institucionId = "Seleccione una opción correcta"
        }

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
                        errorMessages={errorMessages}
                        tiposAcuerdos={tiposAcuerdos}
                    />
                )}

                {tabvalue === 1 && (
                    <AcuerdoTab 
                        formData={formdata}
                        handleInputChange={handleInputChange}
                        setFormData={setFormData}
                    />
                )}

            </Grid>
        </>
    )
}

export default Acuerdo;