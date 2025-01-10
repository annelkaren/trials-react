import { useState } from "react";
import Acciones from "../../../../components/Acciones/Acciones";
import { Grid, Tab, Tabs, Box } from "@mui/material";
import Glosario from "../../../../assets/Glosario";
import General from "./tabs/General";
import Participantes from "./tabs/Participantes";

export default function FormDemandaPenal({ tipoJuicio }) {
  
  const [tabvalue, setTabValue] = useState(0);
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

  const handleSave = () => {
    // Acción para guardar
  };

  const handleClose = () => {
    // Acción para cerrar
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
      <Acciones accion1={handleSave} accion2={handleClose} />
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
              {tabvalue === 0 && <General formData={formData}  handleInputChange={handleInputChange} setFormData={setFormData}/>}
              {tabvalue === 1 && <Participantes formData={formData.participantes} setFormdata={setFormData} />}
            </Grid>
          </Grid>
        </form>
      </Box>
    </>
  );
}
