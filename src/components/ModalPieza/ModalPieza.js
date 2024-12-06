import React, { useEffect, useState, useContext } from 'react';
import { Modal, Box, Typography, TextField, Select, MenuItem, Checkbox, FormControlLabel, Button, FormControl, FormHelperText, RadioGroup, Radio, FormLabel } from "@mui/material";
import { fetchPiezas } from '../../shared/services/CarpetaService';
import { fetchNumeroPieza } from '../../shared/services/CarpetaService';
import { createPiezas } from '../../shared/services/CarpetaService';
import { adjuntarPieza } from '../../shared/services/CarpetaService';
import { fetchCatalogos } from '../../shared/services/CarpetaService';
import { getCaratulaPieza } from '../../shared/services/DocumentoService';
import keycloakConf from '../../api/keycloakConf';
import { useToastAlert } from '../Alert/ToastAlertSave/ToastAlertSave'

const ModalPieza = ({ open, onClose, data, handleRefresh }) => {
  const [selectedTipoPieza, setSelectedTipoPieza] = useState(null);
  const [selectedPieza, setSelectedPieza] = useState(null);
  const [numPieza, setNumeroPieza] = useState(null);
  const [catalogoTipoPiezas, setCatalogTipoPiezas] = useState([]);
  const [listaPiezas, setListaPiezas] = useState([{id:"NP", numeroPieza:"Pieza Nueva", tipoPieza:"Pieza Nueva"}]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({});
  const { getToken } = useContext(keycloakConf);
  const { showSnackbar, showConfirmDialog } = useToastAlert();
  const [ tipoDocAdjuntar, setTipoDocAdjuntar ] =useState(null);

  const token = getToken();

  useEffect(() => {
    if (open) {
      const loadCatalogoTipoPiezas = async () => {
        setLoading(true);
        try {
          const response = await fetchCatalogos(token, "catalogoTipoPiezas")
          setCatalogTipoPiezas(response);
        } catch (err) {
          setError('Error al cargar el catálogo de Tipos de Pieza');
        } finally {
          setLoading(false);
        }
      };

      const loadListaPiezas = async () => {
        setLoading(true);
        try {
          const documento = data.documentos[0];
          const response = await fetchPiezas(token, {documentoId: documento.id});
          const list = listaPiezas.concat(response);
          setListaPiezas(list);
        } catch (err) {
          setError('Error al cargar el listado de Piezas de carpeta');
        } finally {
          setLoading(false);
        }
      };

      loadCatalogoTipoPiezas();
      loadListaPiezas();

      if (data.tipoEntrada && data.tipoEntrada === 'Promocion'){
        setTipoDocAdjuntar("0");
      }else{
        setTipoDocAdjuntar("1");
      }

    } else {
      setListaPiezas([{id:"NP", numeroPieza:"PIEZA NUEVA", tipoPieza:"Pieza Nueva"}]);
      setCatalogTipoPiezas([]);
      setSelectedTipoPieza("");
      setSelectedPieza("");
      setNumeroPieza("");
    }
  }, [open, token]); 

  const getNumeroPieza = async (clavePieza) => {
    setLoading(true);
    const request = {
      clavePieza: clavePieza,
      carpetaId: data.carpetaId
    }
    try{
      const response = await fetchNumeroPieza(token, request);
      setNumeroPieza(response.numPieza);
    } catch (err) {
      setError('Error al obtener el número de Pieza' + err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeTipoPieza = (event) => {
    const selectedTipoPiezaId = event.target.value;

    setSelectedTipoPieza(selectedTipoPiezaId);
    getNumeroPieza(selectedTipoPiezaId);
  };

  const handleChangePieza = (event) => {
    const selectedPiezaId = event.target.value;

    setSelectedPieza(selectedPiezaId);
  };

  const handleChange = (event) =>{
    const tipoDoc = event.target.value;

    setTipoDocAdjuntar(tipoDoc);
  }


  const handleAceptar = async (e) => {
    const payload = {
      carpetaId: data.carpetaId,
      piezaId: selectedPieza,
      pieza: {
        tipoPiezaId: null,
        clavePieza: selectedTipoPieza,
        documentos: data.documentos.map((i)=>i.id)
      }
    };

    if (payload.piezaId==="NP"){
      try {
        await createPiezas(token, payload);

        const caratula = await getCaratulaPieza(token, data.documentos[0].id);

        var blob = new Blob([caratula], { type: "application/pdf" });
        let link = document.createElement("a");
        
        link.href = window.URL.createObjectURL(blob);
        link.target = "caratulaPieza.pdf";
        link.click();

        showSnackbar('Pieza creada con éxito', 'success');
        handleRefresh();
        onClose(e, "pieza");
      } catch (err) {
        console.error('Error al crear la pieza:', err);
        setError('Error crear la pieza');
      }
      
    } else {
      try {
        await adjuntarPieza(token, payload);
        showSnackbar('Documento adjuntado con éxito a la pieza', 'success');
        handleRefresh();
        onClose(e, "pieza");
      } catch (err) {
        console.error('Error al adjuntar  el documento:', err);
        setError('Error al adjuntar el documento');
      }
    }
  };

  return (
    <Modal open={open} onClose={(e)=>onClose(e, "pieza")}>
      <Box sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 700,
        bgcolor: 'background.paper',
        boxShadow: 24,
        p: 4,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
      }}>
        <Typography variant="h7" align="left" sx={{ fontWeight: 'bold', mb: 2 }}>Adjuntar</Typography>
        <Typography sx={{ minWidth: 70 }}>Relacionada al expediente {data.expediente}</Typography> 

        <Box display="flex" alignItems="center" gap={2} mt={2}>

          {tipoDocAdjuntar==="0" &&
          <FormControl
            fullWidth
            variant="outlined"
            error={!!error.tipoDocAdjuntar}
          >
            <FormLabel id="radio-impugnacion-label">Adjuntar a:</FormLabel>
            <RadioGroup
              labelId="radio-tipo-doc-adjuntar-label"
              name="tipo-doc-adjuntar"
              value={tipoDocAdjuntar}
              label=""
              error={!!error.tipoDocAdjuntar}
              onChange={handleChange}
            >
              <FormControlLabel value="1" control={<Radio />} label="Expediente" />
              <FormControlLabel value="0" control={<Radio />} label="Pieza" />
            </RadioGroup>
            {error.tipoDocAdjuntar && (
              <FormHelperText>{error.tipoDocAdjuntar}</FormHelperText>
            )}
          </FormControl>
          }

          <FormControl fullWidth size="small">
            <Select
              name="pieza"
              value={selectedPieza}
              onChange={handleChangePieza}
              displayEmpty
              sx={{ width: '100%' }}
              error={!!error.pieza}
              renderValue={(selected) => {
                return selected ? listaPiezas.find(pieza => pieza.id === selected)?.numeroPieza : <span style={{ color: "gray" }}>Selecciona uno</span>;
              }}
            >
              {loading ? (
                <MenuItem disabled>Cargando...</MenuItem>
              ) : (

                listaPiezas.map(pieza => (
                  <MenuItem key={pieza.id} value={pieza.id}>
                    {pieza.numeroPieza}
                  </MenuItem>
                ))
              )}
            </Select>
            {error.pieza && <FormHelperText>{error.pieza}</FormHelperText>}
          </FormControl>
        </Box>
        { selectedPieza==="NP" && 
          <Box display="flex" alignItems="center" gap={2} mt={2}>
            <Typography sx={{ minWidth: 145 }}>Tipo de Pieza:</Typography>
            <FormControl fullWidth size="small" error={!!error}>
              <Select
                name="tipoPieza"
                value={selectedTipoPieza}
                onChange={handleChangeTipoPieza}
                displayEmpty
                error={!!error.tipoPieza}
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
              {error.tipoPieza && <FormHelperText>{error.tipoPieza}</FormHelperText>}
            </FormControl>
          </Box>        
        }
        { selectedPieza === "NP" &&
          <Box mt={2} gap={2} display="flex" alignItems="center">
            <Typography sx={{ minWidth: 145 }}>Número de Pieza:</Typography>
            <TextField
              type="test"
              value={numPieza}
            />
          </Box> 
        }

        <Typography mt={3}>Total de elementos seleccionados a adjuntar: {data.documentos?data.documentos.length:""} </Typography>

        <Box display="flex" justifyContent="flex-end" mt={3} gap={2}>
          <Button variant="outlined" className="button-close" onClick={(e)=>onClose(e, "pieza")}>
            Cancelar
          </Button>
          <Button variant="contained" className="button-save" onClick={(e)=>handleAceptar(e)}>
            Aceptar
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default ModalPieza;
