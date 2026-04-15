import { useEffect, useState } from 'react';
import { fetchEscolaridades } from '../../../../../../../shared/services/EscolaridadesService';
import { fetchCatalogo } from '../../../../../../../shared/services/CatalogoListService';
import { fetchEstados, fetchMunicipiosByEstadoId } from '../../../../../../../shared/services/EstadosService';
import fetchLenguasIndigenas from '../../../../../../../shared/services/LenguasIndigenasService';
import fetchPaises from '../../../../../../../shared/services/PaisService';
import fetchIdentificaciones from '../../../../../../../shared/services/IdentificacionService';

/**
 * Carga todos los catálogos necesarios para DatosEstadisticos.
 * Centraliza 12 fetchs independientes + la lógica de país/estado/municipio.
 */
const useDatosEstadisticosCatalogos = ({ isEdit, participante, onInputChange }) => {
  const [escolaridades, setEscolaridades] = useState([]);
  const [discapacidades, setDiscapacidades] = useState([]);
  const [posicionTrabajo, setPosicionTrabajo] = useState([]);
  const [condicionesMigratorias, setCondicionMigratoria] = useState([]);
  const [gruposVulnerables, setGruposVulnerables] = useState([]);
  const [profesionesOficios, setProfecionesOficios] = useState([]);
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [lenguasIndigenas, setLenguasIndigenas] = useState([]);
  const [ingresosMensuales, setIngresosMensuales] = useState([]);
  const [frecuenciaIngresos, setFrecuenciaIngresos] = useState([]);
  const [paises, setPaises] = useState([]);
  const [documento, setDocumento] = useState([]);
  const [paisSeleccionado, setPaisSeleccionado] = useState('');
  const [paisMx, setPaisMx] = useState('');
  const [paisMxId, setPaisMxId] = useState('');

  const loadEscolaridades = async () => {
    try { setEscolaridades(await fetchEscolaridades()); }
    catch (error) { console.error('Error al obtener escolaridades:', error); }
  };

  const loadDiscapacidades = async () => {
    try { setDiscapacidades(await fetchCatalogo('discapacidad')); }
    catch (error) { console.error('Error al obtener discapacidades:', error); }
  };

  const loadPosicionTrabajo = async () => {
    try { setPosicionTrabajo(await fetchCatalogo('posicionTrabajo')); }
    catch (error) { console.error('Error al obtener posición trabajo:', error); }
  };

  const loadCondicionMigratoria = async () => {
    try { setCondicionMigratoria(await fetchCatalogo('condicionMigratoria')); }
    catch (error) { console.error('Error al obtener condición migratoria:', error); }
  };

  const loadGruposVulnerables = async () => {
    try { setGruposVulnerables(await fetchCatalogo('grupoVulnerable')); }
    catch (error) { console.error('Error al obtener grupos vulnerables:', error); }
  };

  const loadProfesionUOficio = async () => {
    try { setProfecionesOficios(await fetchCatalogo('profesionOficio')); }
    catch (error) { console.error('Error al obtener oficios:', error); }
  };

  const loadEstados = async () => {
    try { setEstados(await fetchEstados()); }
    catch (error) { console.error('Error al obtener los estados:', error); }
  };

  const loadMunicipios = async (estadoId) => {
    try { setMunicipios(await fetchMunicipiosByEstadoId(estadoId)); }
    catch (error) { console.error('Error al obtener los municipios:', error); }
  };

  const loadIngresoMensual = async () => {
    try { setIngresosMensuales(await fetchCatalogo('catalogoIngresoMensualNeto')); }
    catch (error) { console.error('Error al obtener los ingresos mensuales:', error); }
  };

  const loadFrecuenciaIngreso = async () => {
    try { setFrecuenciaIngresos(await fetchCatalogo('catalogoFrecuenciaIngreso')); }
    catch (error) { console.error('Error al obtener la frecuencia del ingreso:', error); }
  };

  const loadLenguasIndigenas = async () => {
    try { setLenguasIndigenas(await fetchLenguasIndigenas()); }
    catch (error) { console.error('Error al obtener las lenguas indigenas:', error); }
  };

  const loadPaises = async () => {
    try {
      const paisesData = await fetchPaises();
      setPaises(paisesData);
      const mx = paisesData.find((pais) => pais.codeAlpha2 === 'MX');

      if (!isEdit && mx) {
        setPaisSeleccionado(mx.id);
        setPaisMxId(mx.id);
        setPaisMx(mx);
        onInputChange('pais', mx.id);
      } else if (isEdit && participante?.paisNacimiento?.id == null && mx?.id) {
        setPaisSeleccionado(mx.id);
        setPaisMxId(mx.id);
        onInputChange('pais', mx.id);
      } else if (isEdit && participante?.paisNacimiento?.id) {
        setPaisSeleccionado(participante.paisNacimiento.id);
        setPaisMxId(mx?.id);
        onInputChange('pais', participante.paisNacimiento.id);
      }
    } catch (error) { console.error('Error al obtener paises:', error); }
  };

  const loadIdentificaciones = async () => {
    try { setDocumento(await fetchIdentificaciones()); }
    catch (error) { console.error('Error al obtener los documentos de identificación:', error); }
  };

  useEffect(() => {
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
    loadPosicionTrabajo();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (estados.length > 0 && participante?.entidadNacimiento) {
      const currentEstado = estados.find((estado) => estado?.name === participante.entidadNacimiento);
      if (currentEstado) loadMunicipios(currentEstado.id);
    }
  }, [estados, participante?.estado]);

  return {
    escolaridades,
    discapacidades,
    posicionTrabajo,
    condicionesMigratorias,
    gruposVulnerables,
    profesionesOficios,
    estados,
    setEstados,
    municipios,
    setMunicipios,
    lenguasIndigenas,
    ingresosMensuales,
    frecuenciaIngresos,
    paises,
    documento,
    paisSeleccionado,
    setPaisSeleccionado,
    paisMx,
    paisMxId,
    loadMunicipios,
    loadEstados,
  };
};

export default useDatosEstadisticosCatalogos;
