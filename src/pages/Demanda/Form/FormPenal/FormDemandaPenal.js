import { useState } from "react";
import Acciones from "../../../../components/Acciones/Acciones";
import { Grid, Tab, Tabs, Box } from "@mui/material";
import Glosario from "../../../../assets/Glosario";
import General from "./tabs/General";
import Participantes from "./tabs/Participantes";

export default function FormDemandaPenal({ tipoJuicio }) {
  console.log(tipoJuicio);
  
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
    participantes: [{id:1, nombre:"prueba", tipo:"vnf"}, {id:2, nombre:"prueba", tipo:"vnf"}]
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
              {tabvalue === 0 && <General formdata={formData.general} />}
              {tabvalue === 1 && <Participantes formData={formData.participantes} />}
            </Grid>
          </Grid>
        </form>
      </Box>
    </>
  );
}
