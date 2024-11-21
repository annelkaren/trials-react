import React, { useEffect, useState, useContext } from 'react';
import { Modal, Box, Typography, TextField, Select, MenuItem, Checkbox, FormControlLabel, Button, FormControl, FormHelperText } from "@mui/material";
import { fetchPiezas } from '../../shared/services/CarpetaService';
import { fetchNumeroPieza } from '../../shared/services/CarpetaService';
import { fetchPersonalTurnado } from '../../shared/services/PersonasService';
import { turnadoPersonalJuzgado } from '../../shared/services/DocumentoService';
import { fetchCatalogos } from '../../shared/services/CarpetaService';
import keycloakConf from '../../api/keycloakConf';
import { useToastAlert } from '../Alert/ToastAlertSave/ToastAlertSave'

const ModalPieza = ({ open, onClose, data, handleRefresh }) => {
  const [selectedTipoPieza, setSelectedTipoPieza] = useState("");
  const [selectedPersonal, setSelectedPersonal] = useState("");
  const [specifyTime, setSpecifyTime] = useState(false);
  const [urgent, setUrgent] = useState("NORMAL");
  const [time, setTime] = useState('');
  const [catalogoTipoPiezas, setCatalogTipoPiezas] = useState([]);
  const [listaPiezas, setListaPiezas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getToken } = useContext(keycloakConf);
  const [personalTurnadoOptions, setPersonalTurnadoOptions] = useState([]);
  const { showSnackbar, showConfirmDialog } = useToastAlert();

  const token = getToken();

  useEffect(() => {
    if (open) {
      const fetchCatalogoTipoPiezas = async () => {
        setLoading(true);
        try {
          const response = await fetchCatalogos(token, "catalogoTipoPiezas")
          setCatalogTipoPiezas(response);
        } catch (err) {
          setError('Error al cargar el catalogo de Tipos de Pieza');
        } finally {
          setLoading(false);
        }
      };

      const fetchListaPiezas = async () => {
        setLoading(true);
        try {
          const response = await fetchPiezas(token, {documentoId: data.id})
          setListaPiezas(response);
        } catch (err) {
          setError('Error al cargar el listado de Piezas de carpeta');
        } finally {
          setLoading(false);
        }
      };

      fetchCatalogoTipoPiezas();
      fetchListaPiezas();
    } else {
      setSelectedTipoPieza("");
      setSelectedPersonal("");
      setTime('');
      setSpecifyTime(false);
      setUrgent("NORMAL");
    }
  }, [open, token]); 

  const handleChangeTipoPieza = (event) => {
    const selectedTipoPiezaId = event.target.value;
    setSelectedTipoPieza(selectedTipoPiezaId);
    const selectedTipoPiezaData = catalogoTipoPiezas.find(tipoPieza => tipoPieza.clave === selectedTipoPiezaId);

  };

  const handleSpecifyTimeChange = (checked) => {
/*     setSpecifyTime(checked);
    if (!checked) {
      const selectedConceptData = conceptos.find(concepto => concepto.id === selectedConcept);
      if (selectedConceptData) {
        setTime(selectedConceptData.dias);
      }
    } else {
      setTime('');
    } */
  };

  const handleTimeChange = (e) => {
    const newValue = e.target.value;
    if (newValue >= 0 || newValue === '') {
      setTime(newValue);
    }
  };

  const handleUrgentChange = (e) => {
    setUrgent(e.target.checked ? "URGENTE" : "NORMAL");
  };

  const handleTurnado = async () => {
    const payload = data.map((item) => ({
      idDocumentoAsignado: item.id,
      idPersonalJuzgado: selectedPersonal,
      idTipoPieza: selectedTipoPieza,
      horas: specifyTime || time ? time : null,
      prioridad: urgent,
    }));

    try {
      await turnadoPersonalJuzgado(token, payload);
      showSnackbar('Documento turnado con éxito', 'success');
      handleRefresh();
      onClose("pieza");
    } catch (err) {
      console.error('Error al enviar el turnado:', err);
      setError('Error al enviar el turnado');
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 600,
        bgcolor: 'background.paper',
        boxShadow: 24,
        p: 4,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
      }}>
        <Typography variant="h7" align="left" sx={{ fontWeight: 'bold', mb: 2 }}>Adjuntar Pieza</Typography>
        <Typography sx={{ minWidth: 70 }}>Relacionada al expediente {data.expediente}</Typography>

        <Box display="flex" alignItems="center" gap={2} mt={2}>
          <Typography sx={{ minWidth: 100 }}>Adjuntar a: </Typography>
          <FormControl fullWidth size="small">
            <Select
              value={selectedPersonal}
              onChange={(event) => setSelectedPersonal(event.target.value)}
              displayEmpty
              sx={{ width: '100%' }}
              disabled={listaPiezas.length===0}
              renderValue={(selected) => {
                return selected ? listaPiezas.find(pieza => pieza.id === selected)?.expediente : <span style={{ color: "gray" }}>Selecciona uno</span>;
              }}
            >
              {loading ? (
                <MenuItem disabled>Cargando...</MenuItem>
              ) : (
                listaPiezas.map(pieza => (
                  <MenuItem key={pieza.id} value={pieza.id}>
                    {pieza.expediente}
                  </MenuItem>
                ))
              )}
            </Select>
            {error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>
        </Box>

        <Box display="flex" alignItems="center" gap={2} mt={2}>
          <Typography sx={{ minWidth: 100 }}>Tipo de Pieza:</Typography>
          <FormControl fullWidth size="small" error={!!error}>
            <Select
              value={selectedTipoPieza}
              onChange={handleChangeTipoPieza}
              displayEmpty
              renderValue={(selected) => {
                return selected ? catalogoTipoPiezas.find(tipoPieza => tipoPieza.clave === selected)?.etiqueta : <span style={{ color: "gray" }}>Selecciona uno</span>;
              }}
            >
              {loading ? (
                <MenuItem disabled>Cargando...</MenuItem>
              ) : (
                catalogoTipoPiezas.map(tipoPieza => (
                  <MenuItem key={tipoPieza.clave} value={tipoPieza.clave}>
                    {tipoPieza.etiqueta}
                  </MenuItem>
                ))
              )}
            </Select>
            {error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>
        </Box>

        <Box mt={2} display="flex" alignItems="center">
          <Typography sx={{ minWidth: 120 }}>Tiempo de término:</Typography>
          <TextField
            type="number"
            value={time}
            onChange={handleTimeChange}
            disabled={!specifyTime}
            size="small"
            sx={{ width: 100, mx: 1 }}
          />
          <Typography sx={{ ml: 1 }}>hrs.</Typography>
          <FormControlLabel
            control={<Checkbox checked={specifyTime} onChange={(e) => handleSpecifyTimeChange(e.target.checked)} />}
            label="Especificar tiempo"
            sx={{ ml: 'auto' }}
          />
        </Box>

        <FormControlLabel
          control={<Checkbox checked={urgent === "URGENTE"} onChange={handleUrgentChange} />}
          label="Marcar como urgente"
          sx={{ mt: 3 }}
        />

        <Typography mt={3}>Total de elementos seleccionados a turnar: </Typography>

        <Box display="flex" justifyContent="flex-end" mt={3} gap={2}>
          <Button variant="contained" className="button-save" onClick={handleTurnado}>
            Aceptar
          </Button>
          <Button variant="outlined" className="button-close" onClick={(e)=>onClose(e, "pieza")}>
            Cancelar
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default ModalPieza;
