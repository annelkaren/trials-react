import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "../../../../../hooks/SnackbarProvider/SnackbarProvider";
import { useAnexos } from "../../../../../hooks/useAnexos";
import { validateFields } from "../../../../../components/Alert/ValidationRequired/validationRequired";
import { handleFirstErrorTab } from "../../../../../shared/utils/validationUtils";
import { TIPOS_JUICIO } from "../../../../../shared/constants/tiposJuicio";
import { validateCurp } from "../../../../../components/CURP/validationCurp";
import { isValidEmail, onlyAlphaNumeric, onlyNames, onlyNumbers } from "../../../../../components/Caracteres/caracteresEspeciales";
import { addDocumento, getSello } from "../../../../../shared/services/DemandaService";
import { getAllTipoJuicioDemandasHijos } from "shared/services/TipoJuicioService";
import { downloadPdf, formatPhoneCelNumbers } from "../../../../../shared/Util";

export function useFormDemandaFamiliar({
  data,
  onSave,
  juicioId,
  setSaveLocalStorage,
  setCerrarFuncion,
  tipoDemandaSeleccionada,
  isPreviewDemanda: isPreviewDemandaProp,
  setIsPreviewDemanda: setIsPreviewDemandaProp,
}) {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const [modalOpen, setModalOpen] = useState(false);
  const [tabvalue, setTabValue] = useState(0);
  const [domicilioGeneralSeleccionado, setGeneralDomicilioSeleccionado] = useState("3");
  const [juzgados, setJuzgados] = useState([]);
  const [juzgado, setJuzgado] = useState("");
  const [errors, setErrors] = useState({});
  const [motivoEdicion, setMotivoEdicion] = useState("");
  const [isPreviewDemanda, setIsPreviewDemandaLocal] = useState(false);

  const effectiveIsPreview = isPreviewDemandaProp ?? isPreviewDemanda;
  const effectiveSetIsPreview = setIsPreviewDemandaProp ?? setIsPreviewDemandaLocal;

  const [nuevoDocumento, setNuevoDocumento] = useState({
    actor: {
      nombre: data?.actor.nombre || "",
      apellidoPaterno: data?.actor.apellidoPaterno || "",
      apellidoMaterno: data?.actor.apellidoMaterno || "",
      curp: data?.actor.curp || "",
      ine: data?.actor.ine || "",
      celular: data?.actor.celular || "",
      domicilio: data?.actor.domicilio || "",
      correoElectronico: data?.actor.correoElectronico || "",
      tipoParte: 1,
    },
    demandado: {
      nombre: data?.demandado.nombre || "",
      apellidoPaterno: data?.demandado.apellidoPaterno || "",
      apellidoMaterno: data?.demandado.apellidoMaterno || "",
      curp: data?.demandado.curp || "",
      ine: data?.demandado.ine || "",
      domicilio: data?.demandado.domicilio || "",
      tipoParte: 2,
    },
    general: {
      tieneAbogado: data?.general.tieneAbogado !== undefined ? data.general.tieneAbogado : 1,
      nombreAbogado: data?.general.nombreAbogado || "",
      cedulaAbogado: data?.general.cedulaAbogado || "",
      correoAbogado: data?.general.correoAbogado || "",
      tiposJuicios: data?.general.tiposJuicios || [],
    },
    ultimoDomicilioFamiliar: data?.ultimoDomicilioFamiliar || data?.general?.domicilio || "",
    domicilioAcreedor: data?.domicilioAcreedor || data?.general?.domicilioAcreedor || "",
    anexos: data?.anexos || [],
    tipoJuicioId: tipoDemandaSeleccionada?.juicioId,
  });

  // ── Refs para comunicación estable con el padre ────────────────────────────
  const handleConfirmSaveRef = useRef(null);
  const saveInStorageRef = useRef(null);
  const handleCloseRef = useRef(null);

  // ── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    loadJuzgados();
  }, [juicioId]);

  useEffect(() => {
    const demandaGuardadaLocalStorage = JSON.parse(localStorage.getItem("formDemanda"));

    if (demandaGuardadaLocalStorage) {
      const { actorTab, actorFisica, actorMoral, demandadoTab, demandadoFisica, demandadoMoral, anexos } =
        demandaGuardadaLocalStorage;

      const dataActor = actorTab === 0 ? actorFisica : actorMoral;
      const dataDemandado = demandadoTab === 0 ? demandadoFisica : demandadoMoral;

      setNuevoDocumento((prevState) => ({
        ...prevState,
        actor: {
          ...prevState.actor,
          nombre: dataActor.nombreActor || dataActor.nombreActorMoral || "",
          apellidoPaterno: dataActor.apellidoPaternoActor || "",
          apellidoMaterno: dataActor.apellidoMaternoActor || "",
        },
        demandado: {
          ...prevState.demandado,
          nombre: dataDemandado.nombreDemandado || dataDemandado.nombreDemandadoMoral || "",
          apellidoPaterno: dataDemandado.apellidoPaternoDemandado || "",
          apellidoMaterno: dataDemandado.apellidoMaternoDemandado || "",
        },
        anexos: anexos || [],
      }));
    }
  }, []);

  useEffect(() => {
    if (tipoDemandaSeleccionada) {
      onSave(() => () => handleConfirmSaveRef.current?.());
      setSaveLocalStorage(() => () => saveInStorageRef.current?.());
      setCerrarFuncion(() => () => handleCloseRef.current?.());
    }
  }, [tipoDemandaSeleccionada, onSave, setSaveLocalStorage, setCerrarFuncion]);

  useEffect(() => {
    if (!tipoDemandaSeleccionada?.juicioId) return;
    setNuevoDocumento((prevState) => ({
      ...prevState,
      tipoJuicioId: tipoDemandaSeleccionada.juicioId,
    }));
  }, [tipoDemandaSeleccionada?.juicioId]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const loadJuzgados = async () => {
    try {
      const tiposJuiciosTemp = await getAllTipoJuicioDemandasHijos(juicioId || data?.tipoJuicioId);
      const tiposJuicios = tiposJuiciosTemp.filter((tj) => tj.id !== juicioId);
      setJuzgados(tiposJuicios || []);
    } catch (error) {
      console.error("Error al obtener los Juzgados", error);
    }
  };

  // Adaptador: el hook trabaja con setAnexos(array)
  const setAnexos = (next) => setNuevoDocumento((prev) => ({ ...prev, anexos: next }));

  const {
    anexosErrors,
    previewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
    validateAnexos,
  } = useAnexos(nuevoDocumento.anexos, setAnexos);

  const fieldsMap = {
    "actor.nombre": onlyNames,
    "actor.apellidoPaterno": onlyNames,
    "actor.apellidoMaterno": onlyNames,
    "actor.curp": onlyAlphaNumeric,
    "actor.ine": onlyNumbers,
    "actor.celular": onlyNumbers,
    "demandado.nombre": onlyNames,
    "demandado.apellidoPaterno": onlyNames,
    "demandado.apellidoMaterno": onlyNames,
    "demandado.curp": onlyAlphaNumeric,
    "demandado.ine": onlyNumbers,
    "demandado.celular": onlyNumbers,
    "general.nombreAbogado": onlyNames,
    "general.cedulaAbogado": onlyAlphaNumeric,
  };

  const validationRules = {
    actor: {
      "actor.nombre": { required: true },
      "actor.apellidoPaterno": { required: true },
      "actor.curp": { validate: validateCurp },
      "actor.celular": { required: true },
      "actor.domicilio": { required: true },
      "actor.correoElectronico": { required: true, validate: isValidEmail },
    },
    demandado: {
      "demandado.nombre": { required: true },
      "demandado.apellidoPaterno": { required: true },
      "demandado.curp": { validate: validateCurp },
      "demandado.domicilio": {
        required: nuevoDocumento.general.tiposJuicios.some(
          (item) => item.nombre === TIPOS_JUICIO.DIVORCIO_UNILATERAL
        ),
      },
    },
    general: {
      ultimoDomicilioFamiliar: { required: true },
      "general.cedulaAbogado": { required: nuevoDocumento.general.tieneAbogado },
      "general.correoAbogado": { required: nuevoDocumento.general.tieneAbogado, validate: isValidEmail },
      domicilioAcreedor: {
        required: nuevoDocumento.general.tiposJuicios.some(
          (item) => item.nombre === TIPOS_JUICIO.ALIMENTOS
        ),
      },
    },
  };

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleTabChange = (event, newValue) => setTabValue(newValue);

  const saveInStorage = () => {
    const demandaRecuperada = JSON.parse(localStorage.getItem("formDemanda") || "{}");
    const storageData = {
      anexos: nuevoDocumento.anexos,
      actorTab: demandaRecuperada?.actorTab || 0,
      demandadoTab: demandaRecuperada?.demandadoTab || 0,
      actorFisica: {
        nombreActor: nuevoDocumento.actor.nombre,
        apellidoPaternoActor: nuevoDocumento.actor.apellidoPaterno,
        apellidoMaternoActor: nuevoDocumento.actor.apellidoMaterno,
      },
      actorMoral: { nombreActorMoral: nuevoDocumento.actor.nombre },
      demandadoFisica: {
        nombreDemandado: nuevoDocumento.demandado.nombre,
        apellidoPaternoDemandado: nuevoDocumento.demandado.apellidoPaterno,
        apellidoMaternoDemandado: nuevoDocumento.demandado.apellidoMaterno,
      },
      demandadoMoral: { nombreDemandadoMoral: nuevoDocumento.demandado.nombre },
    };
    localStorage.setItem("formDemanda", JSON.stringify(storageData));
  };

  const validacionCampos = async () => {
    const tabs = { actor: 0, demandado: 1, general: 2 };
    const allValidationRules = {
      ...validationRules.actor,
      ...validationRules.demandado,
      ...validationRules.general,
    };

    let validationErrors = validateFields(nuevoDocumento, allValidationRules, showSnackbar);
    if (nuevoDocumento.general.tiposJuicios.length === 0) {
      validationErrors.tipoJucios = "Es necesario seleccionar al menos un tipo de juicio";
    }

    if (Object.keys(validationErrors).length > 0) {
      const erroresNormalizados = { ...validationErrors };
      if (erroresNormalizados["general.cedulaAbogado"] || erroresNormalizados["general.correoAbogado"]) {
        erroresNormalizados["actor.___proxy"] = true;
        delete erroresNormalizados["general.cedulaAbogado"];
        delete erroresNormalizados["general.correoAbogado"];
      }
      if (erroresNormalizados.tipoJucios) {
        erroresNormalizados["general.___proxy"] = true;
      }
      handleFirstErrorTab(erroresNormalizados, tabs, handleTabChange);
      setErrors(validationErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleButtonSave = async () => {
    const saveData = { ...nuevoDocumento, anexos: previewAnexos };
    try {
      const documento = await addDocumento(saveData);
      const sello = await getSello(documento.id);
      downloadPdf(sello);
      showSnackbar("Demanda generada con éxito", "success");
      navigate("/api/workflow/demanda");
    } catch (error) {
      const message = error?.response?.data?.[0]?.message ?? "¡Algo salió mal!";
      showSnackbar(message, "error");
    }
    effectiveSetIsPreview(false);
    localStorage.removeItem("formDemanda");
    setModalOpen(false);
  };

  const handleClose = () => {
    if (data) {
      navigate("/api/bandeja/entrada");
    } else {
      navigate("/api/workflow/demanda");
    }
    localStorage.removeItem("formDemanda");
  };

  const handleConfirmSave = async () => {
    const validacion = await validacionCampos();
    if (validacion) {
      if (!validateAnexos(showSnackbar)) {
        setTabValue(3);
        return;
      }
      effectiveSetIsPreview(true);
      setModalOpen(true);
    }
  };

  // Actualizar refs en cada render para que el padre siempre tenga la versión más reciente
  handleConfirmSaveRef.current = handleConfirmSave;
  saveInStorageRef.current = saveInStorage;
  handleCloseRef.current = handleClose;

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    const keys = name.split(".");

    if ((name === "demandado.domicilio" || name === "actor.domicilio") && domicilioGeneralSeleccionado) {
      setNuevoDocumento((prevState) => ({
        ...prevState,
        ultimoDomicilioFamiliar:
          domicilioGeneralSeleccionado === "1"
            ? value
            : domicilioGeneralSeleccionado === "2"
              ? value
              : "",
      }));
    }

    setNuevoDocumento((prevState) => {
      const updatedState = { ...prevState };
      let current = updatedState;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }

      if (name === "actor.celular") {
        const formattedValue = formatPhoneCelNumbers(value);
        const numericValue = value.replace(/\D/g, "");
        current[keys[keys.length - 1]] = numericValue;
        event.target.value = formattedValue;
      } else {
        const caracterValue = (fieldsMap[name] || ((val) => val))(value);
        current[keys[keys.length - 1]] = caracterValue;
      }

      let updatedErrors = {};
      const noopSnackbar = () => { };
      if (name === "actor.curp" || name === "demandado.curp") {
        updatedErrors = validateFields(updatedState, { [name]: { validate: validateCurp } }, noopSnackbar);
      }
      setErrors(updatedErrors);

      return updatedState;
    });
  };

  const handleChangeDomicilioGeneral = (e) => {
    const value = e.target.value;
    setGeneralDomicilioSeleccionado(value);
    setNuevoDocumento((prevState) => ({
      ...prevState,
      ultimoDomicilioFamiliar:
        value === "1"
          ? prevState.actor.domicilio
          : value === "2"
            ? prevState.demandado.domicilio
            : "",
    }));
  };

  const handleJuzgadoChange = (e) => {
    const tiposJuiciosSelected = e.target.value;
    if (!tiposJuiciosSelected) return;

    const tipoJuicioObject = juzgados.find((el) => el.id === tiposJuiciosSelected);
    const contieneUnilateral = nuevoDocumento.general.tiposJuicios.some(
      (el) => el.nombre === TIPOS_JUICIO.DIVORCIO_UNILATERAL
    );
    const contieneBilateral = nuevoDocumento.general.tiposJuicios.some(
      (el) => el.nombre === TIPOS_JUICIO.DIVORCIO_BILATERAL
    );

    if (
      (contieneUnilateral && tipoJuicioObject.nombre === TIPOS_JUICIO.DIVORCIO_BILATERAL) ||
      (contieneBilateral && tipoJuicioObject.nombre === TIPOS_JUICIO.DIVORCIO_UNILATERAL)
    ) {
      showSnackbar("No puede agregar dos tipos de juicios de divorcio Incausado", "error");
      return;
    }

    setJuzgado(tiposJuiciosSelected);

    const existeJuzgado = nuevoDocumento.general.tiposJuicios.find((el) => el.id === tiposJuiciosSelected);
    if (!existeJuzgado) {
      setNuevoDocumento((prevState) => ({
        ...prevState,
        general: {
          ...prevState.general,
          tiposJuicios: [...prevState.general.tiposJuicios, tipoJuicioObject],
        },
      }));
    }
  };

  const handleDeleteTiposJuiciosGenerales = (juzgadoToDelete) => {
    setNuevoDocumento((prevState) => ({
      ...prevState,
      general: {
        ...prevState.general,
        tiposJuicios: prevState.general.tiposJuicios.filter((el) => el.id !== juzgadoToDelete.id),
      },
    }));
  };

  const actualizarAnexos = (handleEditDemanda) => {
    if (motivoEdicion) {
      handleEditDemanda(nuevoDocumento.anexos, motivoEdicion);
      navigate("/api/bandeja/entrada");
      showSnackbar("Anexos actualizados.", "success");
    } else {
      showSnackbar("Por favor ingrese el motivo de edición.", "error");
    }
  };

  return {
    // State
    tabvalue,
    modalOpen,
    setModalOpen,
    domicilioGeneralSeleccionado,
    juzgados,
    juzgado,
    errors,
    motivoEdicion,
    setMotivoEdicion,
    nuevoDocumento,
    setNuevoDocumento,
    effectiveIsPreview,
    effectiveSetIsPreview,
    // Anexos
    anexosErrors,
    previewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
    // Handlers
    handleTabChange,
    handleInputChange,
    handleChangeDomicilioGeneral,
    handleJuzgadoChange,
    handleDeleteTiposJuiciosGenerales,
    handleButtonSave,
    handleClose,
    handleConfirmSave,
    actualizarAnexos,
  };
}
