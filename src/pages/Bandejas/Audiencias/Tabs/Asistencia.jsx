import { useEffect, useState } from "react";
import { IconButton, Typography, Tooltip, Checkbox, FormControlLabel, Box } from "@mui/material";
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import TablaActores from './Tables/TablaActoresAudiencias';
import InfoIcon from "@mui/icons-material/Info";
import { useLocation, useNavigate } from "react-router-dom";
import Acciones from "@/components/Acciones/Acciones";
import { fetchParticipantesAudiencia } from "@/shared/services/AudienciasService";

const Asistencia = ({ item, isConsulta, isMercantilOral }) => {
  const location = useLocation();
  const finalItem = item ?? location.state?.item;
  const isItemInProp = item !== undefined;
  const navigate = useNavigate();

  const [filtrarAsistencia, setFiltrarAsistencia] = useState(false);
  const [participantes, setParticipantes] = useState([]);


  useEffect(() => {
    const audienciaId = finalItem?.id;
    if (!audienciaId) return;

    getParticipantesAudiencia();
  }, [finalItem?.id]);


  const getParticipantesAudiencia = async () => {
    try {
      const response = await fetchParticipantesAudiencia(finalItem.idCarpeta, finalItem.id);
      setParticipantes(response);
    } catch (error) {
      // error silenciado
    }
  }
  const groupedByType = (participantes) => {
    return participantes.reduce((acc, participante) => {
      if (!acc[participante.tipoParte]) {
        acc[participante.tipoParte] = [];
      }
      acc[participante.tipoParte].push(participante);
      return acc;
    }, {});
  }

  const participantesFiltrados = () => {

    if (!filtrarAsistencia) return participantes;

    return participantes.filter(participante => participante.asistencia === "SI") || [];
  };

  const groupedParticipantes = groupedByType(participantesFiltrados());
  const handleAgregarParticipante = () => {
    const data = {
      carpetaId: finalItem.idCarpeta,
      ...finalItem
    }
    
    navigate("/api/agregar-participante", {
      state: {
        item: data,
        redirectPath: location.pathname,
        redirectState: location.state,
        fromAsistencia: true
      }
    });
  };

  return <>
    {!isItemInProp && (
      <Acciones isVisibleBtn1={false} accion2={() => { navigate('/api/bandeja/audiencias') }} isDisabled={isConsulta} />
    )}

    <Box style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>

      <Tooltip title="Agregar participante" arrow>
        <IconButton className="icon-color" sx={{ marginRight: 1 }} onClick={handleAgregarParticipante} disabled={isConsulta}>
          <PersonAddAlt1Icon />
        </IconButton>
      </Tooltip>



      <FormControlLabel
        control={<Checkbox checked={filtrarAsistencia} onChange={(e) => setFiltrarAsistencia(e.target.checked)} />}
        label="Se presentó a la audiencia"
      />
      <Tooltip title="Filtrar y ver solo los que si se presentaron a la audiencia" arrow>
        <IconButton size="small" className="icon-color">
          <InfoIcon />
        </IconButton>
      </Tooltip>
    </Box>

    {Object.entries(groupedParticipantes).map(([tipoParte, participantes], index) => {
      return (
        <Accordion key={`accordion-header-${tipoParte}-${index}`}>
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1-content"
            id="panel1-header"
          >
            <Typography variant="body1">{tipoParte}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <TablaActores
              key={`tabla-${tipoParte}`}
              data={participantes}
              tipo={tipoParte}
              item={finalItem}
              filtrarAsistencia={filtrarAsistencia}
              refreshParticipantes={getParticipantesAudiencia}
              isMercantilOral={isMercantilOral}
            />
          </AccordionDetails>
        </Accordion>
      );
    })}
  </>
};

export default Asistencia;
