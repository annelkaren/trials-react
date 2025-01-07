import { useState } from "react";
import Acciones from "../../../../components/Acciones/Acciones";
import { Grid, Tab, Tabs } from "@mui/material";
import Glosario from "../../../../assets/Glosario";

export default function FormDemandaPenal() {
    const [tabvalue, setTabValue] = useState(0);
    const [formData, setFormData] = useState({
        general: {

        },
        participantes: {

        }
    });

    const handleSave = () => {

    }

    const handleClose = () => {

    }

    const handleTabChange = (event, newValue) => {

        setTabValue(newValue);
    
      };

    return (<>
        <Acciones accion1={handleSave} accion2={handleClose}></Acciones>
        <Grid className="box-sombra ">
            <h3 className="title1">{Glosario.oralidadFamiliar}</h3>
            <form>
            <Grid container spacing={2} sx={{ padding: 4, flex: 1, overflowY: "auto" }}>
            <Grid item xs={8}>
              <Tabs value={tabvalue} onChange={handleTabChange}>
                <Tab label="General" />
                <Tab label="Participantes" />
                
              </Tabs>
            </Grid>
            <Grid item xs={4}></Grid>
            </Grid>
            </form>
        </Grid>
    </>)
}



