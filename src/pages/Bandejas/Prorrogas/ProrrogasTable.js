import { Box, Checkbox, Grid, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import StyledTableRow from "../../../shared/css/StylesTablesRows";
import { useCallback, useContext, useEffect, useState } from "react";
import text from "../../../assets/Glosario";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import InfoIcon from '@mui/icons-material/Info';
import PrintIcon from '@mui/icons-material/Print';
import { DataGrid, esES } from '@mui/x-data-grid';
import { fetchProrrogasAll } from "./ProrrogasService";
import { Button, Alert, Snackbar } from '@mui/material';
import keycloakConf from "../../../api/keycloakConf";
import ProrrogaModal from "./ProrrogaModal";

const ProrrogasTable = ({
    bandeja,
    pageable,
    pagee,
    setPagee,
    rowsPerPage,
    setRowsPerPage,
    loadBandejaProrrogas,
    loadingg,
    cartItems,
    setCartItems,
    setSearchQuery,

}) => {

    //variables:
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalRows, setTotalRows] = useState(0);
    const [page, setPage] = useState(0); // Página actual (0-indexed)
    const [pageSize, setPageSize] = useState(10); // Tamaño de la página
    const [sortModel, setSortModel] = useState([]); // Modelo de ordenación
    const [filterModel, setFilterModel] = useState({ items: [] }); // Modelo de filtrado
    const [selectedRows, setSelectedRows] = useState([]); // IDs de filas seleccionadas

    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const { getToken } = useContext(keycloakConf);
    const [openModalProrroga, setOpenModalProrroga] = useState(false);
    const [itemSelected, setItemSelected] = useState("");

    // --- Definición de Columnas ---
    const columns = [
        { field: 'expediente', headerName: text.NoExpediente, width: 130,  editable: false },
        { field: 'tipoEntrada', headerName: text.TipoEntrada, width: 130, editable: false },
        { field: 'motivo', headerName: text.motivoTurnado, width: 290, editable: false },
        { field: 'fechaTermino', type: 'date', headerName: 'Cumplimiento de termino', type: 'date', width: 210, editable: false  },
        { field: 'fechaAltaSolicitud', type: 'date', headerName: 'Alta solicitud de prorroga', width: 210, editable: false },
        { field: 'fechaProrroga', type: 'date', headerName: 'Nuevo término propuesto', type: 'date', width: 210, editable: false  },
        { field: 'nombreCompleto', headerName: 'Solicitante', width: 180, editable: false },
        {
            field: 'acciones',
            headerName: 'Acciones',
            sortable: false,
            filterable: false,
            width: 100,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                        color="primary"
                        aria-label="editar"
                        onClick={() => modalAutorizacion(params.row)}
                    >
                        <EditIcon />
                    </IconButton>

                </Box>
            ),
        },
    ];

    const modalAutorizacion = (row) => {
        console.log(row);
        setOpenModalProrroga(true);
        setItemSelected(row);

    }


    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            //obtenemos el token: 
            const token = getToken();
            // Aquí se llama a la función `WorkspaceUsers` del servicio
            // Se le pasan los parámetros necesarios para la paginación, ordenación y filtrado
            const result = await fetchProrrogasAll(token, page, pageSize, sortModel, filterModel);
            setData(result.data); // result.data contiene el 'content' de tu Spring Boot
            setTotalRows(result.total); // result.total contiene el 'totalElements' de tu Spring Boot
        } catch (error) {
            console.error("Error al cargar los datos:", error);

        } finally {
            setLoading(false);
        }
    }, [page, pageSize, sortModel, filterModel]); // Dependencias de useCallback

    useEffect(() => {
        fetchData(); // `WorkspaceData` se llama aquí cuando el componente se monta o sus dependencias cambian
    }, [fetchData]);


    return (
        <>
            <Box sx={{ width: '100%' }}>
                <Box sx={{ width: "100%", position: 'relative' }}>
                    <Grid className="box-sombra">
                        <Paper sx={{
                            width: "100%",
                           
                            height: 600,  
                            overflow: 'hidden',
                            position: 'relative'
                        }}>
                            <DataGrid
                                rows={data}
                                columns={columns}
                                rowCount={totalRows} // Importante para la paginación del lado del servidor
                                loading={loading}
                                paginationModel={{ page, pageSize }}
                                paginationMode="server" // Indica que la paginación la maneja el servidor
                                onPaginationModelChange={(model) => {
                                    setPage(model.page);
                                    setPageSize(model.pageSize);
                                }}
                                sortingMode="server" // Indica que la ordenación la maneja el servidor
                                sortModel={sortModel}
                                onSortModelChange={setSortModel}
                                filterMode="server" // Indica que el filtrado lo maneja el servidor
                                filterModel={filterModel}
                                onFilterModelChange={setFilterModel}
                                checkboxSelection // Habilita los checkboxes de selección
                                onRowSelectionModelChange={(selection) => {
                                    setSelectedRows(selection);
                                    console.log("Filas seleccionadas:", selection);
                                }}
                                // Configuración de localización a español
                                localeText={esES.components.MuiDataGrid.defaultProps.localeText}
                                getRowHeight={({ model }) => {
                                    const baseHeight = 52;
                                    const lineHeight = 20;
                                    const maxContentLength = Math.max(
                                        model.expediente?.length || 0,
                                        model.tipoEntrada?.length || 0,
                                        model.motivo?.length || 0,
                                        model.fechaTermino?.length || 0,
                                        model.fechaAltaSolicitud?.length || 0,
                                        model.fechaProrroga?.length || 0,
                                        model.nombreCompleto?.length || 0
                                    );
                                    const lines = Math.ceil(maxContentLength / 30);
                                    return baseHeight + (lines > 1 ? (lines - 1) * lineHeight : 0);
                                }}
                            />
                        </Paper>

                    </Grid>
                </Box>

            </Box>

            <ProrrogaModal
                openModal={ openModalProrroga }
                onClose={  () =>  setOpenModalProrroga(false)  }
                selectedCount={ 2 }
                data={  itemSelected }
            />

        </>
    );
}

export default ProrrogasTable;
