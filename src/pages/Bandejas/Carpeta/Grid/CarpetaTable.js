import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Tooltip } from "@mui/material";
import ApprovalIcon from "@mui/icons-material/Approval";
import PrintIcon from "@mui/icons-material/Print";
import { getCaratula, getSello } from "../../../../shared/services/DemandaService";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "shared/Util";
import TableMovimientos from "../../../../components/Table/TableMovimientos";
import useDebounce from "../../../../hooks/useDebounce";
import { fetchHistorialRegistrosConFiltros } from "shared/services/CarpetaService";
import { buildDateTimeRangeFromGridItem, DEFAULT_DATE_FILTER_OPERATORS } from "shared/utils/gridDateFilterUtils";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";

const CarpetaTable = () => {
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);
    const [sortModel, setSortModel] = useState([{ field: "id", sort: "desc" }]);
    const [filterModel, setFilterModel] = useState({ items: [] });
    const [q, setQ] = useState("");
    const debouncedQ = useDebounce(q, 500);
    const { showSnackbar } = useSnackbar();

    const gridFilterMapping = useMemo(() => ({
        folio: "folio",
        expediente: "expediente",
        materia: "materia",
        tipoEntrada: "tipoEntrada",
        organoJurisdiccional: "organoJurisdiccional",
        fechaRegistro: {
            type: "dateRange",
            rangeBuilder: buildDateTimeRangeFromGridItem,
        },
    }), []);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);

            const { rows: fetchedRows, total } = await fetchHistorialRegistrosConFiltros({
                serviceUrl: "/api/workflow/bandeja/historial",
                page,
                pageSize,
                sortModel,
                filters: {
                    key: debouncedQ || undefined,
                    ...serverFiltersFromGrid,
                },
            });

            setRows(fetchedRows);
            setRowCount(total);
        } catch (e) {
            console.error(e);
            setError("No se pudo cargar la bandeja.");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleDownloadSello = async (item) => {
        try {
            const sello = await getSello(item.documentoId);
            downloadPdf(sello);
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    const handleDownloadCaratula = async (item) => {
        try {
            const caratula = await getCaratula(item.documentoId);
            downloadPdf(caratula);
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    const onRefresh = () => loadData();

    const actionColumn = useMemo(() => ({
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        flex: 1,
        renderCell: (params) => (
            <>
                <Tooltip title="Impresión de sello">
                    <ApprovalIcon style={{ marginRight: "10px" }} className="icon-color" onClick={() => handleDownloadSello(params.row)} />
                </Tooltip>
                <Tooltip title="Impresión de carátula">
                    <PrintIcon className="icon-color" onClick={() => handleDownloadCaratula(params.row)} />
                </Tooltip>
            </>
        ),
    }), []);

    const extraColumns = [{
        field: "estaEnJuzgado",
        headerName: "Estado",
        sortable: false,
        filterable: false,
        flex: 1,
    }];

    return (
        <>
            <TableMovimientos
                titleTable="Historial"
                onRefresh={onRefresh}
                q={q}
                setQ={setQ}
                rows={rows}
                rowCount={rowCount}
                loading={loading}
                getRowId={(row) => row.movimientoId}
                page={page}
                setPage={setPage}
                pageSize={pageSize}
                setPageSize={setPageSize}
                sortModel={sortModel}
                setSortModel={setSortModel}
                filterModel={filterModel}
                setFilterModel={setFilterModel}
                errorFetch={error}
                actionColumn={actionColumn}
                extraColumns={extraColumns}
                columns={[
                    { field: "folio", headerName: "Folio", filterable: true, flex: 1 },
                    { field: "expediente", headerName: "Expediente", filterable: true, flex: 1 },
                    { field: "estaEnJuzgado", headerName: "Estado", filterable: true, flex: 1 },
                    { field: "materia", headerName: "Materia", filterable: true, flex: 1 },
                    { field: "tipoEntrada", headerName: "Tipo de entrada", filterable: true, flex: 1 },
                    {
                        field: "fechaRegistro",
                        headerName: "Fecha y hora",
                        filterable: true,
                        flex: 1,
                        type: "dateTime",
                        filterOperators: DEFAULT_DATE_FILTER_OPERATORS,
                        renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
                    },
                ]}
            />
        </>
    );
};

export default CarpetaTable;
