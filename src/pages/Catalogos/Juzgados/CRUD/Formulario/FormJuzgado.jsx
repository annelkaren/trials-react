import { useState, useEffect } from 'react';
import { TextField, Grid, FormHelperText, FormControlLabel, MenuItem, Select, InputLabel, FormControl, Checkbox } from '@mui/material';
import { validateFields } from '@/components/Alert/ValidationRequired/validationRequired';
import { useNavigate } from 'react-router-dom';
import { fetchMaterias } from '@/pages/Catalogos/Materias/MateriasService';
import { addJuzgado, fetchJuzgadoById, fetchJuzgadosActive, updateJuzgado } from '@/shared/services/JuzgadosService';
import SelectAllTransferList from '@/components/TransferList/TransferListTipoJuicio';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import Acciones from '@/components/Acciones/Acciones';
import Breadcrumbs from '@/components/Breadcrumb/breadcrumbs';
import { fetchSedesDomicilio } from "@/shared/services/SedeService";
import { fetchTipoJuicioByMateria } from "@/shared/services/TipoJuicioService";

const FormJuzgado = ({ token, onAddJuzgado, juzgadoId }) => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const [juzgado, setJuzgado] = useState({
    id: '',
    nombre: '',
    estado: '',
    materiaId: '',
    sedeId: '',
    contadorAsignaciones: '',
    maxAsignacionesRonda: '',
    instanciaJuzgado: '',
    shortName: '',
    juzgadoPadreId: '',
    nomenclatura: '',
  });

  const [materias, setMaterias] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [tipoJuicio, setTipoJuicio] = useState([]);
  const [materiaId, setMateriaId] = useState(null);
  const [tipoJuicioSelected, setTipoJuicioSelected] = useState([]);
  const [juzgadosPadre, setJuzgadosPadre] = useState([]);
  const [contadoresJuzgados, setContadoresJuzgados] = useState({});
  const [errorMessages, setErrorMessages] = useState({});
  const [esExhorto, setEsExhorto] = useState(false);
  const [esArchivoJudicial, setEsArchivoJudicial] = useState(false);

  useEffect(() => {
    loadMaterias();
    loadSedesAndDomicilios();
    loadJuzgadosPadre();

    if (juzgadoId) {
      getById(juzgadoId);
    } else {
      resetForm();
      setJuzgado((prevData) => ({
        ...prevData,
        estado: 'ACTIVE',
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, onAddJuzgado, juzgadoId]);

  const loadMaterias = async () => {
    try {
      const materiasResponse = await fetchMaterias(token);
      setMaterias(materiasResponse);
    } catch (error) {
      console.error('Error al obtener materias:', error);
    }
  };

  const loadSedesAndDomicilios = async () => {
    try {
      const response = await fetchSedesDomicilio(token);
      if (response && Array.isArray(response.content)) {
        setSedes(response.content);
      } else {
        console.error('La respuesta no contiene un array en content:', response);
      }
    } catch (error) {
      console.error('Error al obtener las sedes:', error);
    }
  };

  const loadJuzgadosPadre = async () => {
    try {
      const response = await fetchJuzgadosActive();
      setJuzgadosPadre(response || []);
    } catch (error) {
      console.error('Error al obtener juzgados padre:', error);
    }
  };

  const buildContadoresMap = (contadores = []) => {
    return contadores.reduce((acc, item) => {
      if (!item.tipoJuicioId) {
        return acc;
      }
      acc[item.tipoJuicioId] = {
        tipoJuicioId: item.tipoJuicioId,
        contadorAsignaciones: item.contadorAsignaciones ?? 0,
        maxAsignaciones: item.maxAsignaciones ?? '',
      };
      return acc;
    }, {});
  };

  const getById = async (id) => {
    try {
      const response = await fetchJuzgadoById(id);
      const instancia = response.instanciaJuzgado;
      const mappedInstancia = String(instancia);

      setJuzgado({
        ...response,
        instanciaJuzgado: mappedInstancia,
        shortName: response.shortName || '',
        juzgadoPadreId: response.juzgadoPadreId || '',
      });

      const objMateriaId = response.materiaId;
      setMateriaId(objMateriaId);
      setTipoJuicioSelected(response.tipoJuicios || []);
      setContadoresJuzgados(buildContadoresMap(response.contadoresJuzgados || []));
      getTiposJuicioByMateriaId(objMateriaId, response.tipoJuicios || []);

      setEsExhorto(response.materiaId === 350);
      setEsArchivoJudicial(response.instanciaJuzgado === 3);
    } catch (error) {
      console.error('Error al obtener el juzgado:', error);
    }
  };

  const getTiposJuicioByMateriaId = async (id, tiposJuicios = []) => {
    try {
      const tipoJuiciosResponse = await fetchTipoJuicioByMateria(id);
      const tiposJuicioDisponibles = tipoJuiciosResponse
        .filter((tjr) => !tiposJuicios.find((tjs) => tjs.id === tjr.id));
      setTipoJuicio(tiposJuicioDisponibles);
    } catch (error) {
      console.error('Error al obtener tipos de juicio:', error);
    }
  };

  const resetForm = () => {
    setMateriaId(null);
    setTipoJuicioSelected([]);
    setContadoresJuzgados({});
    setJuzgado({
      id: '',
      nombre: '',
      estado: 'ACTIVE',
      materiaId: '',
      sedeId: '',
      contadorAsignaciones: '',
      maxAsignacionesRonda: '',
      instanciaJuzgado: '',
      shortName: '',
      juzgadoPadreId: '',
      nomenclatura: '',
    });
    setErrorMessages({});
    setEsExhorto(false);
    setEsArchivoJudicial(false);
  };

  const selectedMateria = materias.find((materia) => materia.id === materiaId);
  const isMercantilMateria = (selectedMateria?.nombre || '').toLowerCase().includes('mercantil');
  const isSpecialTipoJuicio = (tipo) => {
    return isMercantilMateria && tipo?.tipoSistemaId === 101;
  }

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setJuzgado({
      ...juzgado,
      [name]: value,
    });
    setErrorMessages({
      ...errorMessages,
      [name]: '',
    });

    if (name === 'instanciaJuzgado' && (value === '3' || value === 3)) {
      setEsArchivoJudicial(true);
      setEsExhorto(false);
      setMateriaId(null);
      setTipoJuicioSelected([]);
      setContadoresJuzgados({});
      return;
    }

    if (name === 'materiaId') {
      setMateriaId(value);
      setTipoJuicioSelected([]);
      setContadoresJuzgados({});

      const materiaSeleccionada = materias.find((materia) => materia.id === value);
      try {
        const tiposJuicio = await fetchTipoJuicioByMateria(value);
        setTipoJuicio(tiposJuicio);
      } catch (error) {
        console.error('Error al cargar tipos de juicio:', error);
      }

      if (materiaSeleccionada && materiaSeleccionada.nombre === 'EXHORTO') {
        setEsExhorto(true);
        setEsArchivoJudicial(false);
      } else {
        setEsExhorto(false);
      }
    }
  };

  const handleSpecialCounterChange = (tipoJuicioId, maxAsignaciones) => {
    setContadoresJuzgados((prev) => ({
      ...prev,
      [tipoJuicioId]: {
        tipoJuicioId,
        contadorAsignaciones: prev[tipoJuicioId]?.contadorAsignaciones ?? 0,
        maxAsignaciones,
      },
    }));
  };

  const handleRemoveTipoJuicio = (tipoJuicioId) => {
    setContadoresJuzgados((prev) => {
      const updated = { ...prev };
      delete updated[tipoJuicioId];
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const juiciosSeleccionados = tipoJuicioSelected;
    const juiciosEspeciales = juiciosSeleccionados.filter((tj) => isSpecialTipoJuicio(tj));
    const tieneJuiciosNoEspeciales = juiciosSeleccionados.some((tj) => !isSpecialTipoJuicio(tj));

    const rules = {
      nombre: { required: true },
      estado: { required: true },
      materiaId: { required: !esArchivoJudicial },
      sedeId: { required: true },
      maxAsignacionesRonda: { required: !esArchivoJudicial && tieneJuiciosNoEspeciales },
      instanciaJuzgado: { required: !esExhorto },
    };

    const errors = validateFields(juzgado, rules, showSnackbar);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    if (!esArchivoJudicial && juiciosSeleccionados.length === 0) {
      errors.tipoJuicio = 'Debe seleccionar al menos un tipo de juicio';
      showSnackbar('Debe seleccionar al menos un tipo de juicio', 'error');
      setErrorMessages(errors);
      return;
    }

    if (!esArchivoJudicial && tieneJuiciosNoEspeciales && Number(juzgado.maxAsignacionesRonda) < 0) {
      errors.maxAsignacionesRonda = 'El maximo de asignaciones debe ser un numero positivo';
      showSnackbar('El maximo de asignaciones debe ser un numero positivo', 'error');
      setErrorMessages(errors);
      return;
    }

    const tipoJuiciosIds = juiciosSeleccionados.map((obj) => ({ id: obj.id }));
    const juzgadoPadreIdValue = juzgado.juzgadoPadreId === '' ? null : Number(juzgado.juzgadoPadreId);

    if (juzgado.id && juzgadoPadreIdValue !== null && Number(juzgado.id) === juzgadoPadreIdValue) {
      errors.juzgadoPadreId = 'Un juzgado no puede ser su propio juzgado padre';
      showSnackbar('Un juzgado no puede ser su propio juzgado padre', 'error');
      setErrorMessages(errors);
      return;
    }

    const contadoresEspeciales = juiciosEspeciales.map((tipo) => ({
      tipoJuicioId: tipo.id,
      contadorAsignaciones: contadoresJuzgados[tipo.id]?.contadorAsignaciones ?? 0,
      maxAsignaciones: contadoresJuzgados[tipo.id]?.maxAsignaciones === ''
        ? null
        : Number(contadoresJuzgados[tipo.id]?.maxAsignaciones),
    }));

    const hayMaximoInvalido = contadoresEspeciales.some((contador) =>
      contador.maxAsignaciones === null || contador.maxAsignaciones < 0 || Number.isNaN(contador.maxAsignaciones));

    if (hayMaximoInvalido) {
      errors.tipoJuicio = 'Debe capturar el maximo de asignaciones para cada juicio oral mercantil';
      showSnackbar('Debe capturar el maximo de asignaciones para cada juicio oral mercantil', 'error');
      setErrorMessages(errors);
      return;
    }

    const formData = {
      ...juzgado,
      shortName: juzgado.shortName?.trim() || null,
      materia: { id: materiaId },
      sede: { id: juzgado.sedeId },
      tipoJuicios: tipoJuiciosIds,
      instanciaJuzgado: esExhorto ? '2' : juzgado.instanciaJuzgado,
      contadoresJuzgados: contadoresEspeciales,
      juzgadoPadre: juzgadoPadreIdValue ? { id: juzgadoPadreIdValue } : null,
    };

    try {
      if (juzgado.id) {
        if (!esArchivoJudicial && !tipoJuiciosIds.length) {
          showSnackbar('Error al enviar tipos de juicio', 'error');
          return;
        }
        await updateJuzgado(formData);
        showSnackbar('Registro actualizado con exito', 'success');
      } else {
        await addJuzgado(formData);
        showSnackbar('Registro guardado con exito', 'success');
      }

      if (onAddJuzgado) {
        onAddJuzgado();
      }

      resetForm();
    } catch (error) {
      console.error('Error al guardar juzgado:', error);

      if (error.response && error.response.status === 409) {
        const backendMessage = error.response.data?.[0]?.message;
        showSnackbar(backendMessage || 'No pueden existir 2 juzgados con el mismo nombre', 'error');
        setErrorMessages({
          ...errorMessages,
          nombre: backendMessage?.toLowerCase().includes('mismo nombre') ? 'Nombre de juzgado ya existe' : errorMessages.nombre,
        });
      } else {
        showSnackbar('Algo salio mal', 'error');
      }
    }
  };

  const handleCancel = () => {
    navigate('/api/core/juzgados');
  };

  return (
    <form onSubmit={handleSubmit}>
      <Acciones accion1={handleSubmit} accion2={handleCancel} hasDateAndTime={false} />
      <Grid className='box-sombra'>
        <Breadcrumbs mode="title" className="title2" />
        <Grid container spacing={2} sx={{ marginTop: 1 }}>
          <Grid size={{ xs: 12, sm: 6, md: 8 }}>
            <TextField
              name="nombre"
              label="Nombre"
              variant="outlined"
              fullWidth
              value={juzgado.nombre}
              onChange={handleChange}
              error={!!errorMessages.nombre}
            />
            {errorMessages.nombre && <FormHelperText error>{errorMessages.nombre}</FormHelperText>}
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              name="shortName"
              label="Nombre corto"
              variant="outlined"
              fullWidth
              value={juzgado.shortName}
              onChange={handleChange}
              error={!!errorMessages.shortName}
            />
            {errorMessages.shortName && <FormHelperText error>{errorMessages.shortName}</FormHelperText>}
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 8 }}>
            <FormControl fullWidth variant="outlined" error={!!errorMessages.sedeId}>
              <InputLabel id="sede-label">Domicilio</InputLabel>
              <Select
                labelId="sede-label"
                name="sedeId"
                value={juzgado.sedeId}
                onChange={handleChange}
                label="Domicilio"
              >
                {sedes.map((sede) => (
                  <MenuItem key={sede.sedeId} value={sede.sedeId}>
                    {sede.sedeNombre}, C.{sede.calle}, No.{sede.exterior}, Col:{sede.colonia}, {sede.estadoRepublica}, CP:{sede.codigoPostal}
                  </MenuItem>
                ))}
              </Select>
              {errorMessages.sedeId && <FormHelperText>{errorMessages.sedeId}</FormHelperText>}
            </FormControl>
          </Grid>

          {juzgado.instanciaJuzgado !== 3 && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth variant="outlined" error={!!errorMessages.materiaId}>
                <InputLabel id="materia-label">Materia</InputLabel>
                <Select
                  labelId="materia-label"
                  name="materiaId"
                  value={juzgado.materiaId}
                  onChange={handleChange}
                  label="Materia"
                >
                  {materias.map((materia) => (
                    <MenuItem key={materia.id} value={materia.id}>{materia.nombre}</MenuItem>
                  ))}
                </Select>
                {errorMessages.materiaId && <FormHelperText>{errorMessages.materiaId}</FormHelperText>}
              </FormControl>
            </Grid>
          )}

          {!esExhorto && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth variant="outlined" error={!!errorMessages.instanciaJuzgado}>
                <InputLabel id="instancia-label">Instancia</InputLabel>
                <Select
                  labelId="instancia-label"
                  name="instanciaJuzgado"
                  value={juzgado.instanciaJuzgado}
                  onChange={handleChange}
                  label="Instancia"
                >
                  <MenuItem value="0">1era Instancia</MenuItem>
                  <MenuItem value="1">2da Instancia</MenuItem>
                  <MenuItem value="2">Exhorto</MenuItem>
                  <MenuItem value="3">N/A</MenuItem>
                  <MenuItem value="4">Central de Comisarios</MenuItem>
                  <MenuItem value="5">Unidad de Gestión</MenuItem>
                </Select>
                {errorMessages.instanciaJuzgado && <FormHelperText>{errorMessages.instanciaJuzgado}</FormHelperText>}
              </FormControl>
            </Grid>
          )}

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth variant="outlined" error={!!errorMessages.juzgadoPadreId}>
              <InputLabel id="juzgado-padre-label">Juzgado padre</InputLabel>
              <Select
                labelId="juzgado-padre-label"
                name="juzgadoPadreId"
                value={juzgado.juzgadoPadreId}
                onChange={handleChange}
                label="Juzgado padre"
                disabled={juzgado.instanciaJuzgado !== "1"}
              >
                <MenuItem value="">Ninguno</MenuItem>
                {juzgadosPadre
                  .filter((juzgadoPadre) => Number(juzgadoPadre.id) !== Number(juzgado.id))
                  .map((juzgadoPadre) => (
                    <MenuItem key={juzgadoPadre.id} value={juzgadoPadre.id}>{juzgadoPadre.nombre}</MenuItem>
                  ))}
              </Select>
              {errorMessages.juzgadoPadreId && <FormHelperText>{errorMessages.juzgadoPadreId}</FormHelperText>}
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                name="nomenclatura"
                label="Nomenclatura de Carpeta"
                variant="outlined"
                fullWidth
                value={juzgado.nomenclatura}
                onChange={handleChange}
                error={!!errorMessages.nomenclatura}
              />
              {errorMessages.nomenclatura && <FormHelperText error>{errorMessages.nomenclatura}</FormHelperText>}
          </Grid>
          {juzgado.instanciaJuzgado !== 3 && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                name="contadorAsignaciones"
                label="Contador de asignaciones"
                variant="outlined"
                disabled
                fullWidth
                value={juzgado.contadorAsignaciones}
                onChange={handleChange}
                error={!!errorMessages.contadorAsignaciones}
              />
              {errorMessages.contadorAsignaciones && <FormHelperText error>{errorMessages.contadorAsignaciones}</FormHelperText>}
            </Grid>
          )}

          {juzgado.instanciaJuzgado !== 3 && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                name="maxAsignacionesRonda"
                label="Maximo de asignaciones"
                type="number"
                inputProps={{ min: 0 }}
                variant="outlined"
                fullWidth
                value={juzgado.maxAsignacionesRonda}
                onChange={handleChange}
                error={!!errorMessages.maxAsignacionesRonda}
              />
              {errorMessages.maxAsignacionesRonda && <FormHelperText error>{errorMessages.maxAsignacionesRonda}</FormHelperText>}
            </Grid>
          )}

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth variant="outlined">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={juzgado.estado === 'ACTIVE'}
                    onChange={(event) => handleChange({
                      target: {
                        name: 'estado',
                        value: event.target.checked ? 'ACTIVE' : 'INACTIVE'
                      }
                    })}
                    color="primary"
                  />
                }
                label="Activar organo jurisdiccional"
              />
              {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
            </FormControl>
          </Grid>


          {juzgado.instanciaJuzgado !== 3 && (
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <p style={{ color: 'error.main', margin: '0 0 8px 0', fontSize: '0.875rem', textAlign: 'center' }}>
                {errorMessages.tipoJuicio}
              </p>
              <SelectAllTransferList
                variant="tableCounters"
                itemList={tipoJuicio}
                materiaId={materiaId}
                tipoJuicioSelected={tipoJuicioSelected}
                setTipoJuicioSelected={setTipoJuicioSelected}
                contadoresJuzgados={contadoresJuzgados}
                isSpecialTipoJuicio={isSpecialTipoJuicio}
                onSpecialCounterChange={handleSpecialCounterChange}
                onRemoveTipoJuicio={handleRemoveTipoJuicio}
              />
            </Grid>
          )}
        </Grid>
      </Grid>
    </form>
  );
};

export default FormJuzgado;
