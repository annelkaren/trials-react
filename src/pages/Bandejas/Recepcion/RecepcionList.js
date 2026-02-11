import { Box, Tooltip } from "@mui/material";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchAnexosDocumento, fetchItemById, fetchListConFiltros } from "shared/services/BandejaRecepcionService";
import IndicadoresComponent from "../../../components/Indicadores/Indicadores";
import TableMovimientos from "components/Table/TableMovimientos";
import useDebounce from "hooks/useDebounce";
import UndoIcon from '@mui/icons-material/Undo';
import AddTaskIcon from '@mui/icons-material/AddTask';
import ReturnTurnadoModal from "components/Modal/ReturnTurnadoModal";
import RecepcionModal from "components/ModalPersonalJuzgado/RecepcionModal";
import { movimientoPersonalJuzgado } from "shared/services/DocumentoService";
import { useSnackbar } from "hooks/SnackbarProvider/SnackbarProvider";
import Recepcion from "./Recepcion";
import { UpdateEstatusAnexos } from "shared/services/BandejaService";
import { DefaultWrappedCell } from "shared/Util";

const RecepcionList = () => {
    const expresionQR = /^[A-Z].\d+$/;

    const indicadoresRef = useRef(); // Crear referencia para el componente hijo
    const { showSnackbar } = useSnackbar();
    const [selectedExpediente, setSelectedExpediente] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [recepcionItem, setRecepcionItem] = useState(null);
    const [isRecepcionModalOpen, setIsRecepcionModalOpen] = useState(false);
    const [dataRecepcion, setDataRecepcion] = useState();
    const [modalAnotaciones, setModalAnotaciones] = useState(false);
    // Estado de tabla
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // paginación v5
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    // orden v5
    const [sortModel, setSortModel] = useState([{ field: 'id', sort: 'desc' }]);

    // filtros del grid v5
    const [filterModel, setFilterModel] = useState({ items: [] });

    // filtros de barra 
    const [q, setQ] = useState('');
    // espera 500 milisegudnos para ejecutar la consulta despues del ultimo tipeo, esto para no saturar a la API con llamados por cada tipeo.
    const debouncedQ = useDebounce(q, 500);

    const handleShowModalWithConcepto = (item) => {
        setRecepcionItem(item);
        setIsRecepcionModalOpen(true);
    }

    const getItemInLocalStorage = (item) => {
        const tempData = JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
        const existingItem = tempData.find((i) => i.documentoId === item.documentoId);
        return existingItem;
    }

    const handleShowModalAnotaciones = async (item) => {
        try {
            let data = await fetchAnexosDocumento(item.movimientoId);
            let tempData = getItemInLocalStorage(item);

            data.documentoId = item.documentoId;
            data.observaciones = tempData ? tempData.observaciones : "";
            data.recomendaciones = tempData ? tempData.recomendaciones : "";
            data.anexos = tempData ? tempData.anexos : data.anexos;
            data.movimientoId = tempData ? tempData.movimientoId : item.movimientoId;

            setDataRecepcion(data);
            setModalAnotaciones(true);

        } catch (error) {
            console.error("Error al cargar los datos:", error);
        }


    }

    const recibirCorrespondenciaIndividualInterno = async (item) => {

        try {
            const formData = [{
                idDocumentoRecepcion: item.idDocumentoRecepcion,
                idConcepto: item.idConcepto,
                idCarpetaRecepcion: item.idCarpetaRecepcion,
                tipoEntrada: item.tipoEntrada,
            }];

            const result = await movimientoPersonalJuzgado(formData);
            handleRefresh();
            showSnackbar('Recepción de correspondencia realizada con éxito', 'success');
        } catch (error) {
            console.log("Error al recepcionar la conrrespondencia ", error);
            showSnackbar("Ha ocurrido un error", "error");

        }
    }

    const recibirCorrespondenciaIndividual = async (item) => {
        const formData = [{
            movimientoId: item.movimientoId,
            documentoId: item.documentoId,
            anexos: item.anexos || [],
            observaciones: item.observaciones || "",
            recomendaciones: item.recomendaciones || ""
        }];

        try {
            await UpdateEstatusAnexos(formData);

            showSnackbar("Correspondencia recibida correctamente.", "success");
            handleRefresh();
        } catch (error) {
            console.log("Error al recepcionar la correspondencia: ", error);

            showSnackbar("Ha ocurrido error", "error");
        }

    }

    const columnsTable = [
        { field: 'folio', headerName: 'Folio', flex: 1, minWidth: 120 },
        { field: 'expediente', headerName: 'No. Expediente', flex: 1, minWidth: 180 },
        {
            field: 'tipoEntrada', headerName: 'Tipo de entrada', flex: 1, minWidth: 190,
            renderCell: (params) => (
                <>
                    {params.row.tipoEntrada === 'CORREO_ELECTRONICO' && (
                        <>Promoción electronica</>)}
                    {params.row.tipoEntrada !== 'CORREO_ELECTRONICO' && (
                        <>{params.row.tipoEntrada}</>)}
                </>
            )
        },
        {
            field: 'origen', headerName: 'Origen', flex: 1, minWidth: 240,
            renderCell: (params) => <DefaultWrappedCell value={params.value} />
        },
        {
            field: 'concepto', headerName: 'Motivo turnado', flex: 1, minWidth: 240,
            renderCell: (params) => <DefaultWrappedCell value={params.value} />
        },
        {
            field: 'fechaHoraEnvio', headerName: 'Fecha y hora de envío', flex: 1, minWidth: 190,
            renderCell: (params) => (<>{new Date(params.row.fechaHoraEnvio).toLocaleString()}</>)
        },
        {
            field: "Acciones", headerName: "Acciones", flex: 1, minWidth: 170, renderCell: (params) => (<>
                {params.row.tipoPromocion !== 'CORREO_ELECTRONICO' && (
                    <Tooltip title="Devolver">
                        <UndoIcon
                            style={{ marginRight: '10px', cursor: 'pointer' }}
                            className="icon-color"
                            onClick={
                                () => {
                                    setSelectedExpediente({ expediente: params.row.expediente, documentoId: params.row.carpetaId, isInterno: params.row.isInterno });
                                    setIsModalOpen(true);
                                }

                            }
                        />
                    </Tooltip>
                )}

                <Tooltip title="Anotaciones">
                    <AddTaskIcon
                        style={{ marginRight: '10px', cursor: 'pointer' }}
                        className="icon-color"
                        onClick={() =>
                            params.row.isInterno
                                ? handleShowModalWithConcepto(params.row)
                                : handleShowModalAnotaciones(params.row)
                        }

                    />
                </Tooltip>


            </>)
        }
    ]


    const buildServerFiltersFromGrid = (model) => {
        const parsed = {};
        (model?.items || []).forEach((it) => {
            const { columnField, value } = it || {};
            if (value == null || value === '') return;

            // mapea columna → parámetro del back
            switch (columnField) {
                case 'folio':
                    parsed.folio = value;
                    break;
                case 'expediente':
                    parsed.expediente = value;
                    break;
                case 'tipoEntrada':
                    parsed.tipoEntrada = value;
                    break;
                case 'origen':
                    parsed.origen = value;
                    break;
                case 'concepto':
                    parsed.concepto = value;
                    break;
                case 'fechaHoraEnvio':
                    parsed.fechaHoraEnvio = value;
                    break;

                default: parsed.q = value;
            }

        });
        return parsed;
    };

    const loadBandejas = useCallback(async () => {

        setLoading(true);
        setError('');
        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);
            const { rows, total } = await fetchListConFiltros({
                page,
                pageSize,
                sortModel,
                filters: {
                    key: debouncedQ || undefined,
                    ...serverFiltersFromGrid,
                },
            });


            if (rows.length === 1 && expresionQR.test(q)) {
                const item = rows[0];
                item.isInterno ? handleShowModalWithConcepto(item) : handleShowModalAnotaciones(item);
            }

            setRows(rows);
            setRowCount(total);
        } catch (error) {
            console.error(error);
            setError('No se pudo cargar la bandeja.');
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, sortModel, filterModel, debouncedQ])

    useEffect(() => { loadBandejas(); }, [loadBandejas]);
    const handleRefresh = () => {
        setQ('');
        setPage(0);
        loadBandejas();
        indicadoresRef.current.loadIndicadores();
    };

    return (
        <>
            <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">

                <IndicadoresComponent
                    ref={indicadoresRef}
                    isRecepcion={true}
                />

            </Box>
            <Box>

                <TableMovimientos
                    titleTable={"Bandeja de recepción"}
                    onRefresh={handleRefresh}
                    q={q}
                    setQ={setQ}
                    rows={rows}
                    rowCount={rowCount}
                    loading={loading}
                    getRowId={(row) => row.id}
                    page={page}
                    setPage={setPage}
                    pageSize={pageSize}
                    setPageSize={setPageSize}
                    sortModel={sortModel}
                    setSortModel={setSortModel}
                    filterModel={filterModel}
                    setFilterModel={setFilterModel}
                    errorFetch={error}
                    columns={columnsTable}
                />


            </Box>

            {  /*  MODAL PARA REGRESAR YA SEA A OFICIALIA O A RL ORIGEN.  */}
            <ReturnTurnadoModal
                isOpen={isModalOpen}
                handleClose={() => { setIsModalOpen(false); }}
                expediente={selectedExpediente}
                handleSave={() => setIsModalOpen(false)}
                handleRefresh={handleRefresh}

            />

            {  /* MODAL DE RECEPCIÓN CUANDO ES INTERNO: */}
            <RecepcionModal
                open={isRecepcionModalOpen}
                onClose={() => { setIsRecepcionModalOpen(false); setQ(""); }}
                onSave={(data) => { recibirCorrespondenciaIndividualInterno(data); }}
                item={recepcionItem}
                handleRefresh={handleRefresh}
            />

            {  /* MODAL DE RECEPCIÓN CUANDO NO ES INTERNO */}
            <Recepcion
                item={recepcionItem}
                onOpen={modalAnotaciones}
                onClose={() => { setModalAnotaciones(false); setQ(""); }}
                onSave={(data) => { recibirCorrespondenciaIndividual(data) }}
                data={dataRecepcion}
                devolverCorrespondencia={() => {
                    setModalAnotaciones(false);
                    setSelectedExpediente({ expediente: dataRecepcion.expediente, documentoId: dataRecepcion.carpetaId, isInterno: dataRecepcion.isInterno }); { /*  corregir nombre de documentoID a carpetaId para tener semantica */ }
                    setIsModalOpen(true)
                }}
            />


        </>
    )
};

export default RecepcionList;
