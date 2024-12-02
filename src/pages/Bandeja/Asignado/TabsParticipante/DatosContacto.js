import React, { useEffect, useState } from 'react';
import { Box, Typography, FormControl, InputLabel, Select, MenuItem, TextField, Grid } from '@mui/material';
import { fetchCatalogo } from '../../../../shared/services/CatalogoListService';
import fetchPaises from '../../../../shared/services/PaisService';
import { fetchEstados } from '../../../../shared/services/EstadosService';
import { fetchMunicipiosByEstadoId } from '../../../../shared/services/EstadosService';
import validCombinations from './validCombinations';

const DatosContacto = React.memo(({ participante, onInputChange, token, tipoSeleccionado, tipoPersona, isEdit}) => {
  const [tiposDomicilios, setTipoDomicilio] = useState([]);
  const [paisesResidencia, setPaisesResidencia] = useState([]);
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [paisSeleccionado, setPaisSeleccionado] = useState('');
  const [paisMx, setPaisMx] = useState('');
  const [hideAllFields, setHideAllFields] = useState(false);

  useEffect(() => {
    const combinationKey = `${tipoSeleccionado}_${tipoPersona}`;
    const selectedType = validCombinations[combinationKey];

    if (selectedType === 'disableAll') {
      setHideAllFields(true); 
    } else {
      setHideAllFields(false);
    }
  }, [tipoSeleccionado, tipoPersona, validCombinations]); 

  
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    onInputChange(name, value); 
  
    if (name === 'pais') {
      setPaisSeleccionado(value); 
     
      if (value === paisMx?.id) {
        loadEstados();  
      } else {
        onInputChange('estado', '');
        onInputChange('municipio', '');
        setEstados([]);
        setMunicipios([]);
      }
    }  else if (name === 'estado') {
      if (paisSeleccionado === paisMx?.id && value) {
        const estadoSeleccionado = estados.find(estado => estado.name === value);
        if (estadoSeleccionado) {
          loadMunicipios(estadoSeleccionado.id);
        }
      } else {
        setMunicipios([]); 
      }
    }
  };

  const loadTiposDomicilio = async () => {
    try {
      const tipoDomicilioData = await fetchCatalogo(token, 'tipoDomicilio');
      setTipoDomicilio(tipoDomicilioData);
    } catch (error) {
      console.error('Error al obtener registros:', error);
    }
  };

  const loadPaises = async () => {
    try {
      const paisesResidenciaData = await fetchPaises(token);
      setPaisesResidencia(paisesResidenciaData);
      const paisMx = paisesResidenciaData.find((pais)=> pais.codeAlpha2 === 'MX');
      
      if(paisMx && !isEdit) {
        setPaisSeleccionado(paisMx.id);
        setPaisMx(paisMx);
        onInputChange('pais', paisMx.id); 
      }

      if(isEdit){
        setPaisSeleccionado(participante?.pais?.id);
      }

    } catch (error) {
      console.error('Error al obtener paises:', error);
    }
  };

  const loadEstados = async () => {
    try {
      const estadosData = await fetchEstados(token);
      setEstados(estadosData);
    } catch (error) {
      console.error("Error al cargar estados:", error);
    }
  };
  
  useEffect(() => {
    if (paisSeleccionado === paisMx?.id) {
      loadEstados();
    }
  }, [paisSeleccionado, paisMx]);
  
  useEffect(() => {
    if (estados.length > 0 && participante?.estado) {
      const nombreEstado = participante.estado;
      const currentEstado = estados.find((estado) => estado?.name === nombreEstado);
      if (currentEstado) {
        loadMunicipios(currentEstado.id);
      }
    }
  }, [estados, participante?.estado]);

  const loadMunicipios = async (estadoId) => {
    try {
      const municipiosData = await fetchMunicipiosByEstadoId(token, estadoId);
      setMunicipios(municipiosData);
    } catch (error) {
      console.error('Error al obtener los municipios:', error);
    }
  };

  const loadData = () => {
    loadTiposDomicilio();
    loadPaises();
    loadEstados();
  }
  
  useEffect(() => {
    loadData();
  }, [token]);

  return (
    <Box p={4} sx={{ width: '100%' }}>
      <Grid container spacing={2} sx={{ width: '100%' }}>
        {/* Columna 1: País de residencia */}
        
        {!hideAllFields && (
        <>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>País de residencia</InputLabel>
            <Select
              name="pais"
              value={paisSeleccionado || ''}
              onChange={handleInputChange}
              label="País de residencia"
              
            >
               {paisesResidencia.map((pais) => (
                <MenuItem key={pais.id} value={pais.id}>{pais.nombre}</MenuItem>
              ))}
            </Select>
          </FormControl>
        
        </Grid>

        {/* Columna 2: Estado */}
        <Grid item xs={12} md={4}>
        <FormControl fullWidth sx={{ marginBottom: 2 }}>
      {paisSeleccionado === paisMx?.id ? (
      <React.Fragment>
        <InputLabel>Estado</InputLabel>
        <Select
          name="estado"
          value={participante.estado || ''}
          onChange={handleInputChange}
          label="Estado"
        >
          {estados.map((estado) => (
            <MenuItem key={estado.id} value={estado.name}>
              {estado.name}
            </MenuItem>
          ))}
        </Select>
      </React.Fragment>
    ) : (
      <TextField
        fullWidth
        name="estado"
        value={participante.estado || ''}
        onChange={handleInputChange}
        label="Estado" 
      />
    )}
  </FormControl>
</Grid>

{/* Columna 3: Municipio/Ciudad */}
<Grid item xs={12} md={4}>
  <FormControl fullWidth sx={{ marginBottom: 2 }}>
    {paisSeleccionado === paisMx?.id ? (
      <React.Fragment>
        <InputLabel>Ciudad</InputLabel>
        <Select
          name="municipio"
          value={participante.municipio || ''}
          onChange={handleInputChange}
          label="Ciudad"
        >
          {municipios.map((municipio) => (
            <MenuItem key={municipio.id} value={municipio.name}>
              {municipio.name}
            </MenuItem>
          ))} 
        </Select>
      </React.Fragment>
    ) : (
      <TextField
        fullWidth
        name="municipio"
        value={participante.municipio || ''}
        onChange={handleInputChange}
        label="Ciudad" 
      />
    )}
  </FormControl>
        </Grid>

        {/* Columna 1: Código Postal */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="codigoPostal"
            value={participante.codigoPostal}
            onChange={handleInputChange}
            label="Código postal"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 2: Colonia */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="colonia"
            value={participante.colonia}
            onChange={handleInputChange}
            label="Colonia"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 3: Calle */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="calle"
            value={participante.calle}
            onChange={handleInputChange}
            label="Calle"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 1: Número Exterior */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="numeroExterior"
            value={participante.numeroExterior}
            onChange={handleInputChange}
            label="Número exterior"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 2: Número Interior */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="numeroInterior"
            value={participante.numeroInterior}
            onChange={handleInputChange}
            label="Número interior"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 1: Tipo de Domicilio */}
        <Grid item xs={12} md={4}>
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Tipo de domicilio</InputLabel>
            <Select
              name="tipoDomicilio"
              value={participante.tipoDomicilio ?? ''}
              onChange={handleInputChange}
              label="Tipo de domicilio"
            >
              {tiposDomicilios.map((tipo) => (
                <MenuItem key={tipo.clave} value={tipo.clave}>
                  {tipo.etiqueta}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Columna 1: Correo electrónico */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="correoElectronico"
            value={participante.correoElectronico}
            onChange={handleInputChange}
            label="Correo electrónico"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 2: Teléfono */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="telefono"
            value={participante.telefono}
            onChange={handleInputChange}
            label="Teléfono"
            sx={{ marginBottom: 2 }}
          />
          
        </Grid>
        </>
        )}
      </Grid>
    </Box>
  );
});

export default DatosContacto;
