import React, { useState, useEffect, useContext, useRef } from 'react';
import { Grid, TextField, Button, Box, Typography, Autocomplete, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions
 } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import keycloakConf from '@/api/keycloakConf';
import TableMovimientos from '@/components/Table/TableMovimientos';
import { useItem } from '@/components/ItemProvider/ItemContext';
import useDebounce from '@/hooks/useDebounce';
import { getAllTurno } from '@/shared/services/DocumentoService';
import { fetchJuzgadosFiltrados } from '@/shared/services/JuzgadosService';
import { fetchMaterias, getDistritos } from '@/shared/services/DistritosService';
import { fetchSecretarios } from '@/shared/services/PersonasService';


const BandejaTurno = () => {
  const [data, setData] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const { getToken } = useContext(keycloakConf);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTurno, setSelectedTurno] = useState(null);

  const { setItem } = useItem();

  const columns = [
    
    { 
      field: 'expediente', headerName: 'Expediente', flex: 1 
    },
    { 
      field: 'fecha', headerName: 'Turnado', flex: 1 
    },
    { 
      field: 'hora', headerName: 'Hora', flex: 1 
    },
    { 
      field: 'estado', headerName: 'Estado', flex: 1 
    },
    { 
      field: 'vencimiento', headerName: 'Vencimiento', flex: 1 
    },
    
    { 
      field: 'fechaCancelado', headerName: 'Cancelado', flex: 1 
    },
    { 
      field: 'nombreUsuario', headerName: 'Secretario', flex: 1.5, headerAlign: 'center' 
    },
    
    { 
      field: 'dias', headerName: 'Días', width: 70, align: 'center', headerAlign: 'center'
    },
    // { 
    //   field: 'tipoEntrada', headerName: 'Tipo Entrada', flex: 1 
    // },
    
  ];

  const actionColumnDefinition = {
    field: 'acciones',       // El 'field' debe ser único
    headerName: 'Acciones',
    sortable: false,
    filterable: false,
    width: 90,
    
    renderCell: (params) => {
      const rowData = params.row;

      return (
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <IconButton 
            color="primary" 
            size="small"
            title="Ver Expediente"
            onClick={() => handleViewDetails(rowData)}
          >
            <VisibilityIcon />
          </IconButton>
          
          {/* <IconButton 
            color="secondary" 
            size="small"
            title="Editar Turno"
            onClick={() => handleEdit(rowData)}
          >
            <EditIcon />
          </IconButton> */}
          
          
        </Box>
      );
    }
  };

  const finalColumns = [
    ...columns, 
    actionColumnDefinition
  ];

 
  const [q, setQ] = useState(''); // Para el buscador rápido del TopBar
  const [searchTrigger, setSearchTrigger] = useState(0);
  const debouncedSearchTerm = useDebounce(q, 500);
  const [sortModel, setSortModel] = useState([]); // Para el ordenamiento
  const [filterModel, setFilterModel] = useState({ items: [] }); // Para los filtros de la tabla

  // --- Estados para los filtros ---
  const [filters, setFilters] = useState({
    // key: '',
    juzgadoId: null,
    secretarioId: null,
    fechaInicial: '', 
    fechaFinal: '',   
    distritoId: null,
    materiaId: null,
  });

  const [listas, setListas] = useState({
    distritos: [],
    materias: [],
    juzgados: [],
    secretarios: [],
  });
  const [loadingCatalogos, setLoadingCatalogos] = useState(true);

  // const [hasSearched, setHasSearched] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const loadCatalogosPadre = async () => {
      try {
        setLoadingCatalogos(true);
        const token = getToken();
        // Llama a todas las peticiones en paralelo
        const [distritosData, materiasData] = await Promise.all([
        // const [distritosData, materiasData, secretariosData] = await Promise.all([
          getDistritos(token),
          fetchMaterias(token),
        ]);
        
        setListas(prev => ({
          ...prev,
          distritos: distritosData || [],
          materias: materiasData || [],
          // secretarios: secretariosData || [],
        }));
      } catch (error) {
        console.error("Error cargando catálogos padre", error);
      } finally {
        setLoadingCatalogos(false);
      }
    };
    
    loadCatalogosPadre();
  }, [getToken]);

  useEffect(() => {
    const loadJuzgados = async () => {
      if (filters.distritoId || filters.materiaId) {
        try {
          const token = getToken();
          const juzgadosData = await fetchJuzgadosFiltrados(token, filters.distritoId, filters.materiaId);
          setListas(prev => ({ ...prev, juzgados: juzgadosData || [] }));
        } catch (error) {
          console.error("Error cargando juzgados filtrados", error);
        }
      } else {
        // Si los padres no están seleccionados, vacía la lista de juzgados
        setListas(prev => ({ ...prev, juzgados: [] }));
      }
    };

    loadJuzgados();
  }, [filters.distritoId, filters.materiaId, getToken]);

  useEffect(() => {
    const loadSecretarios = async () => {
      if (filters.juzgadoId) {
        try {
          const token = getToken();
          const secretariosData = await fetchSecretarios(token, filters.juzgadoId);
          setListas(prev => ({ ...prev, secretarios: secretariosData || [] }));
        } catch (error) {
          console.error("Error cargando secretarios filtrados", error);
        }
      } else {
        setListas(prev => ({ ...prev, secretarios: [] }));
      }
    };

    loadSecretarios();
  }, [filters.juzgadoId, getToken]); // <-- Se re-ejecuta CADA VEZ que juzgadoId cambia

  // useEffect(() => {
  //   // Solo busca si el usuario ya hizo la primera búsqueda manual
  //   if (hasSearched) {
  //     fetchData();
  //   }
  // }, [page, rowsPerPage, debouncedSearchTerm, hasSearched]);
  const isFirstRun = useRef(true);

  useEffect(() => {
    // No hagas nada en la primera carga
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    
    // Cuando el debounce se activa, resetea la página y dispara la búsqueda
    setPage(0);
    setSearchTrigger(c => c + 1);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    // No busques si el disparador está en 0 (búsqueda inicial no hecha)
    if (searchTrigger === 0) return;

    fetchData(); // Solo llama a fetchData, no resetea nada
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage]);

  useEffect(() => {
    // No busques si el disparador está en 0 (búsqueda inicial no hecha)
    if (searchTrigger === 0) return;
    
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTrigger]);

  const fetchData = async () => {
    if (!filters.juzgadoId || !filters.secretarioId) {
        setData([]);
        setTotalElements(0);
        return;
    }

    setLoading(true);
    try {
      
      const combinedFilters = {
        ...filters,
        key: debouncedSearchTerm
      };
      const token = getToken();
      const result = await getAllTurno(token, combinedFilters, page, rowsPerPage);
      if (result && result.content) {
        setData(result.content);
        setTotalElements(result.totalElements);
      }
    } catch (error) {
      console.error("Error en el componente al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  

  const handleFilterChange = (e) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };


  const handleAutocompleteChange = (name, newValue) => {
    const newId = newValue ? newValue.id : null;
    
    setFilters(prev => {
      const newFilters = { ...prev, [name]: newId };

      
      if (name === 'distritoId' || name === 'materiaId') {
        newFilters.juzgadoId = null; 
        newFilters.secretarioId = null;
      }
      if (name === 'juzgadoId') {
        newFilters.secretarioId = null;  
      }
      
      return newFilters;
    });
  };

  // Ejecuta la búsqueda (resetea la página a 0)
  const handleSearch = () => {
    setPage(0); 
    // fetchData(); // Llama a la API con los filtros actuales
    setSearchTrigger(c => c + 1);
    // setHasSearched(true);
  };

 
  const isSearchDisabled = !filters.juzgadoId || !filters.secretarioId;

  const handleViewDetails = (row) => {
    console.log("Ver detalles de:", row);

    setItem(row);
    // setSelectedTurno(row); 
    // setModalOpen(true);
    navigate('/api/bandeja/expediente', { state: { isConsulta: true, tabnav: 0, returnPath: '/api/visitaduria/turnos' } });
    
  };

  const handleEdit = (row) => {
    console.log("Editar:", row.id);
    // Ajusta la ruta a tu pantalla de edición
    navigate(`/ruta-para-editar-turno/${row.id}`, { state: { turnoData: row } });
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedTurno(null);
  };


  return (
    // 5. ELIMINA EL <LocalizationProvider>
    <Box sx={{ p: 2 }}>
      {/* <Typography variant="h5" gutterBottom>
          Bandeja de Turnos
      </Typography> */}
      
      <Grid container spacing={2} sx={{ mb: 2, p: 2, border: '1px solid #ddd', borderRadius: '8px' }}>
       
        
        <Grid item xs={12} sm={6} md={4}>
            <Autocomplete
              id="distrito-select"
              options={listas.distritos}
              getOptionLabel={(option) => option.nombre}
              loading={loadingCatalogos}
              value={listas.distritos.find(d => d.id === filters.distritoId) || null}
              onChange={(event, newValue) => handleAutocompleteChange('distritoId', newValue)}
              renderInput={(params) => <TextField {...params} label="Distrito" />}
            />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
            <Autocomplete
              id="materia-select"
              options={listas.materias}
              getOptionLabel={(option) => option.nombre}
              loading={loadingCatalogos}
              value={listas.materias.find(m => m.id === filters.materiaId) || null}
              onChange={(event, newValue) => handleAutocompleteChange('materiaId', newValue)}
              renderInput={(params) => <TextField {...params} label="Materia" />}
            />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
            <Autocomplete
              id="juzgado-select"
              options={listas.juzgados} // Esta lista se actualiza dinámicamente
              getOptionLabel={(option) => option.nombre}
              loading={loadingCatalogos}
              disabled={!filters.distritoId && !filters.materiaId} // Deshabilitado hasta que los padres se seleccionen
              value={listas.juzgados.find(j => j.id === filters.juzgadoId) || null}
              onChange={(event, newValue) => handleAutocompleteChange('juzgadoId', newValue)}
              renderInput={(params) => (
                <TextField 
                  {...params} 
                  label="Juzgado"
                  helperText={(!filters.distritoId && !filters.materiaId) ? "Seleccione distrito o materia" : ""}
                />
              )}
            />
        </Grid>
        {/* <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Juzgado"
              name="juzgadoId"
              value={filters.juzgadoId}
              onChange={handleFilterChange}
              type="number"
              fullWidth
            />
        </Grid> */}
        
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            label="Fecha Inicial"
            type="date" 
            name="fechaInicial"
            value={filters.fechaInicial}
            onChange={handleFilterChange}
            fullWidth
            InputLabelProps={{
              shrink: true,
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            label="Fecha Final"
            type="date"
            name="fechaFinal"
            value={filters.fechaFinal}
            onChange={handleFilterChange}
            fullWidth
            InputLabelProps={{
              shrink: true,
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
            <Autocomplete
              id="secretario-select"
              options={listas.secretarios} // <-- Lista filtrada
              getOptionLabel={(option) => option.nombre}
              loading={loadingCatalogos}
              // Deshabilita si su padre (Juzgado) no está seleccionado
              disabled={!filters.juzgadoId} 
              value={listas.secretarios.find(s => s.id === filters.secretarioId) || null}
              onChange={(event, newValue) => {
                handleAutocompleteChange('secretarioId', newValue);
              }}
              renderInput={(params) => (
                <TextField 
                  {...params} 
                  label="Secretario" 
                  helperText={!filters.juzgadoId ? "Seleccione un juzgado" : ""}
            />
          )}
        />
        </Grid>
        <Grid item xs={12} container justifyContent="flex-end">
           {isSearchDisabled && (
                    <Typography variant="caption" sx={{ ml: 2, color: 'text.secondary' }}>
                        Seleccione juzgado y secretario para buscar.
                    </Typography>
                )}
          <Button variant="contained" color="primary" onClick={handleSearch} disabled={isSearchDisabled}>
               Buscar
          </Button>
          {/* <Grid item xs={12} sm={6} md={3}>
             <TextField
              label="Buscar (Clave, Folio, etc.)"
              name="key"
              value={filters.key}
              onChange={handleFilterChange}
              fullWidth
            />
          </Grid> */}
         
            
        </Grid>
        
      </Grid>
      {/* <Box sx={{ mb: 2, display: 'flex',  justifyContent: 'flex-end'}}>
      
            <TextField
              label="Buscar (Secretario, estado, Expediente...)"
              name="key" // <-- El 'name' sigue siendo 'key'
              value={filters.key} // <-- Sigue atado al mismo estado
              onChange={handleFilterChange} // <-- Sigue usando el mismo manejador
              variant="outlined"
              sx={{ width: '30%' }}
              
            />
        
          
      </Box> */}
      <Box sx={{ mt: 2, border: '1px solid #ddd', borderRadius: '8px' }}>
        
        {/* Borra el <pre> y pon esto: */}
        <TableMovimientos
          // --- Título y Buscador ---
          titleTable="Bandeja de Turnos"
          onRefresh={fetchData} 
          q={q}
          setQ={setQ}

          // --- Datos ---
          rows={data}
          rowCount={totalElements}
          loading={loading}
          getRowId={(row) => row.id} // Le dice a la tabla que 'id' es la llave primaria
          
          // --- Paginación (ya los tienes) ---
          page={page}
          setPage={setPage}
          pageSize={rowsPerPage}
          setPageSize={setRowsPerPage}
          
          // --- Estados Requeridos por el Componente ---
          sortModel={sortModel}
          setSortModel={setSortModel}
          filterModel={filterModel}
          setFilterModel={setFilterModel}
          
         
          columns={finalColumns}
          
          
          // actionColumn={actionColumnDefinition}cd ke
        />

        <Dialog 
          open={modalOpen} 
          onClose={handleCloseModal}
          maxWidth="md" // (Puedes hacerlo 'sm', 'md', 'lg')
          fullWidth
        >
          <DialogTitle sx={{ m: 0, p: 2 }}>
            Detalles del Turno
            {/* <IconButton
              aria-label="close"
              onClick={handleCloseModal}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton> */}
          </DialogTitle>
          
          <DialogContent dividers>
           
            {selectedTurno && (
              <Grid container spacing={2} sx={{ p: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">Expediente:</Typography>
                  <Typography variant="body1">{selectedTurno.expediente}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">Secretario:</Typography>
                  <Typography variant="body1">{selectedTurno.nombreUsuario}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="textSecondary">Fecha Turnado:</Typography>
                  <Typography variant="body1">{selectedTurno.fecha}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="textSecondary">Hora:</Typography>
                  <Typography variant="body1">{selectedTurno.hora}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="textSecondary">Estado:</Typography>
                  <Typography variant="body1">{selectedTurno.estado}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="textSecondary">Días:</Typography>
                  <Typography variant="body1">{selectedTurno.dias}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="textSecondary">Vencimiento:</Typography>
                  <Typography variant="body1">{selectedTurno.vencimiento}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="textSecondary">F. Cancelado:</Typography>
                  <Typography variant="body1">{selectedTurno.fechaCancelado}</Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          
          <DialogActions>
            <Button onClick={handleCloseModal}>
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>

      </Box>

      
    </Box>  //box principal
  );
};

export default BandejaTurno;