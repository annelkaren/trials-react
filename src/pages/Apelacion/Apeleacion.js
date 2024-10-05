import React, { useState, useEffect, useContext } from "react";
import { Grid } from "@mui/material";
import { validateFields } from '../../components/Alert/ValidationRequired/validationRequired';
import keycloakConf from "../../api/keycloakConf";
import FormApelacion from "./Form/FormApelacion";
import FormExpedienteJuzgado from "../../layouts/FormExpedienteJuzgado/FormExpedienteJuzgado";
import { useToastAlert } from '../../components/Alert/ToastAlertSave/ToastAlertSave';
import { useToastAlertValidation } from '../../components/Alert/ToastAlertValidation/ToastAlertValidation';
import { fetchCarpetaActorDemandado, fetchPersonasByCarpetaId } from '../../shared/services/CarpetaService';
import ConfirmationModal from "../../components/Modal/ConfirmationModal";

export default function Apelacion() {
  const { getToken } = useContext(keycloakConf);
  const [token, setToken] = useState({});
  const { showSnackbar } = useToastAlert();
  const { showSnackbar: showAlertValidate } = useToastAlertValidation();
  const [errorMessages, setErrorMessages] = useState({});
  const [tipoApelacion, setTipoApelacion] = useState({ tipoApelacion: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [bandValidate, setBandValidate] = useState(false);
  const [anexos, setAnexos] = useState([]);
  const [displayForm, setDisplayForm] = useState(false);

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
  const [personas, setPersonas] = useState([]);

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const token = await getToken();
        setToken(token);
      } catch (error) {
        console.error("Error al obtener el token:", error);
      }
    };

    obtenerDatos();
  }, [getToken]);

  useEffect(() => {
    const fetchPersonas = async () => {
      try {
        const staticCarpetaId = 51; // Número estático para la carpeta
        const data = await fetchPersonasByCarpetaId(token, staticCarpetaId); // Usa el ID estático
        setPersonas(data);
      } catch (error) {
        console.error('Error al obtener personas:', error);
      }
    };

    if (token) {
      fetchPersonas();
    }
  }, [token]);

  const handleSubmitFEJ = async () => {
    if(bandValidate){
      const rules = {
        tipoApelacion: { required: true }
      };
      const errors = validateFields(tipoApelacion, rules, showAlertValidate);
      if (Object.keys(errors).length > 0) {
        setErrorMessages(errors);
        return;
      }

      setErrorMessages({});

      setModalOpen(true)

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
  };

  const handleValidateFEJ = async (e) => {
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
      const data = {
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

  const clearFields = () => {
    setFormData({
      expediente: '',
      año: '',
      juzgado: null
    });
    setAnexos([]);
    setCarpeta({
      idCarpeta: 0,
      actor: '',
      demandado: ''
    });
    setTipoApelacion({tipoApelacion: ''});
    setBandValidate(false);
  }; 

  const handleConfirm = async () => {
    showSnackbar("Promoción generada con éxito", "success");
    setModalOpen(false);
  };

  return (
    <>
      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Generar Apelación?"
        message="Se generará una nueva apelación en el sistema, con la información proporcionada."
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
        />
      </Grid>
      {bandValidate && (
        <FormApelacion 
          carpeta={carpeta}
          tipoApelacion={tipoApelacion}
          setTipoApelacion={setTipoApelacion}
          errorMessages={errorMessages}
          personas={personas}
          token={token}
        />
      )}
    </>
  );
}
