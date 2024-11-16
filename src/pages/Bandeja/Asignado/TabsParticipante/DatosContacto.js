import React, { useEffect, useState } from 'react';
import { Box, Typography, FormControl, InputLabel, Select, MenuItem, TextField, Grid } from '@mui/material';
import { fetchCatalogo } from '../../../../shared/services/CatalogoListService';
import fetchPaises from '../../../../shared/services/PaisService';
import { fetchEstados } from '../../../../shared/services/EstadosService';
import { fetchMunicipiosByEstadoId } from '../../../../shared/services/EstadosService';
import validCombinations from './validCombinations';

const DatosContacto = React.memo(({ participante, onInputChange, token, tipoSeleccionado, tipoPersona}) => {
  const [tiposDomicilios, setTipoDomicilio] = useState([]);
  const [paisesResidencia, setPaisesResidencia] = useState([]);
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [paisSeleccionado, setPaisSeleccionado] = useState("484");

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
     
      if (value === "484") {
        loadEstados(); 
        loadMunicipios(""); 
      } else {
        onInputChange('estado', '');
        onInputChange('municipio', '');
        setEstados([]);
        setMunicipios([]);
      }
    } else if (name === 'estado') {
      if (paisSeleccionado === "484" && value) {
        loadMunicipios(value);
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
    } catch (error) {
      console.error('Error al obtener paises:', error);
    }
  };

  const loadEstados = async () => {
    try {
      const estadosData = await fetchEstados(token);
      setEstados(estadosData);
    } catch (error) {
      console.error('Error al obtener los estados:', error);
    }
  };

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
    loadMunicipios();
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
              value={participante.pais || paisSeleccionado}
              onChange={handleInputChange}
              label="País de residencia"
              
            >
               {paisesResidencia.map((pais) => (
                <MenuItem key={pais.codeNumeric} value={pais.codeNumeric}>{pais.nombre}</MenuItem>
              ))}
            </Select>
          </FormControl>
        
        </Grid>

        {/* Columna 2: Estado */}
        <Grid item xs={12} md={4}>
        <FormControl fullWidth sx={{ marginBottom: 2 }}>
    {paisSeleccionado === "484" ? (
      <React.Fragment>
        <InputLabel>Estado</InputLabel>
        <Select
          name="estado"
          value={participante.estado || ''}
          onChange={handleInputChange}
          label="Estado"
        >
          {estados.map((estado) => (
            <MenuItem key={estado.id} value={estado.id}>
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
        label="Estado" // No incluye InputLabelProps
      />
    )}
  </FormControl>
</Grid>

{/* Columna 3: Municipio/Ciudad */}
<Grid item xs={12} md={4}>
  <FormControl fullWidth sx={{ marginBottom: 2 }}>
    {paisSeleccionado === "484" ? (
      <React.Fragment>
        <InputLabel>Ciudad</InputLabel>
        <Select
          name="municipio"
          value={participante.municipio || ''}
          onChange={handleInputChange}
          label="Ciudad"
        >
          {municipios.map((municipio) => (
            <MenuItem key={municipio.id} value={municipio.id}>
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
        label="Ciudad" // No incluye InputLabelProps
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
            label="Código Postal"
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
            label="Número Exterior"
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
            label="Número Interior"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 1: Tipo de Domicilio */}
        <Grid item xs={12} md={4}>
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Tipo de Domicilio</InputLabel>
            <Select
              name="tipoDomicilio"
              value={participante.tipoDomicilio || ''}
              onChange={handleInputChange}
              label="Tipo de Domicilio"
            >
              {tiposDomicilios.map((tipo) => (
                <MenuItem key={tipo.clave} value={tipo.clave}>{tipo.etiqueta}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Columna 1: Domicilio */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="domicilio"
            value={participante.domicilio}
            onChange={handleInputChange}
            label="Domicilio"
            sx={{ marginBottom: 2 }}
          />
        </Grid>

        {/* Columna 1: Correo electrónico */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            name="correo"
            value={participante.correo}
            onChange={handleInputChange}
            label="Correo electrónico"
            required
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
