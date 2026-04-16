import { useState } from 'react';
import {
  Button, MenuItem, Select, FormControl, InputLabel,
  Grid2, Typography, Box } from '@mui/material';
import CrearLista from '../ModalesGrid/CrearLista';
import { getReporteLista, createLista, getNotificacionesTurnado } from "@/shared/services/NotificacionService";
import { downloadPdf } from "@/shared/Util";
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import ModalTurnado from '@/components/ModalTurnarPersonalJuzgado/ModalTurnar';

export default function NotificacionFiltros({
  tipo, setTipo, estado,
  setEstadoNotificacion, isButtonEnabled, cantidadNotificaciones,
  selectedIds, setSendRutaModal, data
}) {
  const { showSnackbar } = useSnackbar();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openTurnado, setOpenTurnado] = useState(false);
  const [turnadoData, setTurnadoData] = useState([]);

  // Opciones dinámicas de estado según tipo
  const getEstadoOptions = () => {
    switch (tipo) {
      case 'DOMICILIO':
        return [
          { value: 'POR_NOTIFICAR', label: 'Por notificar' }
        ];
      case 'CORREO_ELECTRONICO':
        return [
          { value: 'POR_LEER', label: 'Por leer' },
          { value: 'LEIDOS', label: 'Leídos' }
        ];
      default:
        return [
          { value: 'PENDIENTE_DE_ASIGNAR', label: 'Pendiente de asignar' },
          { value: 'ASIGNADO', label: 'Asignado' }
        ];
    }
  };

  const estadoOptions = getEstadoOptions();
  const isEstadoValid = estadoOptions.some(opt => opt.value === estado);

  const handleSaveList = async (selectedDate) => {
    try {
      await createLista({ notificacionIds: selectedIds, fechaVencimiento: selectedDate });
      showSnackbar('Lista creada exitosamente.', 'success');

      const filteredData = (data?.content || []).filter(item => selectedIds.includes(item.id));
      try {
        const notificaciones = await getNotificacionesTurnado(filteredData.map(item => item.carpetaId));
        const filteredByNotificaciones = filteredData.filter(item => notificaciones.includes(item.carpetaId));
        if (filteredByNotificaciones.length > 0) {
          setTurnadoData(filteredByNotificaciones);
          setOpenTurnado(true);
        }
      } catch (error) {
        console.error('Error al obtener las notificaciones:', error);
      }
    } catch {
      showSnackbar('Error al crear la lista', 'error');
    }
  };

  const handleDescargarListaButton = async () => {
    try {
      let response = await getReporteLista();
      downloadPdf(response);
    } catch (error) {
      console.error('Error al Descargar Lista de registros en ruta', error);
    }
  };

  const handleChangeTipo = (e) => {
    const nuevoTipo = e.target.value;
    setTipo(nuevoTipo);

    if (nuevoTipo === 'DOMICILIO') {
      setEstadoNotificacion('POR_NOTIFICAR');
    } else if (nuevoTipo === 'CORREO_ELECTRONICO') {
      setEstadoNotificacion('POR_LEER');
    } else {
      setEstadoNotificacion('PENDIENTE_DE_ASIGNAR');
    }
  };

  return (
    <>
      <Grid2 container spacing={2} alignItems="center" justifyContent="flex-end">
        <Grid2>
          <Box display="flex" alignItems="center">
            <Typography sx={{ marginRight: 1 }}>Tipo:</Typography>
            <FormControl sx={{ width: 300, marginRight: 5 }}>
              <InputLabel>Tipo</InputLabel>
              <Select value={tipo} onChange={handleChangeTipo} label="TIPO">
                <MenuItem value="ESTRADO">Estrado</MenuItem>
                <MenuItem value="CORREO_ELECTRONICO">Correo electrónico</MenuItem>
                <MenuItem value="DOMICILIO">Domicilio</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Grid2>

        <Grid2>
          <Box display="flex" alignItems="center">
            <Typography sx={{ marginRight: 1 }}>Ver:</Typography>
            <FormControl sx={{ width: 300, marginRight: 5 }}>
              <InputLabel>Ver</InputLabel>
              <Select
                value={isEstadoValid ? estado : ''}
                onChange={(e) => setEstadoNotificacion(e.target.value)}
                label="Ver"
              >
                {estadoOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Grid2>

        {tipo === 'DOMICILIO' && estado === 'EN_RUTA' && (
          <Grid2>
            <Button
              type="button"
              variant="contained"
              className="button-save"
              onClick={handleDescargarListaButton}
            >
              Descargar lista
            </Button>
          </Grid2>
        )}

        {tipo !== 'CORREO_ELECTRONICO' && tipo !== 'DOMICILIO' && (
          <Grid2>
            <Button
              type="button"
              variant="contained"
              className="button-save"
              onClick={() => setIsModalOpen(true)}
              disabled={!isButtonEnabled}
            >
              Crear lista
            </Button>
          </Grid2>
        )}
      </Grid2>

      <CrearLista
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        cantidadNotificaciones={cantidadNotificaciones}
        onSave={handleSaveList}
      />

      <ModalTurnado
        open={openTurnado}
        onClose={() => setOpenTurnado(false)}
        data={turnadoData}
        handleRefresh={() => {}}
        subTitle="Notificaciones completadas, Turnar ¿Expediente?"
      />
    </>
  );
}
