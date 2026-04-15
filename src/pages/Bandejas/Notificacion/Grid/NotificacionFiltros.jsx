import {  useState } from 'react';
import {
  Button, MenuItem, Select, FormControl, InputLabel,
  Grid, Typography, Box } from '@mui/material';
import CrearLista from '../ModalesGrid/CrearLista';
import { getReporteLista } from "@/shared/services/NotificacionService";
import { downloadPdf } from "@/shared/Util";

export default function NotificacionFiltros({
  tipo, setTipo, estado,
  setEstadoNotificacion, isButtonEnabled, cantidadNotificaciones,
  selectedIds, setSendRutaModal, data
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Opciones dinámicas de estado según tipo
  const getEstadoOptions = () => {
    switch (tipo) {
      case 'DOMICILIO':
        return [
          { value: 'POR_NOTIFICAR', label: 'Por notificar' }
          //{ value: 'EN_RUTA', label: 'En ruta' },
          //{ value: 'NOTIFICADOS', label: 'Notificados' }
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

  // Handlers
  const handleCreateList = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);
  const handleSaveList = () => setIsModalOpen(false);
  const handleDescargarListaButton = async () => {
    // Acción pendiente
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
      <Grid container spacing={2} alignItems="center" justifyContent="flex-end">
        {/* Filtro: Tipo */}
        <Grid item>
          <Box display="flex" alignItems="center">
            <Typography sx={{ marginRight: 1 }}>Tipo:</Typography>
            <FormControl sx={{ width: 300, marginRight: 5 }}>
              <InputLabel>Tipo</InputLabel>
              <Select
                value={tipo}
                onChange={handleChangeTipo}
                label="TIPO"
              >
                <MenuItem value="ESTRADO">Estrado</MenuItem>
                <MenuItem value="CORREO_ELECTRONICO">Correo electrónico</MenuItem>
                <MenuItem value="DOMICILIO">Domicilio</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Grid>

        {/* Filtro: Ver */}
        <Grid item>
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
        </Grid>

        {/* Botones según estado */}
        {
          /**
           * SE COMENTA PORQUE FALTA FUNCIONABILIDAD
           *  {tipo === 'DOMICILIO' && estado === 'POR_NOTIFICAR' && (
          <Grid item>
            <Button
              type="button"
              variant="contained"
              className="button-save"
              onClick={() => setSendRutaModal(true)}
              disabled={!isButtonEnabled}
            >
              En ruta
            </Button>
          </Grid>
        )}
           * 
           */

        }
       

        {tipo === 'DOMICILIO' && estado === 'EN_RUTA' && (
          <Grid item>
            <Button
              type="button"
              variant="contained"
              className="button-save"
              onClick={handleDescargarListaButton}

            >
              Descargar lista
            </Button>
          </Grid>
        )}

        {tipo !== 'CORREO_ELECTRONICO' && tipo !== 'DOMICILIO' && (
          <Grid item>
            <Button
              type="button"
              variant="contained"
              className="button-save"
              onClick={handleCreateList}
              disabled={!isButtonEnabled}
            >
              Crear lista
            </Button>
          </Grid>
        )}

        {/* Modal para crear lista */}
        <CrearLista
          isOpen={isModalOpen}
          handleClose={handleCloseModal}
          cantidadNotificaciones={cantidadNotificaciones}
          handleSave={handleSaveList}
          selectedIds={selectedIds}
          loadNotificacionData={() => { }} // Ya no se usa aquí
          data={data}
        />
      </Grid>
    </>
  );
}
