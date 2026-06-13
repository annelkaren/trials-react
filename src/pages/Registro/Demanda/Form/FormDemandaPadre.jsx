import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import Acciones from "@/components/Acciones/Acciones";
import { Alert, Autocomplete, Box, Button, Divider, Grid, TextField, Tooltip, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import FormDemanda from "./FormDemanda";
import FormDemandaFamiliar from "./FormFamiliar/FormDemandaFamiliar";
import FormDemandaPenal from "./FormPenal/FormDemandaPenal";
import { getAllTipoJuicio } from "@/shared/services/DemandaService";
import { useJuicio } from "@/components/Breadcrumb/JuicioContext";
import { isOralSystem, normalizeMateria, resolveFormKind } from "@/shared/JuicioResolver";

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
  const [enableChangeTipoDemanda, setEnableChangeTipoDemanda] = useState(false);
  const [isPreviewDemanda, setIsPreviewDemanda] = useState(false);
  const [guardarFuncion, setGuardarFuncion] = useState(() => () => { });
  const [saveDemandaLocalStorage, setSaveLocalStorage] = useState(() => () => { });
  const [cerrarFuncion, setCerrarFuncion] = useState(() => () => { });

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


  const esPenal =
    normalizeMateria(tipoDemandaSeleccionada?.nombreMateria) === "penal" ||
    normalizeMateria(tipoDemandaSeleccionada?.nombreMateria) === "justicia para adolescentes";

  const tituloTipo = esPenal ? "Tipo de causa" : "Tipo de demanda";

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
        setSaveLocalStorage={setSaveLocalStorage}
        setCerrarFuncion={setCerrarFuncion}
        tipoDemandaSeleccionada={tipoDemandaSeleccionada}
        isPreviewDemanda={isPreviewDemanda}
        setIsPreviewDemanda={setIsPreviewDemanda}
      />
    );

    const demandaFamiliar = (
      <FormDemandaFamiliar
        onSave={setGuardarFuncion}
        juicioId={juicioId}
        handleEditDemanda={false}
        setSaveLocalStorage={setSaveLocalStorage}
        setCerrarFuncion={setCerrarFuncion}
        tipoDemandaSeleccionada={tipoDemandaSeleccionada}
        isPreviewDemanda={isPreviewDemanda}
        setIsPreviewDemanda={setIsPreviewDemanda}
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

      <Box
        className="card-form"
        sx={{
          mb: 3,
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'transparent',
          boxShadow: 'none',
        }}
      >
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 500,
            color: 'text.secondary',
            mb: 1.5,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontSize: '0.75rem',
          }}
        >
          {tituloTipo}
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 10, sm: 8, md: 5 }}>
            <Autocomplete
              options={tiposDemandasOrdenados}
              getOptionLabel={(option) => option.nombreJuicio || ""}
              groupBy={(option) => option.nombreMateria}
              value={tipoDemandaSeleccionada}
              onChange={handleChangeTipoDemanda}
              disabled={!enableChangeTipoDemanda || isPreviewDemanda}
              disableClearable
              size="small"
              renderInput={(params) => (
                <TextField {...params} label="Tipo de juicio" variant="outlined" />
              )}
            />
          </Grid>
          <Grid size={{ xs: 2, sm: 4, md: 1 }}>
            <Tooltip title={isPreviewDemanda ? "No se puede cambiar en vista previa" : !enableChangeTipoDemanda ? `Permitir cambiar ${tituloTipo.toLowerCase()}` : "Bloquear selección"}>
              <Button
                aria-label={`Cambiar ${tituloTipo.toLowerCase()}`}
                onClick={() => setEnableChangeTipoDemanda((prev) => !prev)}
                size="small"
                disabled={isPreviewDemanda}
              >
                <EditIcon fontSize="small" />
              </Button>
            </Tooltip>
          </Grid>
          {enableChangeTipoDemanda && !isPreviewDemanda && (
            <Grid size={{ xs: 12 }}>
              <Alert severity="warning" sx={{ mt: 1 }}>
                Cambiar el {tituloTipo.toLowerCase()} puede borrar los datos ya ingresados.
              </Alert>
            </Grid>
          )}
        </Grid>
      </Box>

      {renderComponenteDemanda()}
    </>
  );
}
