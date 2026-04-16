import { useEffect, useMemo, useState } from 'react';
import { Grid2 } from '@mui/material';
import List from '@mui/material/List';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import {
  Box,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  FormControl,
  InputLabel
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

function not(a, b) {
  return a.filter((value) => b.indexOf(value) === -1);
}

function intersection(a, b) {
  return a.filter((value) => b.indexOf(value) !== -1);
}

function union(a, b) {
  return [...a, ...not(b, a)];
}

function TransferListDefault(properties) {
  const [checked, setChecked] = useState([]);
  const [left, setLeft] = useState([]);
  const [right, setRight] = useState([]);

  const leftChecked = intersection(checked, left);
  const rightChecked = intersection(checked, right);

  useEffect(() => {
    setRight(properties.tipoJuicioSelected);
    if ('materiaId' in properties && properties.materiaId && Object.keys(properties.materiaId).length > 0) {
      let arrayLeft = properties.itemList
        .filter(item => item.materiaRecord?.id === properties.materiaId?.[0]?.id)
        .map(leftItem => leftItem.nombre);
      setLeft(not(arrayLeft, properties.tipoJuicioSelected));
    } else {
      setLeft(properties.itemList);
    }
  }, [properties.materiaId, properties.itemList, properties.tipoJuicioSelected]);

  const handleToggle = (value) => () => {
    const currentIndex = checked.indexOf(value);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };

  const numberOfChecked = (items) => intersection(checked, items).length;

  const handleToggleAll = (items) => () => {
    if (numberOfChecked(items) === items.length) {
      setChecked(not(checked, items));
    } else {
      setChecked(union(checked, items));
    }
  };

  const handleCheckedRight = () => {
    const newright = right.concat(leftChecked);
    setRight(newright);
    setLeft(not(left, leftChecked));
    setChecked(not(checked, leftChecked));
    properties.setTipoJuicioSelected(newright);
  };

  const handleCheckedLeft = () => {
    setLeft(left.concat(rightChecked));
    const newright = not(right, rightChecked);
    setRight(newright);
    setChecked(not(checked, rightChecked));
    properties.setTipoJuicioSelected(newright);
  };

  const customList = (title, items) => (
    <Card>
      <CardHeader
        sx={{ px: 2, py: 1 }}
        avatar={
          <Checkbox
            onClick={handleToggleAll(items)}
            checked={numberOfChecked(items) === items.length && items.length !== 0}
            indeterminate={numberOfChecked(items) !== items.length && numberOfChecked(items) !== 0}
            disabled={items.length === 0}
            inputProps={{ 'aria-label': 'all items selected' }}
          />
        }
        title={title}
        subheader={`${numberOfChecked(items)}/${items.length} seleccionados`}
      />
      <Divider />
      <List
        sx={{
          width: 300,
          height: 320,
          bgcolor: 'background.paper',
          overflow: 'auto',
        }}
        dense
        component="div"
        role="list"
      >
        {items.map((value) => {
          const labelId = `transfer-list-all-item-${value.id}-label`;
          return (
            <ListItemButton
              key={value.id}
              role="listitem"
              onClick={handleToggle(value)}
            >
              <ListItemIcon>
                <Checkbox
                  checked={checked.indexOf(value) !== -1}
                  tabIndex={-1}
                  disableRipple
                  inputProps={{ 'aria-labelledby': labelId }}
                />
              </ListItemIcon>
              <ListItemText id={labelId} primary={value.nombre} />
            </ListItemButton>
          );
        })}
      </List>
    </Card>
  );

  return (
    <Grid2
      container
      spacing={2}
      sx={{ justifyContent: 'center', alignItems: 'center', marginTop: 2 }}
    >
      <Grid2>{customList('Agregar tipo de juicio', left)}</Grid2>
      <Grid2>
        <Grid2 container direction="column" sx={{ alignItems: 'center' }}>
          <Button
            sx={{ my: 0.5 }}
            variant="outlined"
            size="small"
            onClick={handleCheckedRight}
            disabled={leftChecked.length === 0}
            aria-label="move selected right"
          >
            &gt;
          </Button>
          <Button
            sx={{ my: 0.5 }}
            variant="outlined"
            size="small"
            onClick={handleCheckedLeft}
            disabled={rightChecked.length === 0}
            aria-label="move selected left"
          >
            &lt;
          </Button>
        </Grid2>
      </Grid2>
      <Grid2>{customList('Tipo de juicios asignados', right)}</Grid2>
    </Grid2>
  );
}

function TransferListTableCounters(properties) {
  const [tipoJuicioIdToAdd, setTipoJuicioIdToAdd] = useState('');
  const selected = properties.tipoJuicioSelected || [];
  const contadores = properties.contadoresJuzgados || {};

  const available = useMemo(() => {
    const selectedIds = new Set(selected.map(t => t.id));
    return (properties.itemList || []).filter(t => !selectedIds.has(t.id));
  }, [properties.itemList, selected]);

  const handleAdd = () => {
    if (!tipoJuicioIdToAdd) {
      return;
    }
    const tipoJuicioId = Number(tipoJuicioIdToAdd);
    const tipoJuicio = available.find(item => item.id === tipoJuicioId);
    if (!tipoJuicio) {
      return;
    }
    properties.setTipoJuicioSelected([...selected, tipoJuicio]);
    setTipoJuicioIdToAdd('');
  };

  const handleRemove = (tipoJuicioId) => {
    properties.setTipoJuicioSelected(selected.filter(t => t.id !== tipoJuicioId));
    if (properties.onRemoveTipoJuicio) {
      properties.onRemoveTipoJuicio(tipoJuicioId);
    }
  };

  const isSpecial = (tipoJuicio) => {
    if (!properties.isSpecialTipoJuicio) {
      return false;
    }
    return properties.isSpecialTipoJuicio(tipoJuicio);
  };

  return (
    <Box sx={{ mt: 1 }}>
      <Grid2 container spacing={2} alignItems="center">
        <Grid2 size={{ xs: 12, md: 8 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="tipo-juicio-selector">Tipo de juicio</InputLabel>
            <Select
              labelId="tipo-juicio-selector"
              label="Tipo de juicio"
              value={tipoJuicioIdToAdd}
              onChange={(e) => setTipoJuicioIdToAdd(e.target.value)}
            >
              {available.map((tipoJuicio) => (
                <MenuItem key={tipoJuicio.id} value={tipoJuicio.id}>
                  {tipoJuicio.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid2>
        <Grid2 size={{ xs: 12, md: 4 }}>
          <Button fullWidth variant="outlined" onClick={handleAdd} disabled={!tipoJuicioIdToAdd}>
            Agregar tipo de juicio
          </Button>
        </Grid2>
      </Grid2>

      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Tipo de juicio</TableCell>
              <TableCell>Contador de asignaciones</TableCell>
              <TableCell>Maximo de asignaciones</TableCell>
              <TableCell align="center">Accion</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {selected.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography variant="body2" color="text.secondary">
                    No hay tipos de juicio asignados.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {selected.map((tipoJuicio) => {
              const counter = contadores[tipoJuicio.id] || { contadorAsignaciones: 0, maxAsignaciones: '' };
              const rowIsSpecial = isSpecial(tipoJuicio);
              return (
                <TableRow key={tipoJuicio.id}>
                  <TableCell>{tipoJuicio.nombre}</TableCell>
                  <TableCell sx={{ width: 220 }}>
                    {rowIsSpecial ? (
                      <TextField
                        size="small"
                        fullWidth
                        type="number"
                        value={counter.contadorAsignaciones ?? 0}
                        disabled
                      />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell sx={{ width: 240 }}>
                    {rowIsSpecial ? (
                      <TextField
                        size="small"
                        fullWidth
                        type="number"
                        value={counter.maxAsignaciones ?? ''}
                        onChange={(e) => {
                          if (properties.onSpecialCounterChange) {
                            properties.onSpecialCounterChange(tipoJuicio.id, e.target.value);
                          }
                        }}
                        inputProps={{ min: 0 }}
                      />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell align="center" sx={{ width: 120 }}>
                    <IconButton size="small" onClick={() => handleRemove(tipoJuicio.id)}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default function SelectAllTransferList(properties) {
  if (properties.variant === 'tableCounters') {
    return <TransferListTableCounters {...properties} />;
  }
  return <TransferListDefault {...properties} />;
}
