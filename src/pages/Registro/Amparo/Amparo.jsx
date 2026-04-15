import React, { useEffect, useState } from "react";
import { Autocomplete, FormControl, FormHelperText, Grid, TextField } from "@mui/material";
import { validateFields } from '../../../components/Alert/ValidationRequired/validationRequired';
import FormAmparo from "./Form/FormAmparo";
import FormExpedienteJuzgado from "../../../layouts/FormExpedienteJuzgado/FormExpedienteJuzgado";
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import ErrorBoundary from '../../../components/ErrorBoundary/ErrorBoundary';
import { fetchCarpetaActorDemandado } from 'shared/services/CarpetaService';
import { fetchAllTribunales } from 'shared/services/institucionService';
import { fetchCatalogos } from "shared/services/CarpetaService";
import { fetchNumeroPieza } from "shared/services/CarpetaService";
import { addAmparo, fetchRegistrarExpedienteSinAntecedentes, getCaratulaPieza } from 'shared/services/DocumentoService';
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useLocation, useNavigate } from "react-router-dom";
import { getAmparoById } from "shared/services/DocumentoService";
import { updateAmparo } from "shared/services/DocumentoService";
import { downloadPdf } from "shared/Util";
import { getAllTipoJuicio } from "shared/services/DemandaService";

export default function Amparo() {
  const { showSnackbar } = useSnackbar();
  const [errorMessages, setErrorMessages] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [bandValidate, setBandValidate] = useState(false);
  const [tribunalesFederales, setTribunalesFederales] = useState([]);
  const [tribunalesColegiados, setTribunalesColegiados] = useState([]);
  const [sentidoAmparo, setSentidoAmparo] = useState([]);
  const [sentidoImpugnacion, setSentidoImpugnacion] = useState([]);
  const location = useLocation();
  const [modalOpenAmparoSN, setModalOpenAmparoSN] = useState(false);
  const [tiposJuicio, setTiposJuicio] = useState([]);
  const [tipoJuicioSelected, setTipoJuicioSelected] = useState(null);
  const { item } = location.state || {};
  const returnUrl = location.state?.url || '/api/bandeja/asignados';
  const returnTabnav = location.state?.tabnav ?? 0;

  const irAruta = returnUrl;
  const navigate = useNavigate();
  const regexAmparoSinAntecedentes = /sn/i;

  const [formData, setFormData] = useState({
    expediente: item?.expediente ? item.expediente.split("/")[0] : '',
    year: item?.expediente ? item.expediente.split("/")[1] : '',
    juzgado: null
  });

  const [carpeta, setCarpeta] = useState({
    idCarpeta: item?.carpetaId ? item.carpetaId : 0,
    actor: '',
    demandado: ''
  });

  const { documentoId, isEdit, expediente } = location.state || {};
  const [expedienteNumero, year] = expediente ? expediente.split("/") : ["", ""];

  useEffect(() => {
    if (isEdit && expediente) {
      setFormData({
        expediente: expedienteNumero,
        year: year,
        juzgado: formData.juzgado
      });
    }
  }, [isEdit, expediente, expedienteNumero, year]);

  const [formAmparoData, setFormAmparoData] = useState({
    carpetaId: '',
    tipoAmparo: '',
    fechaPresentacion: '',
    fechaTermino: '',
    impugnacion: null,
    sentidoAmparo: '',
    sentidoImpugnacion: '',
    quejoso: '',
    tribunalId: null,
    salaId: null,
  })

  const returnState = item?.carpetaId
    ? { carpetaId: item.carpetaId, tabnav: returnTabnav, from: location.state?.from }
    : null;

  useEffect(() => {
    if (documentoId) {
      getAmparoById(documentoId)
        .then((data) => {
          setFormAmparoData((prevData) => ({
            ...prevData,
            tipoAmparo: data.tipoAmparo || '',
            fechaPresentacion: data.fechaPresentacion || '',
            fechaTermino: data.fechaTermino || '',
            impugnacion: data.impugnacion || '',
            sentidoImpugnacion: data.impugnacionAmparo || '',
            sentidoAmparo: data.sentidoAmparo || '',
            quejoso: data.quejoso || '',
            tribunalId: data.tribunalId || '',
            salaId: !data.tribunalId ? data.salaId : '',
            numeroAmparo: data.numeroAmparo || '',
          }));
        })

        .catch((error) => {
          console.error("Error al obtener la información de amparo:", error);
        });
    }
  }, [documentoId, setFormAmparoData]);


  useEffect(() => {
    loadTribunales();
    loadTribunalesColegiados();
    loadCatalogos();
    loadTiposJuicio();
  }, []);

  useEffect(() => {
    if (item && formData.expediente && formData.year && formData.juzgado && formData.juzgado.id && !carpeta.actor) {
      searchCarpeta();
    }
  });

  const loadTribunales = async () => {
    try {
      let tribunalesFederales = await fetchAllTribunales('Tribunal Federal');

      setTribunalesFederales(tribunalesFederales);
    } catch (error) {
      console.log(error);
    }
  };

  const loadTiposJuicio = async () => {

    try {
      let response = await getAllTipoJuicio();
    
      setTiposJuicio(response);
    } catch (error) {
      console.log(error);
    }

  }

  const loadTribunalesColegiados = async () => {

    try {
      let tribunalesColegiados = await fetchAllTribunales('Colegiado');

      setTribunalesColegiados(tribunalesColegiados);
    } catch (error) {
      console.log(error);
    }
  }

  const loadCatalogos = async () => {

    try {
      let sentidoAmparo = await fetchCatalogos('catalogoSentidoAmparo');
      setSentidoAmparo(sentidoAmparo);
    } catch (error) {
      console.log(error);
    }

    try {
      let sentidoImpugnacion = await fetchCatalogos('catalogoImpugnacionAmparo');
      setSentidoImpugnacion(sentidoImpugnacion);
    } catch (error) {
      console.log(error);
    }
  }

  const handleSubmitFEJ = async () => {
    if (bandValidate) {
      const rules = {
        tipoAmparo: { required: true },
        fechaPresentacion: { required: true },
        fechaTermino: '',
        sentidoAmparo: { required: true },
        tribunalId: { required: formAmparoData.tipoAmparo === 'AD' },
        salaId: { required: formAmparoData.tipoAmparo === 'AM' },
        quejoso: { required: true },
      };

      const errors = validateFields(formAmparoData, rules, showSnackbar);
      if (Object.keys(errors).length > 0) {
        setErrorMessages(errors);
        return;
      }

      setErrorMessages({});

      setModalOpen(true)

    } else {
      const rules = {
        expediente: { required: true },
        year: { required: true },
        juzgado: { required: true },
      };
      const errors = validateFields(formData, rules, showSnackbar);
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
    const errors = validateFields(formData, rules, showSnackbar);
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
        "year": Number(formData.year),
        "idJuzgado": formData.juzgado.id
      };
      const response = await fetchCarpetaActorDemandado(data);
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
      //SI no encuentra la carpeta pero el expediente tiene un formato de amparo sin antecedente se pregunta si desea crear uno
      if (regexAmparoSinAntecedentes.test(formData.expediente)) {
        setModalOpenAmparoSN(true);
        return;
      }
      setBandValidate(false);
      showSnackbar('No existe expediente relacionado con la información ingresada', 'error');
    }
  };

  const handleRadioTipoAmparo = async (data, setNumeroPieza) => {
    try {
      let response = await fetchNumeroPieza(data);
      setNumeroPieza(response.numPieza);
    } catch (error) {
      console.log(error);
    }
  }

  const clearFields = () => {
    setFormData({
      expediente: '',
      year: '',
      juzgado: formData.juzgado
    });

    setCarpeta({
      idCarpeta: 0,
      actor: '',
      demandado: ''
    });
    setBandValidate(false);
  };

  const handleConfirm = async () => {
    try {

      if (isEdit && documentoId) {

        const updatedAmparo = await updateAmparo(documentoId, formAmparoData);
        showSnackbar("Amparo actualizado con éxito", "success");
        if (returnState) {
          navigate(irAruta, { state: returnState });
        } else {
          navigate(irAruta);
        }

      } else {
        let documento = await addAmparo(formAmparoData);

        showSnackbar("Amparo generado con éxito", "success");

        const caratula = await getCaratulaPieza(documento.documentoId);
        downloadPdf(caratula, "caratulaPieza.pdf");


        clearFields();
      }
    } catch (error) {
      console.error("Error al guardar el Amparo.");
      showSnackbar("¡Algo salió mal!", "error");
    }

    setModalOpen(false);
  };

  const handleConfirmAmparoSN = async () => {
    const payload = {
      expediente: formData.expediente,
      year: formData.year,
      tipoJuicioId: tipoJuicioSelected
    }
    
    const response = await fetchRegistrarExpedienteSinAntecedentes(payload);
    console.log(response);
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
      showSnackbar(`Expediente ${formData.expediente} dado de alta  con éxito, por favor ingrese los datos del amparo.`, "success");
      setModalOpenAmparoSN(false);
  };


  const formulario = () => {
    return <>
      <Grid item xs={12} sm={6} md={3}  sx={{ mt: 2 }}>
        <FormControl fullWidth variant="outlined">
          <Autocomplete
            options={tiposJuicio || []}
            getOptionLabel={(option) => option?.nombre || ''}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            value={tiposJuicio.find((tipoJuicio) => tipoJuicio.id === tipoJuicioSelected) || null}
            onChange={ (event, newValue) => { setTipoJuicioSelected(newValue.id); } }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Tipos de juicio"
                error={!!errorMessages.tipoJuicio}
                required
              />
            )}
          />
          <FormHelperText>{errorMessages.tipoJuicio || ''}</FormHelperText>
        </FormControl>
      </Grid>
    </>
  }

  return (
    <>
      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title={isEdit ? "¿Actualizar amparo?" : "¿Generar amparo?"}
        message={isEdit
          ? "Se actualizarán los datos del amparo en el sistema. Esta acción no se puede deshacer."
          : "Se registrará el amparo en el sistema con la información proporcionada. Esta acción no se puede deshacer."}
        confirmationButton={isEdit ? "Sí, actualizar amparo" : "Sí, generar amparo"}
        closeButton="No, cancelar"
      />


      <ConfirmationModal
        open={modalOpenAmparoSN}
        onClose={() => setModalOpenAmparoSN(false)}
        onConfirm={handleConfirmAmparoSN}
        title={"¿Esta tratando de registrar un amparo sin antecedente?"}
        message={"Si continua generará un nuevo expediente para relacionar al amparo en el sistema, por favor seleccione el tipo de jucio y confirme si desea continuar."}
        confirmationButton={"Sí, generar expediente"}
        closeButton="No, cancelar"
        formulario={formulario}
        variant="medium"
        width={"100%"}
      />

      <ErrorBoundary>
        <Grid item xs={12} sm={6} md={6}>
          <FormExpedienteJuzgado
            isEditAmparo={isEdit}
            handleSubmit={handleSubmitFEJ}
            handleValidate={handleValidateFEJ}
            formData={formData}
            setFormData={setFormData}
            errorMessages={errorMessages}
            irAruta={irAruta}
            cancelState={returnState}
            isDisabled={bandValidate}
          />
        </Grid>
        {bandValidate && (
          <FormAmparo
            carpeta={carpeta}
            formAmparoData={formAmparoData}
            setFormAmparoData={setFormAmparoData}
            tribunalesFederales={tribunalesFederales}
            tribunalesColegiados={tribunalesColegiados}
            sentidoAmparo={sentidoAmparo}
            sentidoImpugnacion={sentidoImpugnacion}
            handleRadioTipoAmparo={handleRadioTipoAmparo}
            errorMessages={errorMessages}
          />
        )}
      </ErrorBoundary>
    </>

  );
}
