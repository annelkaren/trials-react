import {
  Box,
  Button,
  Divider,
  Grid,
  Autocomplete,
  TextField,
  CircularProgress,
  IconButton,
} from '@mui/material'
import { useContext, useEffect, useState, useCallback, useMemo } from 'react'
import keycloakConf from '@/api/keycloakConf'
import { obtenerAcuerdoCargado } from '@/shared/services/BandejaService';
import { fetchDistritosAll } from '@/shared/services/DistritosService';
import { fetchMateriasAll } from '@/pages/Catalogos/Materias/MateriasService';
import { useNavigate } from 'react-router-dom';
import { useItem } from '@/components/ItemProvider/ItemContext';
import useDebounce from '@/hooks/useDebounce';
import TableMovimientos from '@/components/Table/TableMovimientos';
import { fetchJuzgadosFilter } from '@/shared/services/JuzgadosService';
import { fetchAcuerdosVisitaduria } from '@/shared/services/DocumentoService';
import { fetchTipoAcuerdosV } from '@/pages/Bandejas/Asignado/detalle/Tabs/Acuerdo/AcuerdoService';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ArticleIcon from '@mui/icons-material/Visibility';
import { downloadPdf } from '@/shared/Util';

const formatDate = (dateString) => {
  if(!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(date);
};

const initialStateFilters = {
    distrito: null,
    materia: null,
    juzgado: null,
    fechaInicio: '',
    fechaFin: '',
    tipoAcuerdo: null,
    key: ""
}

const createExpediente = (idCarpeta) => ({
    carpetaId: idCarpeta,
})

const Visitaduria = () => {
  const { getToken } = useContext(keycloakConf)
  const [loading, setLoading] = useState(false)
  const [loadingCatalogos, setLoadingCatalogos] = useState(false)
  const [distritos, setDistritos] = useState([])
  const [materias, setMaterias] = useState([])
  const [juzgados, setJuzgados] = useState([])
  const [tiposAcuerdos, setTiposAcuerdos] = useState([])
  const [filters, setFilters] = useState(initialStateFilters)
  const [rows, setRows] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const navigate = useNavigate()
  const {setItem } = useItem();
  const [q, setQ] = useState('');
  const [sortModel, setSortModel] = useState([]);
  const debouncedQ = useDebounce(q, 500);

  const handleVerDetalle = useCallback((idCarpeta) =>{
    const expediente = createExpediente(idCarpeta);
    setItem(expediente);
      navigate(`/api/bandeja/expediente`, {
        state: {
          item: expediente,
          tabnav: 0,
          isConsulta: true,
          from: '/api/visitaduria/acuerdos',
        },
      })

  }, [navigate, setItem]);

  const handleVerArchivo = useCallback(async (id) =>{
    const token = getToken();    
    let documento = await obtenerAcuerdoCargado(id)
    downloadPdf(documento)
  },[getToken]);

  const visitaduriaColumns = useMemo(
    () => [
      {
        field: 'expediente',
        headerName: 'Expediente',
        minWidth: 120,
        width: 120,
      },
      {
        field: 'tipoAcuerdo',
        headerName: 'Tipo de Acuerdo',
        flex: 1,
        minWidth: 200,
        renderCell: (params) => (
          <Box
            sx={{
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              lineHeight: 1.4,
            }}>
            {params.value}
          </Box>
        ),
      },
      {
        field: 'fechaAlta',
        headerName: 'Fecha y Hora',
        minWidth: 180,
        width: 180,
        valueFormatter: (params) => formatDate(params.value),
      },
      {
        field: 'nombreCompletoPersonal',
        headerName: 'Personal',
        flex: 1,
        minWidth: 200,
      },
      {
        field: 'emailsNotificados',
        headerName: 'Correos notificados',
        flex: 1,
        minWidth: 200,
        renderCell: (params) => (
          <Box
            sx={{
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              lineHeight: 1.4,
            }}>
            {params.value}
          </Box>
        ),
      },
      {
        field: 'actions',
        headerName: 'Acciones',
        sortable: false,
        filterable: false,
        disableExport: true,
        minWidth: 120,
        width: 120,
        renderCell: (params) => (
          <Box>
            <IconButton
              color="primary"
              onClick={(e) => {
                e.stopPropagation()
                handleVerDetalle(params.row.idCarpeta)
              }}
              title="Ver expediente">
              <VisibilityIcon />
            </IconButton>
            <IconButton
              color="default"
              onClick={(e) => {
                e.stopPropagation()
                handleVerArchivo(params.row.id)
              }}
              title="Ver Archivo">
              <ArticleIcon />
            </IconButton>
          </Box>
        ),
      },
    ],
    [handleVerDetalle, handleVerArchivo]
  )

  useEffect(() => {
    if (debouncedQ !== filters.key) {
      setFilters((prev) => ({
        ...prev,
        key: debouncedQ,
      }))
    }
  }, [debouncedQ, filters.key]);

  useEffect(() => {
    const loadCatalogosPadre = async () => {
      setLoadingCatalogos(true)
      try {
        const token = getToken()
        const [distritos, materias] = await Promise.all([
          fetchDistritosAll(token),
          fetchMateriasAll(token),
        ])
        setDistritos(distritos)
        setMaterias(materias)
      } catch (error) {
        console.error('Error al cargar catálogos:', error)
      } finally {
        setLoadingCatalogos(false)
      }
    }
    loadCatalogosPadre()
  }, [getToken])

  useEffect(() => {
    const loadJuzgados = async () => {
      if (!filters.materia && !filters.distrito) {
        setJuzgados([])
        return
      }
      try {
        const token = getToken()
        const materiaId = filters.materia ? filters.materia.id : null
        const distritoId = filters.distrito ? filters.distrito.id : null
        const juzgados = await fetchJuzgadosFilter(token, materiaId, distritoId)
        setJuzgados(juzgados)
      } catch (error) {
        console.error('Error al cargar juzgados:', error)
      }
    }
    loadJuzgados()
  }, [filters.materia, filters.distrito, getToken])

  useEffect(() => {
    const loadTiposAcuerdos = async () => {
      if (!filters.juzgado || !filters.materia) {
        setTiposAcuerdos([])
        return
      }
      try {
        const token = getToken()
        const juzgadoId = filters.juzgado ? filters.juzgado.id : null
        const materiaId = filters.materia ? filters.materia.id : null
        const tiposAcuerdos = await fetchTipoAcuerdosV(token, juzgadoId, materiaId)
        setTiposAcuerdos(tiposAcuerdos)
      } catch (error) {
        console.error('Error al cargar tipos de acuerdos:', error)
      }
    }
    loadTiposAcuerdos()
  }, [filters.juzgado, filters.materia, getToken])

  const loadAcuerdos = useCallback(
    async (isSearchButton = false, isRefresh = false) => {
      setLoading(true)

      const token = getToken()
      const fechaInicioISO = filters.fechaInicio
        ? `${filters.fechaInicio}T00:00:00` 
        : null
      const fechaFinISO = filters.fechaFin
        ? `${filters.fechaFin}T23:59:59` 
        : null
      const sort = sortModel.length > 0  
        ? `${sortModel[0].field},${sortModel[0].sort}`
        : null;
      const currentFilters = isRefresh ? initialStateFilters : filters;

      try {
        const response = await fetchAcuerdosVisitaduria(token, {
          page: isSearchButton || isRefresh ? 0 : page,
          size: pageSize,
          juzgadoId: currentFilters.juzgado ? currentFilters.juzgado.id : null,
          tipoAcuerdo: currentFilters.tipoAcuerdo ? currentFilters.tipoAcuerdo.nombreAcuerdo : null,
          fechaInicio: fechaInicioISO,
          fechaFin: fechaFinISO,
          key: filters.key,
          sort: sort,
        })

        setRows(response.content || [])
        setTotalRows(response.totalElements || 0)

        if (isSearchButton) {
          setPage(0)
        }
      } catch (error) {
        console.error('Error al cargar acuerdos:', error)
        setRows([])
        setTotalRows(0)
      } finally {
        setLoading(false)
      }
    },
    [getToken, filters, page, pageSize, sortModel]
  )

  const handleRefresh = () => {
    setQ('')
    setFilters(initialStateFilters)
    setPage(0)
    loadAcuerdos(true)
  }

  const handleSearch = () => {
    loadAcuerdos(true)
  }

  useEffect(() => {
    loadAcuerdos(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, loadAcuerdos])

  const handleFilterChange = (name, value) => {

    const val = (name === 'fechaInicio' || name === 'fechaFin') ? value.target.value : value;

    setFilters((prev) => ({
      ...prev,
      [name]: val,
      ...((name === 'distrito' || name === 'materia') && {
        juzgado: null,
        tipoAcuerdo: null,
      }),
      ...(name === 'juzgado' && { tipoAcuerdo: null }),
    }))
  }
  return (
      <Box mb={2}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Button
            variant="contained"
            className="button-save"
            onClick={handleSearch}>
            Buscar
          </Button>
        </Box>
        <Box sx={{ marginTop: 2, marginBottom: 2 }}>
          <Divider />
        </Box>
        <Grid container spacing={2} className="box-sombra" sx={{ p: 2, mb: 2 }}>
          <Grid item xs={12} md={4}>
            <Autocomplete
              options={distritos}
              getOptionLabel={(option) => option.nombre}
              value={filters.distrito}
              onChange={(event, newValue) => {
                handleFilterChange('distrito', newValue)
              }}
              loading={loadingCatalogos}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Distrito"
                  variant="outlined"
                  size="small"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingCatalogos ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Autocomplete
              options={materias}
              getOptionLabel={(option) => option.nombre}
              value={filters.materia}
              onChange={(event, newValue) => {
                handleFilterChange('materia', newValue)
              }}
              loading={loadingCatalogos}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Materia"
                  variant="outlined"
                  size="small"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingCatalogos ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Autocomplete
              options={juzgados}
              getOptionLabel={(option) => option.nombre}
              value={filters.juzgado}
              disabled={!filters.distrito && !filters.materia}
              onChange={(event, newValue) => {
                handleFilterChange('juzgado', newValue)
              }}
              loading={loadingCatalogos}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Juzgado"
                  variant="outlined"
                  size="small"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingCatalogos ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <Autocomplete
              options={tiposAcuerdos}
              getOptionLabel={(option) => option.nombreAcuerdo}
              value={filters.tipoAcuerdo}
              disabled={!filters.juzgado || !filters.materia}
              onChange={(event, newValue) => {
                handleFilterChange('tipoAcuerdo', newValue)
              }}
              loading={loadingCatalogos}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Tipos de Acuerdo"
                  variant="outlined"
                  size="small"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingCatalogos ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              label="Fecha Inicio"
              type="date"
              value={filters.fechaInicio}
              onChange={(e) => {
                handleFilterChange('fechaInicio', e)
              }}
              InputLabelProps={{ shrink: true }}
              size='small'
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              label="Fecha Fin"
              type="date"
              value={filters.fechaFin}
              onChange={(e) => {
                handleFilterChange('fechaFin', e)
              }}
              InputLabelProps={{ shrink: true }}
              size='small'
              fullWidth
            />
          </Grid>
        </Grid>

        <Box>
          <TableMovimientos
            titleTable="Acuerdos Visitaduría"
            rows={rows}
            rowCount={totalRows}
            loading={loading}
            getRowId={(row) => row.id} 
            q={q}
            setQ={setQ}
            page={page}
            setPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            sortModel={sortModel}
            setSortModel={setSortModel}
            columns={visitaduriaColumns}
            onRefresh={handleRefresh}
          />
        </Box>
      </Box>
  )
}

export default Visitaduria