import { useEffect, useState, useImperativeHandle } from "react";
import { Box, Grid, Typography, Button, Select, MenuItem, Checkbox, FormControlLabel, TextField, Autocomplete } from "@mui/material";
import { fetchTipoAudienciasAutocomplete } from "@/shared/services/TipoAudienciasService";
import { fetchSalasbyJuzgado } from "@/shared/services/SalasService";
import { fetchAudienciasMotivos, fetchEstatusAudiencias, setHoraAudiencia, createActaMinima, audienciaTabGeneral, getActaMinima, guardarActaMinima } from "@/shared/services/AudienciasService";
import ModalDiferirReprogramar from "@/components/Acciones/ModalDiferirReprogramar";
import { fetchDesahogoAudiencias } from "@/shared/services/DesahogoAudienciaService";
import { useLocation, useNavigate } from 'react-router-dom';
import ActaMinimaModal from "./ActaMinimaModal";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "@/shared/Util";
import { useItem } from "@/components/ItemProvider/ItemContext";

const General = ({ item, isConsulta, isTabF, itemToUse, ref }) => {
  const location = useLocation();
  const [tiposAudiencia, setTiposAudiencia] = useState([]);
  const [salas, setSalas] = useState([]);
  const [motivos, setMotivos] = useState([]);
  const [estatusAudiencias, setEstatusAudiencias] = useState([]);
  const [selectedEstatus, setSelectedEstatus] = useState("");
  const [horaInicio, setHoraInicio] = useState(null);
  const [horaFin, setHoraFin] = useState(null);
  const [selectedCheckboxes, setSelectedCheckboxes] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSala, setSelectedSala] = useState(null);
  const [selectedTipoAudiencia, setSelectedTipoAudiencia] = useState(null);
  console.log(item);

  const fechaAudienciaPasada = item?.fechaHora ? (() => {
    const hoy = new Date();
    const fechaAudiencia = new Date(item.fechaHora);
    return (
      hoy.getFullYear() > fechaAudiencia.getFullYear() ||
      (hoy.getFullYear() === fechaAudiencia.getFullYear() && hoy.getMonth() > fechaAudiencia.getMonth()) ||
      (hoy.getFullYear() === fechaAudiencia.getFullYear() && hoy.getMonth() === fechaAudiencia.getMonth() && hoy.getDate() >= fechaAudiencia.getDate())
    );
  })() : false;
  const [desahogos, setDesahogos] = useState([]);
  const [selectedValues, setSelectedValues] = useState([]);
  const [selectedMotivoRetraso, setSelectedMotivoRetraso] = useState("");
  const [selectedParteNoPresentada, setSelectedParteNoPresentada] = useState("");
  const { showSnackbar } = useSnackbar();
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    file: "",
  });

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  const navigate = useNavigate();
  const { item: itemHook, setItem: setItemHook } = useItem();

  const handleOpenModal = (id, item) => {
    setSelectedId(id);
    setSelectedItem(item);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedId(null);
  };

  const handleFileUploaded = (file) => {
    guardarActaMinima(file, item.id)
      .then(() => {
        showSnackbar("Acta Mínima subida con éxito", "success");
        closeModal();
      })
      .catch((error) => {
        console.error("Error al subir el Acta Mínima:", error);
        showSnackbar("Error al subir el Acta Mínima", "error");
      });
    console.log('File uploaded successfully:', file);
    setFormData({ ...formData, file });
  };

  const handleFileGet = async () => {

    try {
      const documento = await getActaMinima(item.id);
      downloadPdf(documento);
    } catch (error) {
      console.error("Error al generar el documento:", error);
      showSnackbar("¡Algo salió mal!", "error");
    }
  };


  const handleActualizarAudiencia = async () => {

    const audienciaData = {
      idAudiencia: item?.id,
      idTipoAudiencia: selectedTipoAudiencia?.id || undefined,
      idSala: selectedSala?.id || undefined,
      motivoRetraso: selectedMotivoRetraso || undefined,
      resultadoDesahogo: [
        ...Object.entries(selectedCheckboxes)
          .filter(([key, value]) => value)
          .map(([key, value]) => (key === "Otro" ? value : key)),
      ]
        .filter(Boolean)
        .join(",") || undefined,
      actores: selectedParteNoPresentada || undefined,
      estatusAudiencia: selectedEstatus || undefined
    };

    let dataSend = new FormData();

    dataSend.append("file", formData.file);
    try {
      if (formData.file !== "") {
        await createActaMinima(dataSend, audienciaData.idAudiencia);
      }
      await audienciaTabGeneral(audienciaData);
      showSnackbar('Audiencia actualizada con éxito', 'success');
      isTabF ? navigate('/api/bandeja/expediente', {
        state: {
          carpetaId: itemToUse?.carpetaId || itemToUse?.idCarpeta,
          tabnav: 3,
          from: location.state?.from || '/api/bandeja/expediente'
        }
      }) : navigate('/api/bandeja/audiencias');;
    } catch (error) {
      showSnackbar('Error al actualizar la audiencia', 'error');
    }
  };

  useImperativeHandle(ref, () => ({
    handleActualizarAudiencia,
  }));

  const handleIniciar = async () => {
    const now = new Date();
    setHoraInicio(now);
    try {
      await setHoraAudiencia(item.id, now.toISOString(), true);
    } catch (error) {
      const msg =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        "No se pudo iniciar la audiencia.";
      showSnackbar(msg, "info");
    }
  };

  const handleTerminar = async () => {
    const now = new Date();
    setHoraFin(now);
    try {
      await setHoraAudiencia(item.id, now.toISOString(), false);
    } catch (error) {
    }
  };


  useEffect(() => {
    const loadTiposAudiencia = async () => {
      try {
        const data = await fetchTipoAudienciasAutocomplete();
        setTiposAudiencia(data);
      } catch (error) {
      }
    };
    loadTiposAudiencia();
  }, []);

  useEffect(() => {
    const loadSalas = async () => {

      try {
        const data = await fetchSalasbyJuzgado(item.id);
        setSalas(data);
      } catch (error) {
      }
    };
    loadSalas();
  }, []);

  useEffect(() => {
    const loadMotivos = async () => {

      try {
        const data = await fetchAudienciasMotivos();
        setMotivos(data);
      } catch (error) {
      }
    };

    loadMotivos();
  }, []);

  useEffect(() => {
    const loadEstatusAudiencias = async () => {

      try {
        const data = await fetchEstatusAudiencias();
        setEstatusAudiencias(data);
      } catch (error) {
      }
    };

    loadEstatusAudiencias();
  }, []);

  useEffect(() => {
    const loadDesahogos = async () => {

      try {
        const data = await fetchDesahogoAudiencias();
        setDesahogos(data);
      } catch (error) {
      }
    };

    loadDesahogos();
  }, []);

  useEffect(() => {
    if (item) {
      setSelectedEstatus(item.estatus || "");
    }
  }, [item]);

  useEffect(() => {
    if (selectedEstatus !== "DESAHOGADA") {
      setSelectedCheckboxes({});
    }
  }, [selectedEstatus]);

  useEffect(() => {
    if (item && Array.isArray(tiposAudiencia)) {
      setSelectedTipoAudiencia(
        tiposAudiencia.find(tipo => tipo.nombre === item.tipoAudiencia) || null
      );
    }
  }, [item, tiposAudiencia]);

  useEffect(() => {
    if (item && Array.isArray(salas)) {
      setSelectedSala(
        salas.find(sala => sala.nombre === item.lugar) || null
      );
    }
  }, [item, salas]);

  const handleChange = (event) => {
    setSelectedEstatus(event.target.value);
  };

  const handleRefresh = () => {
  };

  const handleCheckboxChange = (id) => {
    setSelectedValues((prevSelected) =>
      prevSelected.includes(id)
        ? prevSelected.filter((value) => value !== id)
        : [...prevSelected, id]
    );
  };

  const handleMotivoRetrasoChange = (event) => {
    setSelectedMotivoRetraso(event.target.value);
  };

  const handleParteNoPresentadaChange = (event) => {
    setSelectedParteNoPresentada(event.target.value);
  };

  const handleCrearAcuerdo = () => {
    const carpetaId = itemToUse?.carpetaId || itemToUse?.idCarpeta || item?.carpetaId || item?.idCarpeta;
    if (!carpetaId) {
      showSnackbar("No fue posible identificar el expediente de la audiencia.", "error");
      return;
    }

    const itemSend = {
      ...(itemToUse || item),
      carpetaId
    };

    setItemHook(itemSend);
    const DATA_STATE = {
      carpetaId: itemSend.carpetaId,
      tabnav: 2,
      from: location.state?.from || '/api/bandeja/expediente'
    };
    navigate('/api/bandeja/expediente', { state: DATA_STATE })

  }

  const handleProgramarNuevaAudiencia = () => {
    navigate('/api/bandeja/audiencias/crearAudiencias');
  }

  return (
    <Box sx={{ padding: 3 }}>
      <Grid container spacing={2}>
        <Grid container spacing={2} sx={{ marginBottom: 5 }}>
          <Grid size={{ xs: 4 }}>
            <Typography variant="subtitle1">Tipo de audiencia</Typography>
            <Autocomplete
              fullWidth
              options={tiposAudiencia}
              getOptionLabel={(option) => option.nombre || ""}
              value={selectedTipoAudiencia}
              onChange={(event, newValue) => {
                setSelectedTipoAudiencia(newValue);
              }}
              renderInput={(params) => <TextField {...params}
                disabled={isConsulta} />}
            />
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Typography variant="subtitle1">Sala</Typography>
            <Autocomplete
              fullWidth
              options={salas}
              disabled={true}
              getOptionLabel={(option) => option.nombre || ""}
              value={selectedSala}
              onChange={(event, newValue) => {
                setSelectedSala(newValue);
              }}
              renderInput={(params) => <TextField {...params}
                disabled={true} />}
            />
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Typography variant="subtitle1">
              Fecha y hora programada para la audiencia
            </Typography>
            <Typography>{item.fechaHora ? new Date(item.fechaHora).toLocaleString() : null}</Typography>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ marginBottom: 5 }}>
          <Grid size={{ xs: 4 }}>
            <Typography variant="subtitle1">Motivo del retraso</Typography>
            <Select
              fullWidth
              value={selectedMotivoRetraso}
              onChange={handleMotivoRetrasoChange}
              displayEmpty
              disabled={!fechaAudienciaPasada || isConsulta}
              renderValue={(selected) => {
                const motivoSeleccionado = motivos.find((motivo) => motivo.clave === selected);
                return motivoSeleccionado ? motivoSeleccionado.etiqueta : "Seleccione uno";
              }}
            >
              {motivos.length > 0 ? (
                motivos.map((motivo) => (
                  <MenuItem key={motivo.clave} value={motivo.clave}>
                    {motivo.etiqueta}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>Cargando motivos...</MenuItem>
              )}
            </Select>
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Typography variant="subtitle1">Hora de inicio de la audiencia</Typography>
            <Grid size={{ xs: 12 }} sx={{ display: "flex", justifyContent: "flex-start" }}>
              <Button
                variant="contained"
                className="button-save"
                onClick={handleIniciar}
                disabled={!fechaAudienciaPasada || isConsulta}
                sx={{
                  cursor: (!fechaAudienciaPasada || isConsulta) ? "not-allowed" : "pointer",
                  "&.Mui-disabled": {
                    cursor: "not-allowed",
                    pointerEvents: "auto",
                  },
                }}
              >
                Iniciar
              </Button>
              {(item.horaInicioAudiencia || horaInicio) && (
                <Typography sx={{ marginLeft: 2 }}>
                  {item.horaInicioAudiencia || horaInicio.toLocaleTimeString()}
                </Typography>
              )}
            </Grid>
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Typography variant="subtitle1">Hora de fin de la audiencia</Typography>
            <Grid size={{ xs: 12 }} sx={{ display: "flex", justifyContent: "flex-start" }}>
              <Button
                variant="contained"
                className="button-close"
                onClick={handleTerminar}
                disabled={!fechaAudienciaPasada || isConsulta}
                sx={{
                  cursor: (!fechaAudienciaPasada || isConsulta) ? "not-allowed" : "pointer",
                  "&.Mui-disabled": {
                    cursor: "not-allowed",
                    pointerEvents: "auto",
                  },
                }}
              >
                Terminar
              </Button>
              {(item.horaFinAudiencia || horaFin) && (
                <Typography sx={{ marginLeft: 2 }}>
                  {item.horaFinAudiencia || horaFin.toLocaleTimeString()}
                </Typography>
              )}
            </Grid>
          </Grid>
        </Grid>

        <Typography variant="subtitle1" sx={{ marginBottom: 1 }}>
          Estatus de la audiencia
        </Typography>
        <Grid container spacing={2} sx={{ marginBottom: 5 }}>
          <Grid size={{ xs: 8 }} sx={{ display: "flex", flexDirection: "center" }}>
            <Select
              labelId="estatus-audiencia-label"
              id="estatus-audiencia"
              value={selectedEstatus}
              onChange={handleChange}
              sx={{
                width: "100%",
                cursor: (!fechaAudienciaPasada || isConsulta) ? "not-allowed" : "pointer",
                "&.Mui-disabled": {
                  cursor: "not-allowed",
                  pointerEvents: "auto",
                },
              }}
              disabled={!fechaAudienciaPasada || isConsulta}
            >
              {estatusAudiencias.map((estatus) => (
                <MenuItem key={estatus} value={estatus}>
                  {estatus.charAt(0).toUpperCase() + estatus.slice(1).toLowerCase()}
                </MenuItem>
              ))}
            </Select>
            {selectedEstatus === "DIFERIDA" && (
              <Grid size={{ xs: 6 }} sx={{ display: "flex", alignItems: "center" }}>
                <Button
                  variant="contained"
                  className="button-save"
                  onClick={() => handleOpenModal(item.id, item)}
                  sx={{ marginLeft: 2, nwhiteSpace: "nowrap", padding: "6px 16px" }}
                  disabled={!fechaAudienciaPasada || isConsulta}
                >
                  Reprogramar audiencia
                </Button>
              </Grid>
            )}
            {selectedEstatus === "INCOMPARECENCIA" && (
              <Select
                fullWidth
                value={selectedParteNoPresentada}
                onChange={handleParteNoPresentadaChange}
                displayEmpty
                renderValue={(selected) => {
                  return selected
                    ? selected.charAt(0).toUpperCase() + selected.slice(1).toLowerCase()
                    : "Parte que no se presentó";
                }}
                sx={{ marginLeft: 2, width: "300px" }}
                disabled={isConsulta}
              >
                <MenuItem value="ACTOR">Actor</MenuItem>
                <MenuItem value="DEMANDADO">Demandado</MenuItem>
                <MenuItem value="AMBOS">Ambos</MenuItem>
              </Select>
            )}
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ marginBottom: 5 }}>

          {
            
            <Grid size={{ xs: 4 }}>
               <Button fullWidth variant="contained" onClick={openModal} className="button-save" disabled={isConsulta} >
            Subir Acta Mínima
          </Button>
                      <ActaMinimaModal
            isModalOpen={isModalOpen}
            setModalOpen={setIsModalOpen} // Control modal open state
            onClose={closeModal} // Control modal close state
            handleAceptar={handleFileUploaded} // Handle file upload
          />
        </Grid>
            
          }



          <Grid size={{ xs: 6 }}>
            <Button fullWidth variant="contained" className="button-save" disabled={!fechaAudienciaPasada || isConsulta} onClick={handleCrearAcuerdo}
              sx={{
                cursor: (!fechaAudienciaPasada || isConsulta) ? "not-allowed" : "pointer",
                "&.Mui-disabled": {
                  cursor: "not-allowed",
                  pointerEvents: "auto",
                },
              }} >
              Crear Acuerdo
            </Button>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Button fullWidth variant="contained" className="button-save" disabled={!fechaAudienciaPasada || isConsulta} onClick={handleProgramarNuevaAudiencia}
              sx={{
                cursor: (!fechaAudienciaPasada || isConsulta) ? "not-allowed" : "pointer",
                "&.Mui-disabled": {
                  cursor: "not-allowed",
                  pointerEvents: "auto",
                },
              }}
            >
              Programar nueva audiencia
            </Button>
          </Grid>
        </Grid>

        <Grid size={{ xs: 12 }} sx={{ marginBottom: 5 }}>
          <Typography variant="subtitle1">Resultados del Desahogo:</Typography>
          <Grid container spacing={1}>
            {desahogos.map((desahogo) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={desahogo.id}>
                {desahogo.desahogoAudiencia === "Otro" ? (
                  <TextField
                    fullWidth
                    label="Otro"
                    value={selectedCheckboxes["Otro"] || ""}
                    onChange={(e) => {
                      setSelectedCheckboxes((prev) => ({
                        ...prev,
                        Otro: e.target.value,
                      }));
                    }}
                    disabled={!fechaAudienciaPasada || selectedEstatus !== "DESAHOGADA" || isConsulta}
                  />
                ) : (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={!!selectedCheckboxes[desahogo.desahogoAudiencia]}
                        onChange={(e) => {
                          setSelectedCheckboxes((prev) => ({
                            ...prev,
                            [desahogo.desahogoAudiencia]: e.target.checked,
                          }));
                        }}
                        disabled={!fechaAudienciaPasada || selectedEstatus !== "DESAHOGADA" || isConsulta}
                      />
                    }
                    label={desahogo.desahogoAudiencia}
                  />
                )}
              </Grid>
            ))}
          </Grid>
        </Grid>


      </Grid>
      <ModalDiferirReprogramar
        open={modalOpen}
        onClose={handleCloseModal}
        id={selectedId}
        item={selectedItem}
        handleRefresh={handleRefresh}

      />
    </Box>
  );
};

export default General;
