import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Autocomplete, Button, Card, CardHeader, Checkbox,
  Divider, FormControl, FormControlLabel, FormHelperText, FormLabel,
  Grid, InputLabel, List, ListItemButton, ListItemIcon, ListItemText,
  MenuItem, Radio, RadioGroup, Select, TextField
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchSalasById, findAllBloques, create, update } from '@/shared/services/SalasService';
import { fetchAllJueces, fetchAllJuecesFromSala } from "@/shared/services/PersonasService";
import { fetchJuzgadosAutocomplete } from "@/shared/services/JuzgadosService";
import { findAllSecretariosByJuzgado } from '@/shared/services/SalasService';

import { validateFields } from '@/components/Alert/ValidationRequired/validationRequired';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';

import Acciones from '@/components/Acciones/Acciones';
import Breadcrumbs from '@/components/Breadcrumb/breadcrumbs';
import ConfirmationExit from '@/components/Alert/ConfirmationExit';

/* ==========================
   Constantes y helpers
========================== */

const DEFAULT_JUEZ = { id: '0', nombreCompleto: 'Por asignar' };
const normalizeId = (id) => (id === null || id === undefined ? '' : String(id));

const buildInitialForm = () => ({
  id: undefined,
  nombre: '',
  estado: 'ACTIVE',
  juez: DEFAULT_JUEZ,
  bloque: null,
  juzgado: null,
  version: null,
});

const getSecretarioKey = (s) => normalizeId(s?.personaId ?? s?.id);


const pickComparable = (f) => ({
  nombre: f.nombre ?? '',
  estado: f.estado ?? '',
  juezId: f.juez?.id ?? '',
  bloqueId: f.bloque?.id ?? '',
  juzgadoId: f.juzgado?.id ?? '',
  secretariosIds: (f.secretariosIds ?? []).slice().sort(),
});

const splitByAssigned = (all, assigned) => {
  const assignedKeys = new Set((assigned || []).map((s) => s.key));
  const right = (assigned || []).map((s) => ({ ...s }));
  const left = (all || []).filter((s) => !assignedKeys.has(s.key));
  return { left, right };
};


/* ==========================
   Transfer List Secretarios
========================== */

const not = (a, b) => a.filter((x) => !b.some((y) => y.key === x.key));
const intersection = (a, b) => a.filter((x) => b.some((y) => y.key === x.key));


const SecretariosTransfer = ({
  left,
  right,
  setLeft,
  setRight,
  checked,
  setChecked,
  titleLeft = 'Disponibles',
  titleRight = 'Asignados',
}) => {
  const leftChecked = intersection(checked, left);
  const rightChecked = intersection(checked, right);

  const handleToggle = (item) => () => {
    const exists = checked.some((c) => c.key === item.key);
    setChecked(exists ? checked.filter((c) => c.key !== item.key) : [...checked, item]);
  };

  const moveRight = () => {
    setRight([...right, ...leftChecked]);
    setLeft(not(left, leftChecked));
    setChecked(not(checked, leftChecked));
  };

  const moveLeft = () => {
    setLeft([...left, ...rightChecked]);
    setRight(not(right, rightChecked));
    setChecked(not(checked, rightChecked));
  };

  const customList = (title, items) => (
    <Card sx={{ width: '100%', height: 320, overflow: 'auto' }}>
      <CardHeader sx={{ px: 2, py: 1 }} title={`${title} (${items.length})`} />
      <Divider />
      <List dense component="div" role="list">
        {items.map((item) => (
          <ListItemButton key={item.key} role="listitem" onClick={handleToggle(item)}>
            <ListItemIcon>
              <Checkbox checked={checked.some((c) => c.key === item.key)} tabIndex={-1} disableRipple />
            </ListItemIcon>
            <ListItemText primary={item.nombreCompleto ?? item.nombre ?? `ID ${item.id}`} />
          </ListItemButton>
        ))}
      </List>
    </Card>
  );

  return (
    <Grid container spacing={2} alignItems="center">
      <Grid size={{ xs: 12, md: 5 }}>
        {customList(titleLeft, left)}
      </Grid>

      <Grid size={{ xs: 12, md: 2 }}>
        <Grid container direction="column" alignItems="center" gap={1}>
          <Button variant="contained" onClick={moveRight} disabled={leftChecked.length === 0} fullWidth>
            &gt;
          </Button>
          <Button variant="contained" onClick={moveLeft} disabled={rightChecked.length === 0} fullWidth>
            &lt;
          </Button>
        </Grid>
      </Grid>

      <Grid size={{ xs: 12, md: 5 }}>
        {customList(titleRight, right)}
      </Grid>
    </Grid>
  );
};

/* ==========================
   Componente principal
========================== */

const FormSala = ({ onAdd, onEdit }) => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const [formData, setFormData] = useState(buildInitialForm);

  const [bloques, setBloques] = useState([]);
  const [juzgados, setJuzgados] = useState([]);
  const [jueces, setJueces] = useState([DEFAULT_JUEZ]);

  // Secretarios
  const [secretarios, setSecretarios] = useState([]); // catálogo completo del juzgado actual
  const [leftSecretarios, setLeftSecretarios] = useState([]);
  const [rightSecretarios, setRightSecretarios] = useState([]);
  const [checkedSecretarios, setCheckedSecretarios] = useState([]);

  const [errorMessages, setErrorMessages] = useState({});
  const [dialogMessage, setDialogMessage] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const initialSnapshotRef = useRef(null);

  const sortedJuzgados = useMemo(() => {
    return [...(juzgados || [])].sort((a, b) => (a.materia || '').localeCompare(b.materia || ''));
  }, [juzgados]);

  /* ====== Cargas ====== */

  const loadBloques = async () => {
    try {
      const data = await findAllBloques();
      setBloques(data || []);
    } catch (e) {
      console.error('Error al obtener los bloques:', e);
      showSnackbar('Error al cargar bloques', 'error');
      setBloques([]);
    }
  };

  const loadJuzgados = async () => {
    try {
      const data = await fetchJuzgadosAutocomplete(0, 1000, '', '');
      const normalized = (data || []).map((j) => ({ ...j, id: normalizeId(j.id) }));
      setJuzgados(normalized);
    } catch (e) {
      console.error('Error al obtener juzgados:', e);
      showSnackbar('Error al cargar juzgados', 'error');
      setJuzgados([]);
    }
  };

  const loadJueces = async (juzgadoId, currentJuez = null) => {
    try {
      const data = await fetchAllJuecesFromSala(juzgadoId);
      const normalized = (data || []).map((j) => ({ ...j, id: normalizeId(j.id) }));

      if (currentJuez && currentJuez.id) {
        const currentIdStr = normalizeId(currentJuez.id);
        const exists = normalized.some((j) => j.id === currentIdStr);
        if (!exists) {
          normalized.push({
            id: currentIdStr,
            nombreCompleto: `${currentJuez.nombre || ''} ${currentJuez.apellidoPaterno || ''} ${currentJuez.apellidoMaterno || ''}`.trim() || `Juez ID: ${currentIdStr}`
          });
        }
      }

      setJueces([DEFAULT_JUEZ, ...normalized]);
    } catch (e) {
      console.error('Error al obtener jueces:', e);
      showSnackbar('Error al cargar jueces', 'error');
      setJueces([DEFAULT_JUEZ]);
    }
  };

  const loadSecretarios = async (juzgadoId) => {
    try {
      const data = await findAllSecretariosByJuzgado(juzgadoId);
      const normalized = (data || []).map((s) => ({
        ...s,
        id: normalizeId(s.id),
        key: getSecretarioKey(s),
      }));

      setSecretarios(normalized);
      setLeftSecretarios(normalized);
      return normalized;
    } catch (e) {
      console.error('Error al obtener los secretarios:', e);
      showSnackbar('Error al cargar secretarios', 'error');
      setSecretarios([]);
      setLeftSecretarios([]);
      return [];
    }
  };

  const mapSalaToForm = (sala) => {
    const juezId = sala?.juez?.id ? normalizeId(sala.juez.id) : DEFAULT_JUEZ.id;

    return {
      id: sala?.id,
      nombre: sala?.nombre ?? '',
      estado: sala?.estado ?? 'ACTIVE',
      juez: sala?.juez ? { id: juezId } : { id: DEFAULT_JUEZ.id },
      bloque: sala?.bloque ? { id: normalizeId(sala.bloque.id) } : null,
      juzgado: sala?.juzgado ? { ...sala.juzgado, id: normalizeId(sala.juzgado.id) } : null,
      version: sala?.version ?? null,

      // helper solo para snapshot y comparación
      secretariosIds: (sala?.secretarios || []).map((s) => normalizeId(s.id)),
    };
  };

  const getSalaById = async (id) => {
    const sala = await fetchSalasById(id);

    const juzgadoId = sala?.juzgado?.id ? normalizeId(sala.juzgado.id) : null;

    // Cargar jueces y secretarios del juzgado (y devolver el catálogo para evitar race conditions con setState)
    if (juzgadoId) {
      const [, secretariosCatalogo] = await Promise.all([loadJueces(juzgadoId, sala.juez), loadSecretarios(juzgadoId)]);
      return { sala, secretariosCatalogo };
    }

    setJueces([DEFAULT_JUEZ]);
    setSecretarios([]);
    setLeftSecretarios([]);
    setRightSecretarios([]);

    return { sala, secretariosCatalogo: [] };
  };

  const resetForm = () => {
    const next = buildInitialForm();
    setFormData(next);
    setErrorMessages({});
    setJueces([DEFAULT_JUEZ]);

    setSecretarios([]);
    setLeftSecretarios([]);
    setRightSecretarios([]);
    setCheckedSecretarios([]);

    initialSnapshotRef.current = next;
  };

  const isDirty = () => {
    const snap = initialSnapshotRef.current;
    if (!snap) return false;

    const now = {
      ...formData,
      secretariosIds: rightSecretarios.map((s) => normalizeId(s.id)),
    };

    return JSON.stringify(pickComparable(now)) !== JSON.stringify(pickComparable(snap));
  };

  /* ====== Init ====== */

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        await Promise.all([loadBloques(), loadJuzgados()]);

        if (!isMounted) return;

        if (onEdit) {
          const { sala, secretariosCatalogo } = await getSalaById(onEdit.id);
          if (!isMounted) return;

          const nextForm = mapSalaToForm(sala);
          setFormData(nextForm);

          // split secretarios: catálogo vs asignados
          const assigned = (sala?.secretarios || []).map((s) => ({
            ...s,
            id: normalizeId(s.personaId),
            personaId: normalizeId(s.personaId),
            key: getSecretarioKey(s),
          }));

          const { left, right } = splitByAssigned(secretariosCatalogo, assigned);
          setLeftSecretarios(left);
          setRightSecretarios(right);
          setCheckedSecretarios([]);

          const snap = {
            ...nextForm,
            secretariosIds: right.map((s) => normalizeId(s.id)),
          };
          initialSnapshotRef.current = snap;
        } else {
          const next = buildInitialForm();
          setFormData(next);
          initialSnapshotRef.current = next;

          setJueces([DEFAULT_JUEZ]);
          setSecretarios([]);
          setLeftSecretarios([]);
          setRightSecretarios([]);
          setCheckedSecretarios([]);
        }
      } catch (e) {
        console.error('Error al inicializar formulario:', e);
        showSnackbar('Error al cargar la información de la sala', 'error');
      }
    };

    init();

    return () => {
      isMounted = false;
    };
  }, [onEdit]);

  /* ====== Handlers ====== */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBloqueChange = (event) => {
    const id = normalizeId(event.target.value);
    setFormData((prev) => ({ ...prev, bloque: id ? { id } : null }));
  };

  const handleJuzgadoChange = async (_event, item) => {
    const nextJuzgado = item ?? null;

    // Reset secretarios al cambiar juzgado
    setCheckedSecretarios([]);
    setRightSecretarios([]);
    setLeftSecretarios([]);
    setSecretarios([]);

    setFormData((prev) => ({
      ...prev,
      juzgado: nextJuzgado ? { ...nextJuzgado, id: normalizeId(nextJuzgado.id) } : null,
      juez: DEFAULT_JUEZ,
      estado: 'INACTIVE',
    }));

    if (nextJuzgado?.id) {
      const juzgadoId = normalizeId(nextJuzgado.id);
      await Promise.all([loadJueces(juzgadoId), loadSecretarios(juzgadoId)]);
      // leftSecretarios ya queda con catálogo; right vacío ✅
    } else {
      setJueces([DEFAULT_JUEZ]);
      setSecretarios([]);
      setLeftSecretarios([]);
      setRightSecretarios([]);
    }
  };

  const handleJuecesChange = (event) => {
    const juezId = normalizeId(event.target.value) || DEFAULT_JUEZ.id;

    setFormData((prev) => {
      const nextEstado = juezId === DEFAULT_JUEZ.id ? 'INACTIVE' : prev.estado || 'ACTIVE';
      return { ...prev, juez: { id: juezId }, estado: nextEstado };
    });
  };

  /* ====== Submit/Cancel ====== */
  const validId = (value) => value === 0 ? null : value;
  const handleSubmit = async () => {
    const rules = {
      estado: { required: true },
      juez: { required: true },
      bloque: { required: true },
      juzgado: { required: true },
    };

    const errors = validateFields(formData, rules, showSnackbar);
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    try {
      const payload = {
        salaId: formData.id || null,
        bloqueId: formData.bloque?.id ? parseInt(formData.bloque.id) : null,
        estado: formData.estado,
        juezId: formData.juez?.id ? validId(parseInt(formData.juez.id)) : null,
        juzgadoId: formData.juzgado?.id ? parseInt(formData.juzgado.id) : null,
        secretarios: rightSecretarios.map((s) => parseInt(s.id)),
      };

      if (payload.salaId) {
        await update(payload);
        showSnackbar('Registro actualizado con éxito', 'success');
      } else {
        await create(payload);
        showSnackbar('Registro guardado con éxito', 'success');
      }

      if (onAdd) onAdd();

      // snapshot actualizado
      initialSnapshotRef.current = {
        ...formData,
        secretariosIds: rightSecretarios.map((s) => normalizeId(s.id)),
      };

      navigate('/api/core/salas');
    } catch (e) {
      if (e.response.status === 409) {
        showSnackbar(e.response.data.detail, 'info');
        return
      }

      console.error('Error al guardar:', e);

      showSnackbar('¡Algo salió mal!', 'error');
    }
  };

  const handleCancel = () => {
    if (isDirty()) {
      setDialogMessage('¿Estás seguro que deseas salir sin guardar los cambios?');
      setDialogOpen(true);
      return;
    }
    navigate('/api/core/salas');
  };

  const handleCloseDialog = () => setDialogOpen(false);
  const handleConfirmExit = () => navigate('/api/core/salas');

  /* ====== Render ====== */

  return (
    <form>
      <Acciones accion1={handleSubmit} accion2={handleCancel} hasDateAndTime={false} />

      <Grid className="box-sombra">
        <Breadcrumbs mode="title" className="title2" />
        <Grid container spacing={2} sx={{ marginTop: 1 }}>
          {formData.nombre !== '' && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth variant="outlined">
                <TextField
                  name="nombre"
                  label="Nombre"
                  variant="outlined"
                  fullWidth
                  value={formData.nombre}
                  onChange={handleChange}
                  error={!!errorMessages.nombre}
                  helperText={errorMessages.nombre}
                  disabled
                />
              </FormControl>
            </Grid>
          )}

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth variant="outlined" error={!!errorMessages.juzgado}>
              <Autocomplete
                options={sortedJuzgados}
                getOptionLabel={(option) => option?.nombre ?? ''}
                groupBy={(option) => option?.materia ?? ''}
                isOptionEqualToValue={(option, value) => normalizeId(option?.id) === normalizeId(value?.id)}
                value={formData?.juzgado}
                onChange={handleJuzgadoChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Juzgado"
                    variant="outlined"
                    error={!!errorMessages.juzgado}
                    helperText={errorMessages.juzgado}
                  />
                )}
              />
              {errorMessages.juzgado && <FormHelperText>{errorMessages.juzgado}</FormHelperText>}
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth variant="outlined" error={!!errorMessages.juez}>
              <InputLabel id="select-jueces-label">Juez</InputLabel>
              <Select
                labelId="select-jueces-label"
                value={normalizeId(formData.juez?.id || DEFAULT_JUEZ.id)}
                onChange={handleJuecesChange}
                required
                label="Juez"
              >
                {jueces.map((j) => (
                  <MenuItem key={j.id} value={normalizeId(j.id)}>
                    {j.nombreCompleto}
                  </MenuItem>
                ))}
              </Select>
              {errorMessages.juez && <FormHelperText>{errorMessages.juez}</FormHelperText>}
            </FormControl>
          </Grid>

          {formData.nombre === '' && <Grid size={{ xs: 12, sm: 6, md: 4 }} />}

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth component="fieldset" margin="normal" error={!!errorMessages.bloque}>
              <FormLabel component="legend">Horario</FormLabel>
              <RadioGroup value={formData.bloque?.id || ''} onChange={handleBloqueChange}>
                {bloques.map((b) => (
                  <FormControlLabel
                    key={b.id}
                    value={normalizeId(b.id)}
                    control={<Radio />}
                    label={`${b.horaInicial} - ${b.horaFinal}`}
                  />
                ))}
              </RadioGroup>
              {errorMessages.bloque && <FormHelperText>{errorMessages.bloque}</FormHelperText>}
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth variant="outlined">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.estado === 'ACTIVE'}
                    disabled={formData.juez?.id === DEFAULT_JUEZ.id || !formData.juez?.id}
                    onChange={(event) =>
                      handleChange({
                        target: {
                          name: 'estado',
                          value: event.target.checked ? 'ACTIVE' : 'INACTIVE',
                        },
                      })
                    }
                    color="primary"
                  />
                }
                label="Activar sala"
              />
              {errorMessages.estado && <FormHelperText>{errorMessages.estado}</FormHelperText>}
            </FormControl>
          </Grid>

          {/* ✅ NUEVO BLOQUE: SECRETARIOS */}
          <Grid size={{ xs: 12 }}>
            <FormLabel sx={{ mb: 1, display: 'block' }}>Secretarios</FormLabel>

            <SecretariosTransfer
              left={leftSecretarios}
              right={rightSecretarios}
              setLeft={setLeftSecretarios}
              setRight={setRightSecretarios}
              checked={checkedSecretarios}
              setChecked={setCheckedSecretarios}
            />

            <FormHelperText sx={{ mt: 1 }}>
              Los secretarios en “Asignados” quedarán vinculados a la sala
            </FormHelperText>
          </Grid>
        </Grid>
      </Grid>

      <ConfirmationExit open={dialogOpen} onClose={handleCloseDialog} onConfirm={handleConfirmExit} message={dialogMessage} />
    </form>
  );
};

export default FormSala;
