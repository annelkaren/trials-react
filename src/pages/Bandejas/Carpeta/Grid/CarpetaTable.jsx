import { useMemo } from "react";
import { Tooltip } from "@mui/material";
import ApprovalIcon from "@mui/icons-material/Approval";
import PrintIcon from "@mui/icons-material/Print";
import { getCaratula, getSello } from "@/shared/services/DemandaService";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "@/shared/Util";
import TableMovimientos from "@/components/Table/TableMovimientos";
import { fetchHistorialRegistrosConFiltros, HISTORIAL_GRID_CONFIG } from "@/shared/services/CarpetaService";
import { DEFAULT_DATE_FILTER_OPERATORS } from "@/shared/utils/gridDateFilterUtils";
import useServerDataGrid from "@/hooks/useServerDataGrid";

const CarpetaTable = () => {
    const { showSnackbar } = useSnackbar();

    const filterMapping = useMemo(() => HISTORIAL_GRID_CONFIG.filterMapping, []);

    const {
        rows, rowCount, loading, errorFetch,
        paginationModel, onPaginationModelChange,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        handleRefresh,
    } = useServerDataGrid(fetchHistorialRegistrosConFiltros, {
        filterMapping,
        initialSort: [{ field: "id", sort: "desc" }],
    });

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

    const columns = useMemo(() => ([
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
            valueGetter: (value) => value ? new Date(value) : null,
            renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
        },


    ]), []);

    {  /**
        TODO: IMPLEMENTAR CORRECTAMENTE LA IMPRESIÓN DE CARATULA Y SELLO DESSDE EL HISTORIAL.
         {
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
        },
        
        */  }

    return (
        <TableMovimientos
            titleTable="Historial"
            onRefresh={handleRefresh}
            q={q}
            setQ={setQ}
            rows={rows}
            rowCount={rowCount}
            loading={loading}
            getRowId={(row) => row.movimientoId}
            paginationModel={paginationModel}
            onPaginationModelChange={onPaginationModelChange}
            sortModel={sortModel}
            setSortModel={setSortModel}
            filterModel={filterModel}
            setFilterModel={setFilterModel}
            errorFetch={errorFetch}
            columns={columns}
        />
    );
};

export default CarpetaTable;
