import React, { useState, useEffect } from 'react';
import { Box, Typography, FormControl, InputLabel, Select, MenuItem, TextField, Grid, FormControlLabel, Checkbox } from '@mui/material';
import { fetchEscolaridades } from '../../../../shared/services/EscolaridadesService';
import { fetchCatalogo } from '../../../../shared/services/CatalogoListService';
import { fetchEstados } from '../../../../shared/services/EstadosService';
import { fetchMunicipiosByEstadoId } from '../../../../shared/services/EstadosService';
import fetchLenguasIndigenas from '../../../../shared/services/LenguasIndigenasService';
import fetchPaises from '../../../../shared/services/PaisService';
import fetchIdentificaciones from '../../../../shared/services/IdentificacionService';
import validCombinations from './validCombinations';


const DatosEstadisticos = ({ participante, onInputChange, token, tipoSeleccionado, tipoPersona}) => {
  const [hablaLenguaExtranjera, setHablaLenguaExtranjera] = useState(false);
  const [hablaLenguaIndigena, sethablaLenguaIndigena] = useState(false);
  const [grupoVulnerable, setGrupoVulnerable] = useState(false);
  const [tratarDatosPrivados, setTratarDatosPrivados] = useState(false);
  const [sabeLeerYEscribir, setSabeLeerYEscribir] = useState(false);
  const [tieneDependientes, setTieneDependientes] = useState(false);
  const [tieneBienes, setTieneBienes] = useState(false);
  const [tieneSeñas, setTieneSeñas] = useState(false);
  const [tieneGrupoEtnico, setTieneGrupoEtnico] = useState(false);
  const [recibePercepciones, setRecibePercepciones] = useState(false);
  const [tieneReligion, setTieneReligion] = useState(false);
  const [religion, setReligion] = useState('');
  const [hablaEspanol, setHablaEspanol] = useState(false);

  const [escolaridades, setEscolaridades] = useState([]);
  const [discapacidades, setDiscapacidades] = useState([]);
  const [condicionesMigratorias, setCondicionMigratoria] = useState([]);
  const [gruposVulnerables, setGruposVulnerables] = useState([]);
  const [profesionesOficios, setProfecionesOficios] = useState([]);
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [lenguasIndigenas, setLenguasIndigenas] = useState([]);
  const [ingresosMensuales, setIngresosMensuales] = useState([]);
  const [frecuenciaIngresos, setFrecuenciaIngresos] = useState([]);
  const [paises, setPaises] = useState([]);
  const [paisSeleccionado, setPaisSeleccionado] = useState('484');
  const [documentosIdentificacion, setDocumentosIdentificacion] = useState([]);
    
  const camposVisibles = validCombinations[`${tipoSeleccionado}_${tipoPersona}`] || [];  
  const isFieldVisible = (fieldName) => camposVisibles.includes(fieldName);

  const cantidadDependientes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const cantidadBienes = [1, 2, 3, 4, 5, 6, 7,8, 9, 10];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onInputChange(name, value);
    
    if (name === "paisNacimiento") {
        setPaisSeleccionado(value);
        if (value !== "484") {
          setEstados([]); 
          setMunicipios([]); 
          onInputChange("entidadNacimiento", ""); 
          onInputChange("municipioNacimiento", ""); 
           
        } else {
          loadEstados();
        }
    }
  };

  const handleCheckboxChange = (setter) => (e) => {
    setter(e.target.checked);
  };

  const handleLenguaExtranjeraChange = (e) => {
    setHablaLenguaExtranjera(e.target.checked);
    if (!e.target.checked) {
      onInputChange("lenguaExtranjeraDetalle", "");
    }
  };

  const handleHablaEspanolChange = (e) => {
    const checked = e.target.checked;
    onInputChange('hablaEspanol', checked);
  };


  const handleLenguaIndigenaChange = (e) => {
    sethablaLenguaIndigena(e.target.checked);
    if (!e.target.checked) {
      onInputChange("lenguaIndigena", "");
    }
  };

  const handleSabeLeerYEscribirChange = (e) => {
    setSabeLeerYEscribir(e.target.checked);
  };

  const handleReligionCheckboxChange = (e) => {
    setTieneReligion(e.target.checked);
    if (!e.target.checked) {
      setReligion('');
    }
  };

  const loadEscolaridades = async () => {
    try {
      const escolaridadesData = await fetchEscolaridades(token);
      setEscolaridades(escolaridadesData);
    } catch (error) {
      console.error('Error al obtener escolaridades:', error);
    }
  };

  const loadDiscapacidades = async () => {
    try {
      const discapacidadesData = await fetchCatalogo(token, 'discapacidad');
      setDiscapacidades(discapacidadesData);
    } catch (error) {
      console.error('Error al obtener discapacidades:', error);
    }
  };

  const loadCondicionMigratoria = async () => {
    try {
      const condicionMigratoriaData = await fetchCatalogo(token, 'condicionMigratoria');
      setCondicionMigratoria(condicionMigratoriaData);
    } catch (error) {
      console.error('Error al obtener condición migratoria:', error);
    }
  };

  const loadGruposVulnerables = async () => {
    try {
      const gruposVulnerablesData = await fetchCatalogo(token, 'grupoVulnerable');
      setGruposVulnerables(gruposVulnerablesData);
    } catch (error) {
      console.error('Error al obtener grupos vulnerables:', error);
    }
  };

  const loadProfesionUOficio = async () => {
    try {
      const profesionUOficioData = await fetchCatalogo(token, 'profesionOficio');
      setProfecionesOficios(profesionUOficioData);
    } catch (error) {
      console.error('Error al obtener oficios:', error);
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

  const handleEstadoChange = async (event) => {
    const selectedEstadoId = event.target.value;
    handleInputChange(event);
    await loadMunicipios(selectedEstadoId);
  };

  const loadMunicipios = async (estadoId) => {
    try {
      const municipiosData = await fetchMunicipiosByEstadoId(token, estadoId);
      setMunicipios(municipiosData);
    } catch (error) {
      console.error('Error al obtener los municipios:', error);
    }
  };

  const loadIngresoMensual = async () => {
    try {
      const ingresosMensualesData = await fetchCatalogo(token, 'catalogoIngresoMensualNeto');
      setIngresosMensuales(ingresosMensualesData);
    } catch (error) {
      console.error('Error al obtener los ingresos mensuales:', error);
    }
  };

  const loadFrecuenciaIngreso = async () => {
    try {
      const frecuenciaIngresosData = await fetchCatalogo(token, 'catalogoFrecuenciaIngreso');
      setFrecuenciaIngresos(frecuenciaIngresosData);
    } catch (error) {
      console.error('Error al obtener la frecuencia del ingreso:', error);
    }
  };

  const loadLenguasIndigenas = async () => {
    try {
      const lenguasIndigenasData = await fetchLenguasIndigenas(token);
      setLenguasIndigenas(lenguasIndigenasData);
    } catch (error) {
      console.error('Error al obtener las lenguas indigenas:', error);
    }
  };

  const loadPaises = async () => {
    try {
      const paisesData = await fetchPaises(token);
      setPaises(paisesData);
    } catch (error) {
      console.error('Error al obtener paises:', error);
    }
  };

  const loadIdentificaciones = async () => {
    try {
      const documentosData = await fetchIdentificaciones(token);
      setDocumentosIdentificacion(documentosData);
    } catch (error) {
      console.error('Error al obtener los documentos de identificación:', error);
    }
  };

  const loadData = () => {
    loadEscolaridades();
    loadDiscapacidades();
    loadCondicionMigratoria();
    loadGruposVulnerables();
    loadProfesionUOficio();
    loadEstados();
    loadLenguasIndigenas();
    loadIngresoMensual();
    loadFrecuenciaIngreso();
    loadPaises();
    loadIdentificaciones();
  };

  useEffect(() => {
    loadData();
  }, [token]);

  return (
    <Box p={4} sx={{ width: '100%' }}>
      <Grid container spacing={2}>
        {/* Fila para País, Estado y Municipio */}
        <Grid item xs={12}>
            <Grid container spacing={2} alignItems="center">
                <Grid item xs={4}>
                    {isFieldVisible('paisNacimiento') && (
                    <FormControl fullWidth sx={{ marginBottom: 2 }}>
                        <InputLabel>País de nacimiento</InputLabel>
                        <Select
                            name="paisNacimiento"
                            value={paisSeleccionado}
                            onChange={handleInputChange}
                            label="Selecciona un país"
                        >
                            {paises.map((pais) => (
                                <MenuItem key={pais.codeNumeric} value={pais.codeNumeric}>{pais.nombre}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    )}
                </Grid>

                <Grid item xs={4}>
                {isFieldVisible('entidadNacimiento') && (
                  <>
                    {paisSeleccionado === '484' ? ( // Si el país es México
                        <FormControl fullWidth sx={{ marginBottom: 2 }}>
                            <InputLabel>Entidad de nacimiento</InputLabel>
                            <Select
                                name="entidadNacimiento"
                                value={participante.entidadNacimiento || ''}
                                onChange={handleEstadoChange}
                                label="Entidad de nacimiento"
                            >
                                {estados.map((estado) => (
                                    <MenuItem key={estado.id} value={estado.id}>{estado.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    ) : (
                        <TextField
                            fullWidth
                            name="estadoLibre"
                            value={participante.estadoLibre || ''}
                            onChange={handleInputChange}
                            label="Especifique el estado"
                            sx={{ marginBottom: 2 }}
                        />
                    )}
                    </>
                  )}
                </Grid>

                <Grid item xs={4}>
                {isFieldVisible('entidadNacimiento') && (
                  <>
                    {paisSeleccionado === '484' ? ( // Si el país es México
                        <FormControl fullWidth sx={{ marginBottom: 2 }}>
                            <InputLabel>Municipio</InputLabel>
                            <Select
                                name="municipioNacimiento"
                                value={participante.municipioNacimiento || ''}
                                onChange={handleInputChange}
                                label="Municipio/Delegación"
                            >
                                {municipios.length > 0 ? (
                                    municipios.map((municipio) => (
                                        <MenuItem key={municipio.id} value={municipio.id}>{municipio.name}</MenuItem>
                                    ))
                                ) : (
                                    <MenuItem value="">No hay municipios disponibles</MenuItem>
                                )}
                            </Select>
                        </FormControl>
                    ) : (
                        <TextField
                            fullWidth
                            name="municipioLibre"
                            value={participante.municipioLibre || ''}
                            onChange={handleInputChange}
                            label="Especifique el municipio"
                            sx={{ marginBottom: 2 }}
                        />
                    )}
                  </>
                )}
                </Grid>
            </Grid>
        </Grid>

        {/* Columna 1 */}
        <Grid item xs={12} sm={6} md={4}>
        {isFieldVisible('condicionMigratoria') && (
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Condición migratoria</InputLabel>
            <Select
              name="condicionMigratoria"
              value={participante.condicionMigratoria}
              onChange={handleInputChange}
              label="Condición migratoria"
            >
              {condicionesMigratorias.map((condicionMigratoria) => (
                <MenuItem key={condicionMigratoria.clave} value={condicionMigratoria.clave}>{condicionMigratoria.etiqueta}</MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {isFieldVisible('profesion') && ( 
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Profesión u oficio</InputLabel>
            <Select
              name="profesion"
              value={participante.profesion || ''}
              onChange={handleInputChange}
              label="Profesión u Oficio"
            >
              {profesionesOficios.map((profesion) => (
                <MenuItem key={profesion.clave} value={profesion.clave}>{profesion.etiqueta}</MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {isFieldVisible('lenguaExtranjeraDetalle') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Habla lengua extranjera?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="lenguaExtranjeraDetalle"
                checked={hablaLenguaExtranjera}
                onChange={handleLenguaExtranjeraChange}
                color="primary"
              />
            }
            label="Sí"
          />
          {hablaLenguaExtranjera && (
            <TextField
              fullWidth
              name="lenguaExtranjeraDetalle"
              value={participante.lenguaExtranjeraDetalle || ''}
              onChange={handleInputChange}
              label="Especifique lengua extranjera"
              sx={{ marginBottom: 2 }}
            />
          )}
          </>
        )}

        {isFieldVisible('tieneDependientes') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Tiene dependientes económicos?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="tieneDependientes"
                checked={participante.tieneDependientes}
                onChange={(e) =>
                  onInputChange("tieneDependientes", e.target.checked)
                }
              />
            }
            label="Sí"
            sx={{ marginBottom: 2 }}
          />
          {participante.tieneDependientes && (
            <>
              <FormControl fullWidth sx={{ marginBottom: 2 }}>
                <InputLabel>Cantidad de dependientes</InputLabel>
                <Select
                  name="cantidadDependientes"
                  value={participante.cantidadDependientes}
                  onChange={handleInputChange}
                  label="Cantidad de dependientes"
                >
                  {cantidadDependientes.map((cantidad, index) => (
                    <MenuItem key={index} value={cantidad}>{cantidad}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                name="detallesDependientes"
                value={participante.detallesDependientes || ''}
                onChange={handleInputChange}
                label="Detalles de los dependientes económicos"
                sx={{ marginBottom: 2 }}
              />
            </>
          )}
        </>
        )}

        {isFieldVisible('religion') && (
        <>
          <Typography sx={{ marginBottom: 1 }}>¿Tiene alguna religión?</Typography>
          <FormControlLabel
            name="religion"
            control={<Checkbox checked={tieneReligion} onChange={handleReligionCheckboxChange} name="tieneReligion" />}
            label="Sí"
          />

          {tieneReligion && (
            <TextField
              fullWidth
              name="religion"
              value={participante.religion || ''}
              onChange={handleInputChange}
              label="Especifique religión"
              sx={{ marginBottom: 2 }}
            />
          )}
          </>
        )}

        {isFieldVisible('grupoEtnico') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Pertenece a algún grupo étnico?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="grupoEtnico"
                checked={tieneGrupoEtnico}
                onChange={handleCheckboxChange(setTieneGrupoEtnico)}
              />
            }
            label="Sí"
            sx={{ marginBottom: 2 }}
          />
          {tieneGrupoEtnico && (
            <TextField
              fullWidth
              name="grupoEtnico"
              value={participante.grupoEtnico || ''}
              onChange={handleInputChange}
              label="Especifique grupo étnico"
              sx={{ marginBottom: 2 }}
            />
          )}
          </>
        )}

        </Grid>

        {/* Columna 2 */}
        <Grid item xs={12} sm={6} md={4}>
        {isFieldVisible('escolaridad') && (
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Escolaridad</InputLabel>
            <Select
              name="escolaridad"
              value={participante.escolaridad}
              onChange={handleInputChange}
              label="Selecciona una opción"
            >
              {escolaridades.map((escolaridad) => (
                <MenuItem key={escolaridad.id} value={escolaridad}>{escolaridad.nombre}</MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {isFieldVisible('hablaEspanol') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Habla español?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="hablaEspanol"
                checked={participante.hablaEspanol}
                onChange={handleHablaEspanolChange}
                color="primary"
              />
            }
            label="Sí"
          />
          </>
        )}

        {isFieldVisible('sabeLeerYEscribir') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Sabe leer y escribir?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="sabeLeerYEscribir"
                checked={participante.sabeLeerYEscribir}
                onChange={handleSabeLeerYEscribirChange}
                color="primary"
              />
            }
            label="Sí"
          />
          </>
        )}

        {isFieldVisible('recibePercepciones') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Recibe percepciones?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="recibePercepciones"
                checked={participante.recibePercepciones}
                onChange={(e) =>
                  onInputChange("recibePercepciones", e.target.checked)
                }
                
              />
            }
            label="Sí"
            sx={{ marginBottom: 2 }}
          />
          {participante.recibePercepciones && (
            <>
              <FormControl fullWidth sx={{ marginBottom: 2 }}>
                <InputLabel>Ingreso mensual neto</InputLabel>
                <Select
                  name="ingresosMensuales"
                  value={participante.ingresosMensuales || ''}
                  onChange={handleInputChange}
                  label="Ingreso mensual neto"
                >
                  {ingresosMensuales.map((ingreso) => (
                    <MenuItem key={ingreso.clave} value={ingreso.clave}>{ingreso.etiqueta}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ marginBottom: 2 }}>
                <InputLabel>Frecuencia del Ingreso</InputLabel>
                <Select
                  name="frecuenciaIngreso"
                  value={participante.frecuenciaIngreso || ''}
                  onChange={handleInputChange}
                  label="Frecuencia del Ingreso"
                >
                  {frecuenciaIngresos.map((frecuencia) => (
                    <MenuItem key={frecuencia.clave} value={frecuencia.clave}>{frecuencia.etiqueta}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </>
          )}
          </>
        )}

        {isFieldVisible('recibePercepciones') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Tiene señas particulares?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="senias"
                checked={tieneSeñas}
                onChange={handleCheckboxChange(setTieneSeñas)}
              />
            }
            label="Sí"
            sx={{ marginBottom: 2 }}
          />
          {tieneSeñas && (
            <TextField
              fullWidth
              name="senias"
              value={participante.señas}
              onChange={handleInputChange}
              label="Especifica las señas"
              sx={{ marginBottom: 2 }}
            />
          )}
          </>
        )}

        {isFieldVisible('datosPrivados') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Tratar los datos de forma privada?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="datosPrivados"
                checked={tratarDatosPrivados}
                onChange={handleCheckboxChange(setTratarDatosPrivados)}
                color="primary"
              />
            }
            label="Sí"
            sx={{ marginBottom: 2 }}
          />
          </>
        )}
        </Grid>

        {/* Columna 3 */}
        <Grid item xs={12} sm={6} md={4}>

        {isFieldVisible('discapacidad') && (
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Discapacidad</InputLabel>
            <Select
              name="discapacidad"
              value={participante.discapacidad || ''}
              onChange={handleInputChange}
              label="Selecciona una discapacidad"
            >
              {discapacidades.map((discapacidad) => (
                <MenuItem key={discapacidad.clave} value={discapacidad.clave}>
                  {discapacidad.etiqueta}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {isFieldVisible('discapacidad') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Habla lengua indígena?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                checked={hablaLenguaIndigena}
                onChange={handleLenguaIndigenaChange}
                color="primary"
              />
            }
            label="Sí"
          />
          {hablaLenguaIndigena && (
            <FormControl fullWidth sx={{ marginBottom: 2 }}>
              <InputLabel>Lengua indígena</InputLabel>
              <Select
                name="lenguaIndigena"
                value={participante.lenguaIndigena}
                onChange={handleInputChange}
                label="Lengua indígena"
              >
                {lenguasIndigenas.map((lenguaIndigena) => (
                  <MenuItem key={lenguaIndigena.id} value={lenguaIndigena.id}>{lenguaIndigena.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          </>
        )}

        {isFieldVisible('grupoVulnerable') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Pertenece a algún grupo vulnerable?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name="grupoVulnerable"
                checked={grupoVulnerable}
                onChange={handleCheckboxChange(setGrupoVulnerable)}
              />
            }
            label="Sí"
            sx={{ marginBottom: 2 }}
          />
          
          {grupoVulnerable && (
            <FormControl fullWidth sx={{ marginBottom: 2 }}>
              <InputLabel>Grupo Vulnerable</InputLabel>
              <Select
                name="grupoVulnerable"
                value={participante.grupoVulnerable}
                onChange={handleInputChange}
                label="Selecciona un grupo"
              >
                {gruposVulnerables.map((grupoVulnerable) => (
                  <MenuItem key={grupoVulnerable.clave} value={grupoVulnerable.clave}>{grupoVulnerable.etiqueta}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          </>
        )}

        {isFieldVisible('bienes') && (
          <>
          <Typography sx={{ marginBottom: 1 }}>¿Tiene bienes de su propiedad?</Typography>
          <FormControlLabel
            control={
              <Checkbox
                name = "bienes"
                checked={tieneBienes}
                onChange={handleCheckboxChange(setTieneBienes)}
              />
            }
            label="Sí"
            sx={{ marginBottom: 2 }}
          />

          {tieneBienes && (
            <FormControl fullWidth sx={{ marginBottom: 2 }}>
              <InputLabel>Cantidad de bienes o propiedades</InputLabel>
              <Select
                name="cantidadBienes"
                value={participante.cantidadBienes}
                onChange={handleInputChange}
                label="Cantidad de bienes"
              >
                {cantidadBienes.map((cantidad, index) => (
                  <MenuItem key={index} value={cantidad}>{cantidad}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          </>
        )}

        {isFieldVisible('documento') && (
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Documento con el cuál se identifica</InputLabel>
            <Select
              name="documento"
              value={participante.documento}
              onChange={handleInputChange}
              label="Documento con el cual se identifica"
            >
            {documentosIdentificacion.map((documento) => (
                <MenuItem key={documento.id} value={documento.id}>{documento.identificacion}</MenuItem>
            ))}
            </Select>
          </FormControl>
        )}

        {isFieldVisible('lugarTrabajo') && (
          <TextField
              fullWidth
              name="lugarTrabajo"
              value={participante.lugarTrabajo || ''}
              onChange={handleInputChange}
              label="Lugar de trabajo"
              sx={{ marginBottom: 2 }}
            />
        )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default DatosEstadisticos;