import React, { useState, useEffect } from "react";
import { Box, Grid, Divider } from "@mui/material";
import {
  fetchExpedienteDetalle,
  fetchInfoExpediente,
  updateDetalleExpediente,
} from "@/shared/services/CarpetaService";
import { fetchTipoJuicioByTipoJuicioId } from "@/shared/services/TipoJuicioService";
import { useNavigate, useLocation } from "react-router-dom";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { useItem } from "@/components/ItemProvider/ItemContext";
import { isOralSystem, normalizeMateria } from "@/shared/JuicioResolver";

import DetalleLaboral from "./Detalle/Laboral";
import DetalleMercantilCivil from "./Detalle/MercantilCivil";
import DetalleFamiliar from "./Detalle/Familiar";
import DetalleFamiliarOralidad from "./Detalle/FamiliarOralidad";
import DetallePenal from "./Detalle/Penal";
import DetallePenalOralidad from "./Detalle/PenalOralidad";
import DetalleExhorto from "./Detalle/Exhorto";
import Acciones from "@/components/Acciones/Acciones";

const DetalleExpediente = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { item: itemFromContext } = useItem();
  const {
    item: itemFromState,
    general: generalFromState,
    isConsulta = false,
    from,
  } = location.state || {};
  const item = itemFromState || itemFromContext;
  const { showSnackbar } = useSnackbar();
  const [formData, setFormData] = useState({
    determinacion: "",
    fechaAdmision: "",
    fechaDesechado: "",
    ubicacion: "",
    asunto: "",
    fase: "",
    observaciones: "",
    sentencia: "",
    promovente: "",
    numeroCarpetaInvestigacion: "",
    numeroOficio: "",
    lugarHecho: "",
    fechaHecho: "",
    cantidadPrincipal: 0,
    moneda: "",
    numeroHijos: 0,
    numeroHijosMenoresEdad: 0,
    actaMatrimonio: "",
    lugarRegistroMatrimonio: "",
    entidad: "",
    municipio: "",
    localidad: "",
    fechaRegistro: "",
    horaFormal: "",
    horaMaterial: "",
    lugarDisposicion: "",
    presentacionImputado: "",
    solicitudAudiencia: "",
    fechaPresentacionImputado: "",
    ultimoDomicilioFamiliar: "",
    domicilioAcreedor: "",
    domicilioFamiliar: "",
    domicilioDemandado: "",
    domicilioMenorEdad: "",
    ponencia: ""
  });

  const [tiposJuicio, setTiposJuicio] = useState([]);
  const [tipoMateria, setTipoMateria] = useState("default");
  const [tipoSistema, setTipoSistema] = useState("");
  const [general, setGeneral] = useState(generalFromState || null);

  const renderFields = () => {
    switch (tipoMateria) {
      case "penal":
      case "justicia para adolescentes":
        if (tipoSistema === "oral") {
          return (
            <DetallePenalOralidad
              formData={formData}
              setFormData={setFormData}
              general={general}
              tiposJuicio={tiposJuicio}
              isConsulta={isConsulta}
            />
          );
        }
        return (
          <DetallePenal
            formData={formData}
            setFormData={setFormData}
            general={general}
            tiposJuicio={tiposJuicio}
            isConsulta={isConsulta}
          />
        );
      case "laboral":
        return (
          <DetalleLaboral
            formData={formData}
            setFormData={setFormData}
            general={general}
            tiposJuicio={tiposJuicio}
            isConsulta={isConsulta}
          />
        );
      case "mercantil":
      case "civil":
        return (
          <DetalleMercantilCivil
            formData={formData}
            setFormData={setFormData}
            general={general}
            tiposJuicio={tiposJuicio}
            isConsulta={isConsulta}
          />
        );
      case "familiar":
        if (tipoSistema === "oral") {
          return (
            <DetalleFamiliarOralidad
              formData={formData}
              setFormData={setFormData}
              general={general}
              tiposJuicio={tiposJuicio}
              isConsulta={isConsulta}
            />
          );
        }
        return (
          <DetalleFamiliar
            formData={formData}
            setFormData={setFormData}
            general={general}
            tiposJuicio={tiposJuicio}
            isConsulta={isConsulta}
          />
        );
      case "exhorto":
        return (
          <DetalleExhorto
            formData={formData}
            setFormData={setFormData}
            general={general}
            isConsulta={isConsulta}
          />
        );
      default:
        return <></>;
    }
  };

  const loadGeneral = async () => {
    try {
      const response = await fetchInfoExpediente(item.carpetaId);
      setGeneral(response);
      return response;
    } catch (error) {
      console.error("Error al obtener informacion del expediente.", error);
      showSnackbar("No se pudo cargar la informacion general del expediente.", "error");
      return null;
    }
  };

  const loadDetalle = async (generalData) => {
    try {
      const response = await fetchExpedienteDetalle(item.carpetaId);
      setFormData(() => ({
        ...generalData,
        ...response,
      }));
    } catch (_error) {
      console.error("Error al obtener el detalle del expediente.");
    }
  };

  const loadTipoJuicio = async (generalData) => {
    try {
      const response = await fetchTipoJuicioByTipoJuicioId(generalData.tipoJuicioId);
      setTiposJuicio(response);
    } catch (error) {
      console.error("Error al obtener los tipos de oficialia:", error);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      if (!item?.carpetaId) {
        navigate("/api/bandeja/asignados", { replace: true });
        return;
      }

      const currentGeneral = generalFromState || (await loadGeneral());
      if (!currentGeneral) {
        navigate("/api/bandeja/expediente/", {
          state: { tabnav: 0, isConsulta, from },
        });
        return;
      }

      setTipoMateria(normalizeMateria(currentGeneral.materia));
      setTipoSistema(isOralSystem(currentGeneral.tipoSistema) ? "oral" : "");
      await Promise.all([loadDetalle(currentGeneral), loadTipoJuicio(currentGeneral)]);
    };

    bootstrap();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      tipoJuicioHijoId:
        formData.tipoJuicioHijoId && typeof formData.tipoJuicioHijoId === "object"
          ? formData.tipoJuicioHijoId.id
          : formData.tipoJuicioHijoId,

      ponencia:
        formData.ponencia && typeof formData.ponencia === "object"
          ? formData.ponencia.id
          : formData.ponencia,
    };

    try {
      await updateDetalleExpediente(payload, item.carpetaId);
      showSnackbar("Registro actualizado con exito", "success");
      navigate("/api/bandeja/expediente/", {
        state: { tabnav: 0, isConsulta, from },
      });
    } catch (error) {
      console.error("Error al guardar detalle:", error);
      showSnackbar("Algo salio mal.", "error");
    }
  };

  const handleCancel = () => {
    navigate("/api/bandeja/expediente/", {
      state: { tabnav: 0, isConsulta, from },
    });
  };

  return (
    <form>
      <Grid container spacing={2} alignItems="center">
        <Acciones accion1={handleSubmit} accion2={handleCancel} isDisabled={isConsulta} />
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Divider />
      </Box>
      {renderFields()}
    </form>
  );
};

export default DetalleExpediente;
