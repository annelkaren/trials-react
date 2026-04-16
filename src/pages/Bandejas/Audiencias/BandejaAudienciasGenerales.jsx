import { useNavigate } from "react-router-dom";
import { useCallback, useMemo, useState } from "react";
import useServerDataGrid from "@/hooks/useServerDataGrid";
import { fetchAudienciasGeneralesConFiltros, removeAudiencia, GRID_CONFIG } from "@/shared/services/AudienciasService";
import BandejaAudienciaTable from "./BandejaAudienciaTable";
import ConfirmationDialog from "@/components/Alert/ConfirmationDialog";
import ButtonAdd from "@/components/Button/ButtonAdd";
import { DEFAULT_DATE_FILTER_OPERATORS } from "@/shared/utils/gridDateFilterUtils";

const ESTATUS_AUDIENCIA_OPTIONS = ["PROGRAMADA", "DESAHOGADA", "DESISTIMIENTO", "INCOMPARECENCIA", "DIFERIDA"];

const BandejaAudienciasGenerales = () => {
    const navigate = useNavigate();
    const [itemToDelete, setItemToDelete] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMessage, setDialogMessage] = useState("");

    const filterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

    const {
        rows, rowCount, loading, errorFetch,
        paginationModel, onPaginationModelChange,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        loadList,
        handleRefresh,
    } = useServerDataGrid(fetchAudienciasGeneralesConFiltros, {
        filterMapping,
        initialSort: [{ field: "fechaHora", sort: "desc" }],
    });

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
            valueGetter: (value) => value ? new Date(value) : null,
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

    const handleDelete = (id) => {
        setDialogMessage("La audiencia se eliminará de forma permanente");
        setItemToDelete(id);
        setDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        try {
            await removeAudiencia(itemToDelete);
            await loadList();
        } catch (deleteError) {
            console.error("Error eliminando registro:", deleteError);
        }

        setDialogOpen(false);
    };

    const handleCloseDialog = () => setDialogOpen(false);
    const handleCrearAudiencia = useCallback(() => navigate("/api/bandeja/audiencias/crearAudiencias"), [navigate]);

    const actionsTopBar = useMemo(() => ([
        {
            key: "crear-audiencia",
            render: () => <ButtonAdd onClick={handleCrearAudiencia} />,
        },
    ]), [handleCrearAudiencia]);

    return (
        <>

            <BandejaAudienciaTable
                rows={rows}
                rowCount={rowCount}
                loading={loading}
                paginationModel={paginationModel}
                onPaginationModelChange={onPaginationModelChange}
                sortModel={sortModel}
                setSortModel={setSortModel}
                filterModel={filterModel}
                setFilterModel={setFilterModel}
                q={q}
                setQ={setQ}
                onDelete={handleDelete}
                handleRefresh={handleRefresh}
                errorFetch={errorFetch}
                columns={columns}
                actionsTopBar={actionsTopBar}
                isTab={false}
                isConsulta={false}
                useModernGrid
            />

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
