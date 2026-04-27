import { Box, Tooltip } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import { fetchAnexosDocumento, fetchListConFiltros, GRID_CONFIG, createMotivoDevolucion } from "@/shared/services/BandejaRecepcionService";
import IndicadoresComponent from "@/components/Indicadores/Indicadores";
import TableMovimientos from "@/components/Table/TableMovimientos";
import UndoIcon from '@mui/icons-material/Undo';
import AddTaskIcon from '@mui/icons-material/AddTask';
import ReturnTurnadoModal from "@/components/Modal/ReturnTurnadoModal";
import RecepcionModal from "@/components/ModalPersonalJuzgado/RecepcionModal";
import { movimientoPersonalJuzgado } from "@/shared/services/DocumentoService";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import Recepcion from "./Recepcion";
import { UpdateEstatusAnexos } from "@/shared/services/BandejaService";
import { DefaultWrappedCell } from "@/shared/Util";
import useServerDataGrid from "@/hooks/useServerDataGrid";

const expresionQR = /^[A-Z].\d+$/;

const RecepcionList = () => {
    const indicadoresRef = useRef();
    const { showSnackbar } = useSnackbar();
    const [selectedExpediente, setSelectedExpediente] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [recepcionItem, setRecepcionItem] = useState(null);
    const [isRecepcionModalOpen, setIsRecepcionModalOpen] = useState(false);
    const [dataRecepcion, setDataRecepcion] = useState();
    const [modalAnotaciones, setModalAnotaciones] = useState(false);

    const filterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

    const {
        rows, rowCount, loading, errorFetch,
        paginationModel, onPaginationModelChange,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        handleRefresh: gridHandleRefresh,
    } = useServerDataGrid(fetchListConFiltros, {
        filterMapping,
        initialSort: [{ field: 'fechaHoraEnvio', sort: 'desc' }],
    });

    // Comportamiento extra de refresh: recargar indicadores además de la tabla
    const handleRefresh = () => {
        gridHandleRefresh();
        indicadoresRef.current?.loadIndicadores();
    };

    // Auto-apertura de modal cuando el resultado es un único registro que coincide con patrón QR
    useEffect(() => {
        if (rows.length !== 1 || !expresionQR.test(q)) return;
        const item = rows[0];
        item.isInterno ? handleShowModalWithConcepto(item) : handleShowModalAnotaciones(item);
    }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleShowModalWithConcepto = (item) => {
        setRecepcionItem(item);
        setIsRecepcionModalOpen(true);
    };

    const getItemInLocalStorage = (item) => {
        const tempData = JSON.parse(localStorage.getItem('bandejaRecepcion')) || [];
        return tempData.find((i) => i.documentoId === item.documentoId);
    };

    const handleShowModalAnotaciones = async (item) => {
        try {
            let data = await fetchAnexosDocumento(item.movimientoId);
            const tempData = getItemInLocalStorage(item);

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
    };

    const handleDevolver = async ({ motivo, documentoId, isOficialMayor }) => {
        try {
            await createMotivoDevolucion(motivo, documentoId, isOficialMayor);
            showSnackbar(`Expediente devuelto correctamente`, 'success', '¡Excelente!');
            handleRefresh();
        } catch (err) {
            console.error('Error al crear el motivo de devolución:', err);
            showSnackbar('Hubo un error al guardar el motivo de devolución.', 'error');
        }
    };

    const recibirCorrespondenciaIndividualInterno = async (item) => {
        try {
            const formData = [{
                idDocumentoRecepcion: item.idDocumentoRecepcion,
                idConcepto: item.idConcepto,
                idCarpetaRecepcion: item.idCarpetaRecepcion,
                tipoEntrada: item.tipoEntrada,
            }];

            await movimientoPersonalJuzgado(formData);
            handleRefresh();
            showSnackbar('Recepción de correspondencia realizada con éxito', 'success');
        } catch (error) {
            showSnackbar("Ha ocurrido un error", "error");
        }
    };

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
            showSnackbar("Ha ocurrido error", "error");
        }
    };

    const columnsTable = [
        { field: 'folio', headerName: 'Folio', flex: 1, minWidth: 120 },
        { field: 'expediente', headerName: 'No. Expediente', flex: 1, minWidth: 180 },
        {
            field: 'tipoEntrada', headerName: 'Tipo de entrada', flex: 1, minWidth: 190,
            renderCell: (params) => (
                <>
                    {params.row.tipoEntrada === 'CORREO_ELECTRONICO' && (<>Promoción electronica</>)}
                    {params.row.tipoEntrada !== 'CORREO_ELECTRONICO' && (<>{params.row.tipoEntrada}</>)}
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
            field: "Acciones", headerName: "Acciones", flex: 1, minWidth: 170,
            renderCell: (params) => (
                <>
                    {params.row.tipoPromocion !== 'CORREO_ELECTRONICO' && (
                        <Tooltip title="Devolver">
                            <UndoIcon
                                style={{ marginRight: '10px', cursor: 'pointer' }}
                                className="icon-color"
                                onClick={() => {
                                    setSelectedExpediente({ expediente: params.row.expediente, documentoId: params.row.carpetaId, isInterno: params.row.isInterno });
                                    setIsModalOpen(true);
                                }}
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
                </>
            )
        }
    ];

    return (
        <>
            <Box mb={2}>
                <IndicadoresComponent ref={indicadoresRef} isRecepcion={true} />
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
                    paginationModel={paginationModel}
                    onPaginationModelChange={onPaginationModelChange}
                    sortModel={sortModel}
                    setSortModel={setSortModel}
                    filterModel={filterModel}
                    setFilterModel={setFilterModel}
                    errorFetch={errorFetch}
                    columns={columnsTable}
                />
            </Box>

            <ReturnTurnadoModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                expediente={selectedExpediente}
                onSave={handleDevolver}
            />

            <RecepcionModal
                open={isRecepcionModalOpen}
                onClose={() => { setIsRecepcionModalOpen(false); setQ(""); }}
                onSave={(data) => recibirCorrespondenciaIndividualInterno(data)}
                item={recepcionItem}
                handleRefresh={handleRefresh}
            />

            <Recepcion
                item={recepcionItem}
                onOpen={modalAnotaciones}
                onClose={() => { setModalAnotaciones(false); setQ(""); }}
                onSave={(data) => recibirCorrespondenciaIndividual(data)}
                data={dataRecepcion}
                devolverCorrespondencia={() => {
                    setModalAnotaciones(false);
                    setSelectedExpediente({ expediente: dataRecepcion.expediente, documentoId: dataRecepcion.carpetaId, isInterno: dataRecepcion.isInterno });
                    setIsModalOpen(true);
                }}
            />
        </>
    );
};

export default RecepcionList;
