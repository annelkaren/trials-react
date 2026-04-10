import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import Acciones from "../../../../components/Acciones/Acciones";
import { Autocomplete, Button, Grid, TextField } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import FormDemanda from "./FormDemanda";
import FormDemandaFamiliar from "./FormFamiliar/FormDemandaFamiliar";
import FormDemandaPenal from "./FormPenal/FormDemandaPenal";
import { getAllTipoJuicio } from "../../../../shared/services/DemandaService";
import { useJuicio } from "../../../../components/Breadcrumb/JuicioContext";
import { isOralSystem, normalizeMateria, resolveFormKind } from "../../../../shared/JuicioResolver";

function mapTiposJuicio(rawData) {
  return rawData.map((juicio) => ({
    juicioId: juicio.id,
    nombreJuicio: juicio.nombre,
    materiaId: juicio.materiaRecord.id,
    nombreMateria: juicio.materiaRecord.nombre,
    tipoSistemaId: juicio.tipoSistemaRecord.id,
    nombreTipoSistema: juicio.tipoSistemaRecord.nombre,
  }));
}

export default function FormDemandaPadre() {
  const location = useLocation();
  const { juicioSeleccionado, setJuicioSeleccionado } = useJuicio();

  const [tipoDemandaSeleccionada, setTipoDemandaSeleccionada] = useState(null);
  const [tiposDemandas, setTiposDemandas] = useState([]);
  const [enableChangeTipoDemanda, setEnableChangeTipoDemanda] = useState(true);
  const [guardarFuncion, setGuardarFuncion] = useState(() => () => {});
  const [saveDemandaLocalStorage, setSaveLocalStorage] = useState(() => () => {});
  const [cerrarFuncion, setCerrarFuncion] = useState(() => () => {});

  const juicioIdFromRoute = location.state?.juicioId;

  useEffect(() => {
    const cargarTiposJuicio = async () => {
      try {
        const dataJuicios = await getAllTipoJuicio();
        const tipos = mapTiposJuicio(dataJuicios);
        setTiposDemandas(tipos);

        const juicioIdObjetivo = juicioIdFromRoute || juicioSeleccionado?.id;
        const seleccionInicial =
          tipos.find((item) => item.juicioId === juicioIdObjetivo) || tipos[0] || null;

        setTipoDemandaSeleccionada(seleccionInicial);

        if (seleccionInicial) {
          setJuicioSeleccionado({
            id: seleccionInicial.juicioId,
            nombre: seleccionInicial.nombreJuicio,
            materia: seleccionInicial.nombreMateria,
          });
        }
      } catch (error) {
        console.error("Error al cargar tipos de juicio:", error);
      }
    };

    cargarTiposJuicio();
  }, [juicioIdFromRoute, setJuicioSeleccionado]);

  const tiposDemandasOrdenados = useMemo(
    () => [...tiposDemandas].sort((a, b) => a.nombreMateria.localeCompare(b.nombreMateria)),
    [tiposDemandas]
  );

  const handleButtonClick = () => {
    guardarFuncion();
  };

  const handleButtonClickClose = () => {
    cerrarFuncion();
  };

  const handleChangeTipoDemanda = (_event, value) => {
    if (!value) {
      return;
    }

    const currentKind = resolveFormKind({
      materia: tipoDemandaSeleccionada?.nombreMateria,
      tipoSistema: tipoDemandaSeleccionada?.nombreTipoSistema,
    });
    const nextKind = resolveFormKind({
      materia: value?.nombreMateria,
      tipoSistema: value?.nombreTipoSistema,
    });

    if (currentKind && currentKind === nextKind) {
      saveDemandaLocalStorage();
    } else {
      localStorage.removeItem("formDemanda");
    }

    setTipoDemandaSeleccionada(value);
    setJuicioSeleccionado({
      id: value.juicioId,
      nombre: value.nombreJuicio,
      materia: value.nombreMateria,
    });
  };

  const renderComponentChangeDemanda = () => {
    return (
      <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Grid item xs={10} sm={8} md={6}>
          <Autocomplete
            options={tiposDemandasOrdenados}
            getOptionLabel={(option) => option.nombreJuicio || ""}
            groupBy={(option) => option.nombreMateria}
            value={tipoDemandaSeleccionada}
            onChange={handleChangeTipoDemanda}
            disabled={enableChangeTipoDemanda}
            disableClearable
            renderInput={(params) => <TextField {...params} variant="standard" />}
          />
        </Grid>

        <Grid item xs={2} sm={4} md={2}>
          <Button onClick={() => setEnableChangeTipoDemanda((prev) => !prev)}>
            <EditIcon />
          </Button>
        </Grid>
      </Grid>
    );
  };

  const renderComponenteDemanda = () => {
    if (!tipoDemandaSeleccionada) {
      return null;
    }

    const juicioId = tipoDemandaSeleccionada.juicioId;
    const nombreJuicio = tipoDemandaSeleccionada.nombreJuicio;
    const materia = tipoDemandaSeleccionada.nombreMateria;

    const demandaGeneral = (
      <FormDemanda
        onSave={setGuardarFuncion}
        juicioId={juicioId}
        nombre={nombreJuicio}
        materia={materia}
        selectCambioDemanda={renderComponentChangeDemanda}
        setSaveLocalStorage={setSaveLocalStorage}
        setCerrarFuncion={setCerrarFuncion}
        tipoDemandaSeleccionada={tipoDemandaSeleccionada}
      />
    );

    const demandaFamiliar = (
      <FormDemandaFamiliar
        onSave={setGuardarFuncion}
        juicioId={juicioId}
        selectCambioDemanda={renderComponentChangeDemanda}
        handleEditDemanda={false}
        setSaveLocalStorage={setSaveLocalStorage}
        setCerrarFuncion={setCerrarFuncion}
        tipoDemandaSeleccionada={tipoDemandaSeleccionada}
      />
    );

    const materiaLower = normalizeMateria(materia);
    if (materiaLower === "penal" || materiaLower === "justicia para adolescentes") {
      const juicioNombreMap = {
        penal: "Penal",
        "justicia para adolescentes": "Justicia para adolescentes (ORAL)",
      };

      const juicioPadre = tiposDemandas.find(
        (juicio) => juicio.nombreJuicio.trim() === juicioNombreMap[materiaLower]
      );

      return (
        <FormDemandaPenal
          onSave={setGuardarFuncion}
          juicioId={juicioId}
          nombreJuicio={nombreJuicio}
          materia={materia}
          juicioPadreId={juicioPadre?.juicioId || ""}
          setCerrarFuncion={setCerrarFuncion}
          materiaId={juicioPadre?.materiaId || tipoDemandaSeleccionada.materiaId}
        />
      );
    }

    if (materiaLower === "familiar" && isOralSystem(tipoDemandaSeleccionada.nombreTipoSistema)) {
      return demandaFamiliar;
    }

    return demandaGeneral;
  };

  return (
    <>
      <Acciones accion1={handleButtonClick} accion2={handleButtonClickClose} />
      {renderComponenteDemanda()}
    </>
  );
}
