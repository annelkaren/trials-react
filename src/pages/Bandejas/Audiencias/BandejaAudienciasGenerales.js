import { Box, Grid } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAudienciasGeneralesConFiltros, removeAudiencia } from "shared/services/AudienciasService";
import BandejaAudienciaTable from "./BandejaAudienciaTable";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import ButtonAdd from "../../../components/Button/ButtonAdd";
import { buildDateRangeFromGridItem, DEFAULT_DATE_FILTER_OPERATORS } from "shared/utils/gridDateFilterUtils";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";

const ESTATUS_AUDIENCIA_OPTIONS = ["PROGRAMADA", "DESAHOGADA", "DESISTIMIENTO", "INCOMPARECENCIA", "DIFERIDA"];

const BandejaAudienciasGenerales = () => {
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);
    const [sortModel, setSortModel] = useState([{ field: "fechaHora", sort: "desc" }]);
    const [filterModel, setFilterModel] = useState({ items: [] });
    const [q, setQ] = useState("");
    const [error, setError] = useState("");
    const [itemToDelete, setItemToDelete] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMessage, setDialogMessage] = useState("");

    const columns = useMemo(() => ([
        { field: "tipoAudiencia", headerName: "Tipo", flex: 1, minWidth: 160, filterable: true },
        { field: "juez", headerName: "Juez", flex: 1.2, minWidth: 220, filterable: true },
        { field: "numCarpeta", headerName: "No. carpeta", flex: 1, minWidth: 170, filterable: true },
        { field: "lugar", headerName: "Lugar", flex: 1, minWidth: 180, filterable: true },
        {
            field: "fechaHora",
            headerName: "Fecha y hora",
            flex: 1,
            minWidth: 190,
            type: "dateTime",
            filterable: true,
            filterOperators: DEFAULT_DATE_FILTER_OPERATORS,
            renderCell: (params) => (params.value ? new Date(params.value).toLocaleString() : null),
        },
        {
            field: "estatus",
            headerName: "Estatus",
            flex: 1,
            minWidth: 140,
            filterable: true,
            type: "singleSelect",
            valueOptions: ESTATUS_AUDIENCIA_OPTIONS,
        },
    ]), []);

    const gridFilterMapping = useMemo(() => ({
        tipoAudiencia: "tipoAudiencia",
        juez: "juez",
        numCarpeta: "numCarpeta",
        lugar: "lugar",
        estatus: "estatus",
        fechaHora: {
            type: "dateRange",
            rangeBuilder: (item) => buildDateRangeFromGridItem(item, {
                serializeFrom: (value) => String(value).split("T")[0],
                serializeTo: (value) => String(value).split("T")[0],
            }),
        },
    }), []);

    const loadBandejaAudiencia = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
            const audienciasData = await fetchAudienciasGeneralesConFiltros({
                page,
                pageSize,
                sortModel,
                filters: {
                    key: q || undefined,
                    ...serverFiltersFromGrid,
                },
            });

            setRows(audienciasData.rows);
            setRowCount(audienciasData.total);
        } catch (loadError) {
            console.error("Error cargando registros:", loadError);
            setError("No se pudo cargar la bandeja.");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, sortModel, filterModel, q, gridFilterMapping]);

    useEffect(() => {
        loadBandejaAudiencia();
    }, [loadBandejaAudiencia]);

    const handleRefresh = () => {
        setQ("");
        setPage(0);
        setFilterModel({ items: [] });
    };

    const handleDelete = (id) => {
        setDialogMessage("La audiencia se eliminará de forma permanente");
        setItemToDelete(id);
        setDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        try {
            await removeAudiencia(itemToDelete);
            await loadBandejaAudiencia();
        } catch (deleteError) {
            console.error("Error eliminando registro:", deleteError);
        }

        setDialogOpen(false);
    };

    const handleCloseDialog = () => setDialogOpen(false);
    const handleCrearAudiencia = () => navigate("/api/bandeja/audiencias/crearAudiencias");

    const actionsTopBar = useMemo(() => ([
        {
            key: "crear-audiencia",
            render: () => <ButtonAdd onClick={handleCrearAudiencia} />,
        },
    ]), [handleCrearAudiencia]);

    return (
        <>
            <Grid className="box-sombra">
                <Grid sx={{ marginBottom: 2 }}>
                    <Breadcrumbs istitulo="true" className="title2" />
                </Grid>

                <Box>
                    <BandejaAudienciaTable
                        rows={rows}
                        rowCount={rowCount}
                        loading={loading}
                        page={page}
                        setPage={setPage}
                        pageSize={pageSize}
                        setPageSize={setPageSize}
                        sortModel={sortModel}
                        setSortModel={setSortModel}
                        filterModel={filterModel}
                        setFilterModel={setFilterModel}
                        q={q}
                        setQ={setQ}
                        onDelete={handleDelete}
                        handleRefresh={handleRefresh}
                        errorFetch={error}
                        columns={columns}
                        actionsTopBar={actionsTopBar}
                        isTab={false}
                        isConsulta={false}
                        useModernGrid
                    />
                </Box>
            </Grid>
            <ConfirmationDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onConfirm={handleConfirmDelete}
                message={dialogMessage}
            />
        </>
    );
};

export default BandejaAudienciasGenerales;
