import React, { useEffect, useState, useContext } from "react";
import { Grid } from "@mui/material";
import { validateFields } from '../../components/Alert/ValidationRequired/validationRequired';
import keycloakConf from "../../api/keycloakConf";
import FormPromocion from "./Form/FormPromocion";
import FormExpedienteJuzgado from "../../layouts/FormExpedienteJuzgado/FormExpedienteJuzgado";
import { useToastAlert } from '../../components/Alert/ToastAlertSave/ToastAlertSave';
import { useToastAlertValidation } from '../../components/Alert/ToastAlertValidation/ToastAlertValidation';
import { fetchCarpetaActorDemandado } from '../../shared/services/CarpetaService';
import ConfirmationModal from "../../components/Modal/ConfirmationModal";


export default function Promocion() {
  const { getToken } = useContext(keycloakConf);
  const [token, setToken] = useState({});
  const { showSnackbar } = useToastAlert();
  const { showSnackbar: showAlertValidate } = useToastAlertValidation();
  const [errorMessages, setErrorMessages] = useState({});
  const [tipoPromocion, setTipoPromocion] = useState({tipoPromocion: ''});
  const [modalOpen, setModalOpen] = useState(false);
  const [bandValidate, setBandValidate] = useState(false);

  const [formData, setFormData] = useState({
    expediente: '',
    año: '',
    juzgado: null
  });

  const [carpeta, setCarpeta] = useState({
    idCarpeta: 0,
    actor: '',
    demandado: ''
  });


  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        setToken(getToken());
      } catch (error) {
        console.error("Error al obtener el token:", error);
      }
    };

    obtenerDatos();
  }, [getToken]);


  const handleSubmitFEJ = async () => {
    if(bandValidate){
      const rules = {
        tipoPromocion: { required: true }
      };
      const errors = validateFields(tipoPromocion, rules, showAlertValidate);
      if (Object.keys(errors).length > 0) {
        setErrorMessages(errors);
        return;
      }

      setErrorMessages({});

    }else{
      const rules = {
        expediente: { required: true },
        año: { required: true },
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

    setModalOpen(true)
  };
  
  const handleValidateFEJ = (e) => {
    const rules = {
      expediente: { required: true },
      año: { required: true },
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
        "year": Number(formData.año),
        "idJuzgado": formData.juzgado.id
      };
      const response = await fetchCarpetaActorDemandado(token, data);
      setCarpeta({
        idCarpeta: response.idCarpeta,
        actor: response.actor,
        demandado: response.demandado
      });

      setBandValidate(true);

    } catch (error) {
      setBandValidate(false);
      showSnackbar('No existe expediente relacionado con la información ingresada', 'error');
    }
  };


  const handleConfirm = async () => {
    // const token = await getToken();

    // // Transformar los datos al formato deseado
    // const nuevoDocumento = {
    //   actor:
    //     actorTab === 0
    //       ? {
    //         nombre: actorFisica.nombreActor,
    //         apellidoPaterno: actorFisica.apellidoPaternoActor,
    //         apellidoMaterno: actorFisica.apellidoMaternoActor,
    //         pseudonimo: actorFisica.pseudonimoActor,
    //         tipoPersona: "fisica",
    //         tipoParte: 1,
    //       }
    //       : {
    //         nombre: actorMoral.nombreActorMoral,
    //         tipoPersona: "moral",
    //         tipoParte: 1,
    //       },
    //   demandado:
    //     demandadoTab === 0
    //       ? {
    //         nombre: demandadoFisica.nombreDemandado,
    //         apellidoPaterno: demandadoFisica.apellidoPaternoDemandado,
    //         apellidoMaterno: demandadoFisica.apellidoMaternoDemandado,
    //         pseudonimo: demandadoFisica.pseudonimoDemandado,
    //         tipoPersona: "fisica",
    //         tipoParte: 2,
    //       }
    //       : {
    //         nombre: demandadoMoral.nombreDemandadoMoral,
    //         tipoPersona: "moral",
    //         tipoParte: 2,
    //       },
    //   anexos: anexos,
    //   tipoJuicioId: tipoJuicioId,
    // };

    // try {
    //   let documento = await addDocumento(token, nuevoDocumento);

    //   navigate("/api/workflow/promocion");
    showSnackbar("Promoción generada con exito", "success");
    //   const sello = await getSello(token, documento.id);
    //   var blob = new Blob([sello], { type: "application/pdf" });
    //   let link = document.createElement("a");
    //   link.href = window.URL.createObjectURL(blob);
    //   link.target = "sello.pdf";
    //   link.click();
    // } catch (error) {
    //   console.error("Error al agregar el documento:", error);
    //   showSnackbar("¡Algo salió mal!", "error");
    // }

    setModalOpen(false);
  };



  return (
    <>
      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Generar Promoción?"
        message="Se generará una nueva Promoción en el sistema, con la información proporcionada."
        confirmationButton="Si, generar"
        closeButton="No, cancelar"
      />

      <Grid item xs={12} sm={6} md={6}>
        <FormExpedienteJuzgado 
          handleSubmit={handleSubmitFEJ}
          handleValidate={handleValidateFEJ}
          formData={formData}
          setFormData={setFormData}
          errorMessages={errorMessages}
        />
      </Grid>
      <FormPromocion 
        carpeta = {carpeta}
        tipoPromocion = {tipoPromocion}
        setTipoPromocion = {setTipoPromocion}
        errorMessages = {errorMessages}
      />
    </>
  );
}
