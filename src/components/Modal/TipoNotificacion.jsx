import { useState, useEffect, useRef } from 'react';
import {
  Modal as MuiModal, Box, Typography,
  Divider, Select, MenuItem, Checkbox, FormControlLabel, TextField, Button,
  IconButton, Grid2, InputLabel, FormControl
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { getCorreoByPersonaDocumentoId } from '@/shared/services/NotificacionesService';
import { getTipoNotificacion } from '@/shared/services/NotificacionesService';
import { getDomicilioByPersonaDocumentoId } from '@/shared/services/NotificacionesService';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import { fetchEstados } from '@/shared/services/EstadosService';
import { fetchMunicipiosByEstadoId } from '@/shared/services/EstadosService';
import { createNotificacion } from '@/shared/services/NotificacionesService';
import { useNavigate } from 'react-router-dom';
import MapaGoogle from '../MapaGoogle/MapaGoogle';
const NotificationModal = ({ open, handleClose, personId, isDisabled, item, rowSelected, redirectPath, redirectState }) => {
  const [metodo, setMetodo] = useState('');
  const [correo, setCorreo] = useState('');
  const [tiposNotificacion, setTiposNotificacion] = useState([]);
  const [usarCorreoRegistrado, setUsarCorreoRegistrado] = useState(false);
  const [usarMismaDireccion, setUsarMismaDireccion] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [domicilio, setDomicilio] = useState({});
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [selectedEstado, setSelectedEstado] = useState('');
  const [selectedMunicipio, setSelectedMunicipio] = useState('');
  const [direccionSeleccionada, setDireccionSeleccionada] = useState(false);
  const [errores, setErrores] = useState({});
  const navigate = useNavigate();

  const notificacion = {
    personId,
    metodo: '',
    correo: '',
    estadoRepublica: selectedEstado,
    ciudad: '',
    calle: '',
    latitud: '',
    longitud: '',
    codigoPostal: '',
    municipio: selectedMunicipio,
    colonia: '',
    exterior: '',
    interior: '',
    idDomicilio: null,
    usarCorreoRegistrado: false,
  }

  const [ciudad, setCiudad] = useState('');
  const [calle, setCalle] = useState('');
  const [codigoPostal, setCodigoPostal] = useState('');
  const [colonia, setColonia] = useState('');
  const [exterior, setExterior] = useState('');
  const [interior, setInterior] = useState('');
  const [latitud, setLatitud] = useState('');
  const [longitud, setLongitud] = useState('');
  const [idDomicilio, setIdDomicilio] = useState('');
  const inputRef = useRef();
  const [direccion, setDireccion] = useState("");

  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    const loadEstados = async () => {

      try {
        const estadosData = await fetchEstados();
        setEstados(estadosData);
      } catch (error) {
        console.error('Error al obtener los estados:', error);
        showSnackbar('Error al cargar los estados.', 'error');
      }
    };

    if (open) {
      loadEstados();
    }
  }, [open, showSnackbar]);

  const handleMethodChange = (e) => {
    setMetodo(e.target.value);
    if (e.target.value !== '1') {
      setUsarCorreoRegistrado(false);
      setCorreo('');
    }
  };

  const handleCheckboxChange = (e) => {
    const checked = e.target.checked;
    setUsarCorreoRegistrado(checked);
    if (!checked) {
      setCorreo('');
    }
  };

  const handleCheckboxChangeDireccion = (e) => {
    const checked = e.target.checked;
    setUsarMismaDireccion(checked);
    if (checked) {
      getDomicilio();
    } else {
      setDomicilio(null);
      setSelectedEstado('');
      setSelectedMunicipio('');
      setCalle('');
      setCodigoPostal('');
      setColonia('');
      setExterior('');
      setInterior('');
    }
  };

  const handleSave = async () => {
    notificacion.metodo = metodo;
    notificacion.correo = correo;
    notificacion.estadoRepublica = selectedEstado;
    notificacion.ciudad = ciudad;
    notificacion.calle = calle;
    notificacion.latitud = latitud;
    notificacion.longitud = longitud;
    notificacion.codigoPostal = codigoPostal;
    notificacion.municipio = selectedMunicipio;
    notificacion.colonia = colonia;
    notificacion.exterior = exterior;
    notificacion.interior = interior;
    notificacion.idDomicilio = idDomicilio;
    notificacion.usarCorreoRegistrado = usarCorreoRegistrado;
    const nuevosErrores = {};
    if (metodo === 2) {
      if (!selectedEstado) nuevosErrores.estado = "Estado requerido";
      if (!selectedMunicipio) nuevosErrores.municipio = "Municipio requerido";
      if (!ciudad) nuevosErrores.ciudad = "Ciudad requerida";
      if (!calle) nuevosErrores.calle = "Calle requerida";
      if (!colonia) nuevosErrores.colonia = "Colonia requerida";
      if (!codigoPostal) nuevosErrores.codigoPostal = "Código postal requerido";
      if (!exterior) nuevosErrores.exterior = "Número exterior requerido";
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      const primerCampo = Object.values(nuevosErrores)[0];
      showSnackbar(`Falta capturar: ${primerCampo}`, "error");
      return;
    }

    setErrores({});

    try {
      await createNotificacion(notificacion);
      showSnackbar('Notificación creada exitosamente.', 'success');
      handleClose();
      if (redirectPath) {
        navigate(redirectPath, { state: redirectState });
      } else {
        navigate("/api/bandeja/expediente/", {
          state: { carpetaId: item?.carpetaId }
        });
      }
    } catch (error) {
      console.error('Error al guardar la notificación:', error);
      showSnackbar('Error al crear la notificación.', 'error');
    }
  };

  const handleCancelClick = () => {
    handleClose();
  };
  const resetForm = () => {
    setMetodo('');
    setCorreo('');
    setUsarCorreoRegistrado(false);
    setDomicilio(null);
    setSelectedEstado('');
    setSelectedMunicipio('');
    setDomicilio(null);
    setLatitud('');
    setLongitud('');
    setCodigoPostal('');
    setUsarMismaDireccion(false);
    setCiudad('');
    setColonia('');
    setIdDomicilio(null);
    setCalle('');
    setInterior('');
    setExterior('');
    setDireccionSeleccionada(false);
  };

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  useEffect(() => {
    const getCorreo = async () => {
      // Solo corre cuando está marcada y hay personId
      if (!usarCorreoRegistrado || !personId) return;

      try {
        const correo = await getCorreoByPersonaDocumentoId(personId);

        // Si NO hay correo: avisar, desmarcar y limpiar
        if (!correo) {
          showSnackbar("No se tiene registrado un correo electrónico", "error");
          setCorreo("");                 // opcional: limpia el input
          setUsarCorreoRegistrado(false); // desmarca el check
          return;
        }

        // Si sí hay correo: setearlo
        setCorreo(correo);
      } catch (error) {
        console.error("Error al obtener el correo:", error?.message || error);
        showSnackbar(error?.message || "Error al obtener el correo.", "error");
        setUsarCorreoRegistrado(false);
      }
    };

    getCorreo();
  }, [usarCorreoRegistrado, personId]);


  useEffect(() => {
    const fetchTipoNotificacion = async () => {
      try {
        if (!open) return;

        const data = await getTipoNotificacion();
        setTiposNotificacion(data);

        // Guardas
        const notif = rowSelected?.notificacionData;
        if (!notif) return;

        // 1) Calcular el ordinal (metodo) usando "data" (NO el state)
        const found = data.find(
          (t) => t.descripcion === notif.tipoNotificacion
        );

        const metodoOrdinal = found ? found.ordinal : "";
        setMetodo(metodoOrdinal);

        // 2) Prefill según metodoOrdinal (usa la variable local, no el state "metodo")
        if (metodoOrdinal === 1) {
          setCorreo(notif.correoNotificacion ?? "");

        } else {
          setCorreo("");
          setUsarCorreoRegistrado(false);
        }

        if (metodoOrdinal === 2 || metodoOrdinal === 4) {
          const dom = notif.domicilio;
          setCiudad(dom?.ciudad ?? "");
          setCalle(dom?.calle ?? "");
          setColonia(dom?.colonia ?? "");
          setExterior(dom?.exterior ?? "");
          setInterior(dom?.interior ?? "");
          setCodigoPostal(dom?.codigoPostal ?? "");
          setLatitud(dom?.latitud ?? "");
          setLongitud(dom?.longitud ?? "");
          setIdDomicilio(dom?.id ?? null);
          setSelectedEstado(dom?.estadoRepublica ?? "");
          setSelectedMunicipio(dom?.municipio ?? "");
        }
      } catch (error) {
        console.error("Error al obtener los tipos de notificación:", error);
      }
    };

    fetchTipoNotificacion();
  }, [open, rowSelected]);

  const getDomicilio = async () => {
    if (personId) {
      try {
        const domicilio = await getDomicilioByPersonaDocumentoId(personId);
        if (domicilio) {
          setDomicilio(domicilio);
          setSelectedEstado(domicilio.estadoRepublica);
          setSelectedMunicipio(domicilio.municipio);
          setCalle(domicilio.calle);
          setCodigoPostal(domicilio.codigoPostal);
          setColonia(domicilio.colonia);
          setExterior(domicilio.exterior);
          setInterior(domicilio.interior);
          setIdDomicilio(domicilio.id);
        } else {
          showSnackbar("El participante no tiene un domicilio, ingresa uno nuevo", "error");
        }
      } catch (error) {
        console.error("Error al obtener el domicilio de la persona seleccionada:", error);
        showSnackbar("El participante no tiene un domicilio, ingresa uno nuevo", "error");
      }
    }
  };

  useEffect(() => {
    if (usarMismaDireccion && personId) {
      getDomicilio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usarMismaDireccion, personId]);

  useEffect(() => {
    if (selectedEstado) {
      const loadMunicipios = async () => {
        try {
          const estadoSeleccionado = estados.find((estado) => estado.name === selectedEstado);
          if (estadoSeleccionado) {
            const municipiosData = await fetchMunicipiosByEstadoId(estadoSeleccionado.id);
            setMunicipios(municipiosData);
          }
        } catch (error) {
          console.error('Error al obtener los municipios:', error);
        }
      };

      loadMunicipios();
    } else {
      setMunicipios([]);
    }
  }, [selectedEstado, estados]);

  useEffect(() => {
    if (!selectedEstado) {
      setSelectedEstado('');
      setSelectedMunicipio('');
    }
  }, [selectedEstado]);

  const handleDireccionSeleccionada = (direccion) => {
    setLatitud(direccion.latitud);
    setLongitud(direccion.longitud);
    setColonia(direccion.colonia);
    setCiudad(direccion.ciudad);
    setCalle(direccion.calle);
    setExterior(direccion.exterior);
    setCodigoPostal(direccion.codigoPostal);
    const estado = estados.find(e => e.name === direccion.estado);
    if (estado) setSelectedEstado(estado.name);
    setDireccionSeleccionada(true);
  }

  useEffect(() => {
    if (direccion.trim() === "") {
      setDireccionSeleccionada(false);
      setLatitud('');
      setLongitud('');
      setColonia('');
      setCiudad('');
      setCalle('');
      setExterior('');
      setInterior('');
      setCodigoPostal('');
      setSelectedEstado('');
      setSelectedMunicipio('');
    }
  }, [direccion]);



  return (
    <MuiModal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Box sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderRadius: 2,
        boxShadow: 24,
        width: metodo === 2 ? '98vw' : 600,
        maxWidth: metodo === 2 ? '98vw' : '100%',
        height: metodo === 2 ? '80vh' : 'auto',
        maxHeight: metodo === 2 ? '80vh' : 600,
        display: 'flex',
        flexDirection: 'column',
      }}>

        {/* Scrollable Content */}
        <Box sx={{ p: 4, overflowY: 'auto', flex: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight="bold">Notificación</Typography>
            <IconButton onClick={handleClose}><CloseIcon /></IconButton>
          </Box>
          <Divider sx={{ my: 2 }} />

          {/* Método */}
          {metodo !== 2 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1">Método:</Typography>

              <Select
                value={metodo}
                onChange={handleMethodChange}
                fullWidth
                sx={{ mt: 1 }}
                disabled={isDisabled}
                displayEmpty
                renderValue={(selected) => {
                  if (!selected && selected !== 0) {
                    return <em>Seleccione algún método de notificación</em>;
                  }

                  const metodoSeleccionado = tiposNotificacion.find(
                    (t) => t.ordinal === selected
                  );

                  return metodoSeleccionado?.descripcion || "No registrado";
                }}
              >


                {tiposNotificacion.map((tipo) => (
                  <MenuItem key={tipo.ordinal} value={tipo.ordinal}>
                    {tipo.descripcion}
                  </MenuItem>
                ))}
              </Select>
            </Box>

          )}

          {/* Correo */}
          {metodo === 1 && (
            <>
              <FormControlLabel
                control={<Checkbox checked={usarCorreoRegistrado} onChange={handleCheckboxChange} />}
                label="Usar correo registrado"
              />
              <TextField
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                label="Correo electrónico"
                fullWidth
              />
            </>
          )}

          {/* Domicilio */}
          {metodo === 2 && (
            <>
              <Grid2 container spacing={2} sx={{ mt: 2 }}>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel>Método</InputLabel>
                    <Select
                      value={metodo}
                      label="Método"
                      onChange={handleMethodChange}
                      disabled={isDisabled}
                    >
                      {tiposNotificacion.map((tipo) => (
                        <MenuItem key={tipo.ordinal} value={tipo.ordinal}>{tipo.descripcion}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <FormControlLabel
                    control={<Checkbox checked={usarMismaDireccion} onChange={handleCheckboxChangeDireccion} />}
                    label="Misma dirección del participante"
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, md: 8 }}>
                  <TextField
                    inputRef={inputRef}
                    label="Buscar dirección"
                    fullWidth
                    variant="outlined"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, md: 4 }}>
                  <TextField
                    value={codigoPostal}
                    onChange={(e) => setCodigoPostal(e.target.value)}
                    label="Código Postal"
                    fullWidth
                    error={!!errores.codigoPostal}
                    helperText={errores.codigoPostal}
                    disabled={!direccionSeleccionada}
                  />
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                  <FormControl fullWidth error={!!errores.estado} disabled={!direccionSeleccionada}>
                    <InputLabel>Estado</InputLabel>
                    <Select value={selectedEstado} onChange={(e) => setSelectedEstado(e.target.value)} label="Estado">
                      {estados.map((estado) => <MenuItem key={estado.id} value={estado.name}>{estado.name}</MenuItem>)}
                    </Select>
                    {errores.estado && <Typography color="error">{errores.estado}</Typography>}
                  </FormControl>

                  <FormControl fullWidth sx={{ mt: 2 }} error={!!errores.municipio} disabled={!direccionSeleccionada}>
                    <InputLabel>Municipio</InputLabel>
                    <Select value={selectedMunicipio} onChange={(e) => setSelectedMunicipio(e.target.value)} label="Municipio">
                      {municipios.map((mun) => <MenuItem key={mun.id} value={mun.name}>{mun.name}</MenuItem>)}
                    </Select>
                    {errores.municipio && <Typography color="error">{errores.municipio}</Typography>}
                  </FormControl>

                  <TextField sx={{ mt: 2 }} value={ciudad} onChange={(e) => setCiudad(e.target.value)} label="Ciudad" fullWidth error={!!errores.ciudad} helperText={errores.ciudad} disabled={!direccionSeleccionada} />
                </Grid2>

                <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField sx={{ mb: 2 }} value={calle} onChange={(e) => setCalle(e.target.value)} label="Calle" fullWidth error={!!errores.calle} helperText={errores.calle} disabled={!direccionSeleccionada} />

                  <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' }, mb: 2 }}>
                    <TextField
                      value={exterior}
                      onChange={(e) => setExterior(e.target.value)}
                      label="No. Exterior"
                      fullWidth
                      disabled={!direccionSeleccionada}
                      helperText={errores.exterior}
                      error={!!errores.exterior}
                    />
                    <TextField
                      value={interior}
                      onChange={(e) => setInterior(e.target.value)}
                      label="No. Interior"
                      fullWidth
                      disabled={!direccionSeleccionada}
                    />
                  </Box>

                  <TextField sx={{ mb: 2 }} value={colonia} onChange={(e) => setColonia(e.target.value)} label="Colonia" fullWidth error={!!errores.colonia} helperText={errores.colonia} disabled={!direccionSeleccionada} />
                </Grid2>

                <Grid2 size={{ xs: 12 }}>
                  <Box sx={{ height: 300 }}>
                    <MapaGoogle
                      inputRef={inputRef}
                      direccion={direccion}
                      onDireccionSeleccionada={handleDireccionSeleccionada}
                    />
                  </Box>
                </Grid2>
              </Grid2>

            </>
          )}
        </Box>

        {/* Botones Fijos */}
        <Box sx={{
          p: 2,
          borderTop: '1px solid #eee',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          bgcolor: '#fafafa',
        }}>
          <Button variant="contained" className="button-save" onClick={handleSave} disabled={isDisabled}>Guardar</Button>
          <Button variant="outlined" className="button-close" onClick={handleCancelClick}>Cancelar</Button>
        </Box>
      </Box>
    </MuiModal>
  );
};

export default NotificationModal;


