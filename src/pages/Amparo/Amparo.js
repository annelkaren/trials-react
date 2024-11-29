import React, { useEffect, useState, useContext } from "react";
import { Grid } from "@mui/material";
import { validateFields } from '../../components/Alert/ValidationRequired/validationRequired';
import keycloakConf from "../../api/keycloakConf";
import FormAmparo from "./Form/FormAmparo";
import FormExpedienteJuzgado from "../../layouts/FormExpedienteJuzgado/FormExpedienteJuzgado";
import { useToastAlert } from '../../components/Alert/ToastAlertSave/ToastAlertSave';
import { useToastAlertValidation } from '../../components/Alert/ToastAlertValidation/ToastAlertValidation';
import { fetchCarpetaActorDemandado } from '../../shared/services/CarpetaService';
import { fetchSalas } from '../../shared/services/JuzgadosService';
import { fetchTribunales } from '../../pages/Instituciones/institucionService';
import { fetchCatalogos } from "../../shared/services/CarpetaService";
import { fetchNumeroPieza } from "../../shared/services/CarpetaService";
import { fetchPersonaById } from "../Personas/PersonasService";
import { addAmparo, getCaratulaPieza } from '../../shared/services/DocumentoService';
import ConfirmationModal from "../../components/Modal/ConfirmationModal";
import { useLocation, useNavigate } from "react-router-dom";

export default function Amparo() {
  const { getToken } = useContext(keycloakConf);
  const [token, setToken] = useState({});
  const { showSnackbar } = useToastAlert();
  const { showSnackbar: showAlertValidate } = useToastAlertValidation();
  const [errorMessages, setErrorMessages] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [bandValidate, setBandValidate] = useState(false);
  const [tribunales, setTribunales] = useState([]);
  const [salas, setSalas] = useState([]);
  const [sentidoAmparo, setSentidoAmparo] = useState([]);
  const [sentidoImpugnacion, setSentidoImpugnacion] = useState([]);
  const location = useLocation();
  const { item } = location.state || {};
  const formDisabled = item && item.expediente ? true:false;

  const irAruta = '/api/bandeja/asignados';

  const [formData, setFormData] = useState({
    expediente: item?.expediente ? item.expediente.split("/")[0] : '',
    year: item?.expediente ? item.expediente.split("/")[1] : '',
    juzgado: null
  });

  const [carpeta, setCarpeta] = useState({
    idCarpeta: item?.carpetaId ? item.carpetaId:0,
    actor: '',
    demandado: ''
  });

  const [formAmparoData, setFormAmparoData] = useState({
    carpetaId: '',
    tipoAmparo: '',
    fechaPresentacion: '',
    impugnacion: null,
    sentidoAmparo: '',
    sentidoImpugnacion: '',
    quejoso: '',
    tribunalId: null,
    salaId: null
  })


  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        setToken(getToken());
      } catch (error) {
        console.error("Error al obtener el token:", error);
      }
      console.log(formDisabled)
    };

    obtenerDatos();
    loadTribunales();
    loadSalas();
    loadCatalogos();

    console.log(location.state);
    console.log(item? item.length:"" );
  }, [getToken]);

  useEffect(()=>{
    if(item && formData.expediente && formData.year && formData.juzgado && formData.juzgado.id && !carpeta.actor){
      searchCarpeta();
    }
  });

  const loadTribunales = async () => {
    const token = getToken();

    try {
      let tribunales = await fetchTribunales(token);
      setTribunales(tribunales);
    } catch (error) {
      console.log(error);
    }
  };

  const loadSalas = async () => {
    const token = getToken();

    try {
      let salas = await fetchSalas(token);
      setSalas(salas);
    } catch (error) {
      console.log(error);
    }
  }

  const loadCatalogos = async () => {
    const token = getToken();
    
    try {
      let sentidoAmparo = await fetchCatalogos(token, 'catalogoSentidoAmparo');
      setSentidoAmparo(sentidoAmparo);
    } catch (error) {
      console.log(error);
    }

    try {
      let sentidoImpugnacion = await fetchCatalogos(token, 'catalogoImpugnacionAmparo');
      setSentidoImpugnacion(sentidoImpugnacion);
    } catch (error) {
      console.log(error);
    }
  }

  const handleSubmitFEJ = async () => {
    if(bandValidate){
      const rules = {
        tipoAmparo: { required: true },
        fechaPresentacion: { required: true },
        impugnacion: { required: true },
        sentidoAmparo: { required: true },
        sentidoImpugnacion: {required: formAmparoData.impugnacion==='1'},
        tribunalId: {required: formAmparoData.tipoAmparo==='AD' },
        salaId: {required: formAmparoData.tipoAmparo==='AM' },
        quejoso: { required: true },
      };

      const errors = validateFields(formAmparoData, rules, showAlertValidate);
      if (Object.keys(errors).length > 0) {
        setErrorMessages(errors);
        return;
      }

      setErrorMessages({});

      setModalOpen(true)

    }else{
      const rules = {
        expediente: { required: true },
        year: { required: true },
        juzgado: { required: true },
      };
      const errors = validateFields(formData, rules, showAlertValidate);
      if (Object.keys(errors).length > 0) {
        setErrorMessages(errors);
        return;
      }
      setErrorMessages({});
      showSnackbar('Falta validar expediente, año y juzgado', 'error');
    }  

  };
  
  const handleValidateFEJ = (e) => {
    const rules = {
      expediente: { required: true },
      year: { required: true },
      juzgado: { required: true },
    };
    const errors = validateFields(formData, rules, showAlertValidate);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }
    searchCarpeta();
    setErrorMessages({});
  };

  const searchCarpeta = async () => {
    try {
      const data= {
        "numExpediente": formData.expediente,
        "year": Number(formData.year),
        "idJuzgado": formData.juzgado.id
      };
      const response = await fetchCarpetaActorDemandado(token, data);
      setCarpeta({
        idCarpeta: response.idCarpeta,
        actor: response.actor,
        demandado: response.demandado
      });

      setFormAmparoData(prevFormData => ({
        ...prevFormData,
        carpetaId: response.idCarpeta 
      }));

      setBandValidate(true);

    } catch (error) {
      setBandValidate(false);
      showSnackbar('No existe expediente relacionado con la información ingresada', 'error');
    }
  };

  const handleRadioTipoAmparo = async (data, setNumeroPieza) => {
    const token = getToken();

    try{
      let response = await fetchNumeroPieza(token, data);
      setNumeroPieza(response.numPieza);
    } catch(error){
      console.log(error);
    }
  }

  const clearFields = () => {
    setFormData({
      expediente: '',
      year: '',
      juzgado: null
    });

    setCarpeta({
      idCarpeta: 0,
      actor: '',
      demandado: ''
    });
    setBandValidate(false);
  }; 

  const handleConfirm = async () => {
    const token = await getToken();

    try {
      let documento = await addAmparo(token, formAmparoData);

      showSnackbar("Amparo generado con éxito", "success");

      const caratula = await getCaratulaPieza(token, documento.documentoId);

      var blob = new Blob([caratula], { type: "application/pdf" });
      let link = document.createElement("a");
      
      link.href = window.URL.createObjectURL(blob);
      link.target = "caratulaPieza.pdf";
      link.click();
      
      clearFields();
    } catch (error) {
      console.error("Error al guardar el Amparo.");
      showSnackbar("¡Algo salió mal!", "error");
    }

    setModalOpen(false);
  };

  return (
    <>
      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Generar amparo?"
        message="Se generará un nuevo amparo en el sistema, con la información proporcionada."
        confirmationButton="Sí, generar"
        closeButton="No, cancelar"
      />

      <Grid item xs={12} sm={6} md={6}>
        <FormExpedienteJuzgado 
          handleSubmit={handleSubmitFEJ}
          handleValidate={handleValidateFEJ}
          formData={formData}
          setFormData={setFormData}
          errorMessages={errorMessages}
          irAruta={irAruta}
          isDisabled={bandValidate}
        />
      </Grid>
      {bandValidate && (
        <FormAmparo 
          carpeta={carpeta}
          formAmparoData = {formAmparoData}
          setFormAmparoData = {setFormAmparoData}
          tribunales = {tribunales}
          salas = {salas}
          sentidoAmparo = {sentidoAmparo}
          sentidoImpugnacion = {sentidoImpugnacion}
          handleRadioTipoAmparo = {handleRadioTipoAmparo}
          errorMessages = {errorMessages}
        />
      )}
    </>
  
  );
}
