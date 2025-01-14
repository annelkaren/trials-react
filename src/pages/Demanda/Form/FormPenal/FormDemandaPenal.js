import { useState } from "react";
import Acciones from "../../../../components/Acciones/Acciones";
import { Grid, Tab, Tabs, Box } from "@mui/material";
import Glosario from "../../../../assets/Glosario";
import General from "./tabs/General";
import Participantes from "./tabs/Participantes";
import { useLocation, useNavigate } from "react-router-dom";
import { validateFields } from '../../../../components/Alert/ValidationRequired/validationRequired';
import { useToastAlert } from "../../../../components/Alert/ToastAlertSave/ToastAlertSave";
import { useToastAlertValidation } from "../../../../components/Alert/ToastAlertValidation/ToastAlertValidation";

export default function FormDemandaPenal() {
  const location = useLocation();
  const { showSnackbar, showConfirmDialog } = useToastAlert();
  const { showSnackbar: showAlertValidate } = useToastAlertValidation();
  const { juicioId, nombreJuicio, materia } = location.state || {};
  const [tabvalue, setTabValue] = useState(0);
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    general: {
      nombrePromovente: "",
      apellidoPaternoPromovente:"",
      apellidoMaternoPromovente:"",
      tipoJuzgado:"",
      numOficio:"",
      numCarpetaInv:"",
      lugarHecho:"",
      fechaHecho:"",
      fechaPresentacion:"",
      horaFormal:"",
      horaMaterial:"",
      lugarDisposicion:"",
      tipoSolAudiencia:"",
      anexos: []
    },
    participantes: {
      Victimas: [],
      Imputados: [],
      Ministerio: [],
      TerceroInvolucrado: []
    }
  });

  const handleValidateFields = () => {
    const tabs = {
      "general": 0, 
      "participantes":1
    }

    const rulesFields = {
      "general.nombrePromovente": { required: true },
      "general.apellidoPaternoPromovente": { required: true },
      "general.tipoJuzgado": { required: true },
      "general.numOficio": { required: true },
      "general.numCarpetaInv": { required: true },
      "general.lugarHecho": { required: true },
      "general.fechaHecho": { required: true },
      "general.fechaPresentacion":{ required: true },
      "general.horaFormal": { required: nombreJuicio === "Expedientillo de Control Judicial" || nombreJuicio === "Expedientillo de Control De Actos De Investigación" },
      "general.horaMaterial": { required: nombreJuicio === "Expedientillo de Control Judicial" || nombreJuicio === "Expedientillo de Control De Actos De Investigación" },
      "general.lugarDisposicion": { required: nombreJuicio === "Expedientillo de Control Judicial" || nombreJuicio === "Expedientillo de Control De Actos De Investigación" },
      "general.tipoSolAudiencia": { required: nombreJuicio === "Causas Penales por Orden De Aprehensión" }
    }

    let errores = validateFields(formData, rulesFields, showAlertValidate);
    
    
    if(Object.keys(errores).length > 0){
      let inputName = Object.keys(errores)[0];
      let [tab, campo] = inputName.split(".");
      setErrors(errores);
      handleTabChange(this, tabs[tab]);
      
      return false;
    }

    if(formData.participantes.Victimas.length === 0 ) {
      alert("No es posible registrar la demanda sin victimas.")
    }
    if(formData.participantes.Imputados === 0) {
      alert("No es posible registrar la demanda sin imputados")
    } 
    if(formData.participantes.Ministerio === 0) {
      alert("No es posible registrar la demanda sin ministros s. ")
    }

    setErrors({});
    return true;

  }

  const handleSave = () => {
    // Acción para guardar
    
  };

  const handleClose = () => {
    // Acción para cerrar
    navigate('/api/workflow/demanda');
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    
    setFormData((prevState) => {
      // Clona el estado actual
      const updatedState = { ...prevState };
      let current = updatedState;
  
      // Divide el name en claves y recorre el objeto hasta la penúltima clave
      const keys = name.split('.');
      keys.slice(0, -1).forEach((key) => {
        current[key] = { ...current[key] }; 
        current = current[key];
      });
  
      // Actualiza el valor del último nivel
      current[keys[keys.length - 1]] = value;
  
      return updatedState;
    });
  };
  

  return (
    <>
      <Acciones accion1={handleValidateFields} accion2={handleClose} />
      <p>holaaa</p>
      <Box className="box-sombra" sx={{ padding: 4 }}>
        <h3 className="title1">{Glosario.oralidadFamiliar}</h3>
        <form>
          <Grid container spacing={2} sx={{ overflowY: "auto" }}>
            {/* Tabs */}
            <Grid item xs={12}>
              <Tabs
                value={tabvalue}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                sx={{ borderBottom: 1, borderColor: "divider" }}
              >
                <Tab label="General" />
                <Tab label="Participantes" />
              </Tabs>
            </Grid>

            {/* Contenido de los tabs */}
            <Grid item xs={12}>
              {tabvalue === 0 && <General formData={formData}  handleInputChange={handleInputChange} setFormData={setFormData} nombreJuicio={nombreJuicio} errors={errors}/>}
              {tabvalue === 1 && <Participantes formData={formData.participantes} setFormdata={setFormData} errors={errors}/>}
            </Grid>
          </Grid>
        </form>
      </Box>
    </>
  );
}
