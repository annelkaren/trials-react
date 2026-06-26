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
import VisibilityIcon from '@mui/icons-material/Visibility';
import { downloadPdf } from '@/shared/Util';
import { fetchCatalogos } from '@/shared/services/CarpetaService';
import { fetchCarpetaVisitaduria } from '@/shared/services/DocumentoService';
import { getDocumento } from '@/shared/services/BandejaService';
import { getDocumentoByCarpetaId } from '@/shared/services/BandejaService';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';

const formatDate = (dateString) => {
    if (!dateString) return '-';

    const date = new Date(dateString);

    return new Intl.DateTimeFormat('es-MX', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).format(date);
};

const initialStateFilters = {
    distrito: null,
    materia: null,
    juzgado: null,
    fechaInicio: '',
    fechaFin: '',
    tipoEntrada: null,
    key: ""
}

const createExpediente = (idCarpeta) => ({
    carpetaId: idCarpeta,
})

const BandejaOficialia = () => {
    const { getToken } = useContext(keycloakConf)
    const [loading, setLoading] = useState(false)
    const [loadingCatalogos, setLoadingCatalogos] = useState(false)
    const [distritos, setDistritos] = useState([])
    const [materias, setMaterias] = useState([])
    const [juzgados, setJuzgados] = useState([])
    const [tiposEntradas, setTiposEntradas] = useState([])
    const [filters, setFilters] = useState(initialStateFilters)
    const [rows, setRows] = useState([])
    const [totalRows, setTotalRows] = useState(0)
    const [page, setPage] = useState(0)
    const [pageSize, setPageSize] = useState(10)
    const navigate = useNavigate()
    const { setItem } = useItem();
    const [q, setQ] = useState('');
    const [sortModel, setSortModel] = useState([]);
    const debouncedQ = useDebounce(q, 500);
    const { showSnackbar } = useSnackbar();

    const handleVerDetalle = useCallback((idCarpeta) => {
        const expediente = createExpediente(idCarpeta);
        setItem(expediente);
        navigate(`/api/bandeja/expediente`, {
            state: {
                item: expediente,
                tabnav: 0,
                isConsulta: true,
                from: '/api/visitaduria/oficialias',
            },
        })

    }, [navigate, setItem]);

    const handleVerArchivo = useCallback(async (id) => {
        const token = getToken();
        let documento = await obtenerAcuerdoCargado(id)
        downloadPdf(documento)
    }, [getToken]);

    const visitaduriaColumns = useMemo(
        () => [
            {
                field: 'expediente',
                headerName: 'Expediente',
                minWidth: 120,
                width: 130,
            },
            {
                field: 'fechaRecepcion',
                headerName: 'Fecha de recepción',
                renderCell: (params) => formatDate(params.row.fechaRecepcion),
                minWidth: 160,
                width: 230,
            },
            {
                field: 'turnadoSecretario',
                headerName: 'Turnado a secretario',
                minWidth: 180,
                width: 230,
                renderCell: (params) => formatDate(params.row.turnadoSecretario),
            },
            {
                field: 'descripcion',
                headerName: 'Descripción',
                flex: 1,
                minWidth: 200,
            },
            {
                field: 'dias',
                headerName: 'Dias',
                flex: 1,
                minWidth: 100,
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
                                e.stopPropagation();
                                handleVerArchivoVisitaduria(params.row);
                            }}
                            title="Ver expediente">
                            <VisibilityIcon />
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
        const loadTiposEntradas = async () => {
            setTiposEntradas([])
            try {
                const token = getToken();
                const tipos = await fetchCatalogos("tipoEntradas");
                setTiposEntradas(tipos);
            } catch (error) {
                console.error('Error al cargar tipos de acuerdos:', error);
            }
        }
        loadTiposEntradas()
    }, [getToken])

    const loadCarpetas = useCallback(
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
                const response = await fetchCarpetaVisitaduria(token, {
                    page: isSearchButton || isRefresh ? 0 : page,
                    size: pageSize,
                    juzgadoId: currentFilters.juzgado ? currentFilters.juzgado.id : null,
                    tipoEntrada: currentFilters.tipoEntrada ? currentFilters.tipoEntrada.clave : null,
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
        loadCarpetas(true)
    }

    const handleSearch = () => {
        loadCarpetas(true)
    }

    useEffect(() => {
        loadCarpetas(false)
    }, [page, pageSize, loadCarpetas])

    const handleVerArchivoVisitaduria = useCallback(async (row) => {
        try {
            let documento;
            if (row.tipo === 'DOCUMENTO') {
                documento = await getDocumento(row.id);
            } else {
                documento = await getDocumentoByCarpetaId(row.id);
            }

            downloadPdf(documento);

        } catch (error) {
            showSnackbar("Aún no existe documento digitalizado", "error");
        }
    }, [showSnackbar]);

    const handleFilterChange = (name, value) => {

        const val = (name === 'fechaInicio' || name === 'fechaFin') ? value.target.value : value;

        setFilters((prev) => ({
            ...prev,
            [name]: val,
            ...((name === 'distrito' || name === 'materia') && {
                juzgado: null,
                tipoEntrada: null,
            }),
            ...(name === 'juzgado' && { tipoEntrada: null }),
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
                        options={tiposEntradas}
                        getOptionLabel={(option) => option.etiqueta}
                        value={filters.clave}
                        onChange={(event, newValue) => {
                            handleFilterChange('tipoEntrada', newValue)
                        }}
                        loading={loadingCatalogos}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Tipos de Entrada"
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
                    titleTable="Documentos Visitaduría"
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

export default BandejaOficialia