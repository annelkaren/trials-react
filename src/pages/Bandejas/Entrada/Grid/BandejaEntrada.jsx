import { Stack, Tooltip, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SalidaIcon from "@mui/icons-material/Upload";
import PrintIcon from "@mui/icons-material/Print";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import FindInPageIcon from "@mui/icons-material/FindInPage";
import ApprovalIcon from "@mui/icons-material/Approval";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import keycloakConf from "../../../../api/keycloakConf";

//Modulos acciones rapidas
import Digitalizacion from "../AccionesRapidas/Digitalizacion/Digitalizacion";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchEntradasConFiltros, getDocumento } from "../BandejaService";
import { getCaratula, getSello, salidaDocumento } from "../../../Registro/Demanda/DemandaService";
import { downloadPdf, hasPermission, hasRole, WrappedCell } from "../../../../shared/Util";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import useDebounce from "../../../../hooks/useDebounce";
import TableMovimientos from "../../../../components/Table/TableMovimientos";

const BandejaEntrada = ({
    token,
    setIsDigitalizacion,
    loadBandejas
}) => {

    // Token (Keycloak)
    const { getToken } = useContext(keycloakConf);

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

    // filtros de barra (los que ya tienes)
    const [folio, setFolio] = useState('');
    const [materia, setMateria] = useState('');
    const [tipoEntrada, setTipoEntrada] = useState('');
    const [organoJurisdiccional, setOrganoJurisdiccional] = useState('');
    const [expediente, setExpediente] = useState('');
    const [fechaRegistro, setFechaRegistro] = useState('');
    const [q, setQ] = useState('');

    const debouncedQ = useDebounce(q, 500);
    const debouncedExpediente = useDebounce(expediente, 500);

    const columns = useMemo(
        () => [
            { field: "folio", headerName: "Folio", filterable: true, width: 100 },
            { field: "expediente", headerName: "Expediente", filterable: true, flex: 1 },
            { field: "materia", headerName: "Materia", filterable: true, flex: 1 },
            { field: "tipoEntrada", headerName: "Tipo de entrada", filterable: true },
            { field: "organoJurisdiccional", headerName: "Organo jurisdiccional", filterable: true, flex: 1,  renderCell: (params) => <WrappedCell value={params.value} /> },
            {
                field: "fechaRegistro",
                headerName: "Fecha y hora",
                filterable: true,
                flex: 1,
                renderCell: (params) => (<> {new Date(params.row.fechaRegistro).toLocaleString()}{" "} </>)
            },
            {
                field: "acciones",
                headerName: "Acciones",
                sortable: false,
                filterable: false,
                flex: 1,
                renderCell: (params) => (
                    <>
                        <Stack direction="row">
                            {hasRole("DIGITALIZADOR,OFICIAL_MAYOR_OFICIALIA") && (
                                <Tooltip title="Digitalización">
                                    {(!params.row.hasFile || params.row.estatus === "DEVUELTO_A_OFICIALIA") && (
                                        <PictureAsPdfIcon
                                            style={{ marginRight: '10px', cursor: 'pointer' }}
                                            className="icon-color"
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                handleDigitalizacion(params.row);
                                            }}
                                        />
                                    )}
                                </Tooltip>
                            )}

                            {params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                                <Tooltip title="Vista previa">
                                    <span>
                                        {params.row.hasFile && (
                                            <FindInPageIcon
                                                style={{ marginRight: '10px', cursor: 'pointer' }}
                                                className="icon-color"
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    handleDownloadDocumento(params.row);
                                                }}
                                            />
                                        )}
                                    </span>
                                </Tooltip>
                            )}


                            {params.row.estatus === "DEVUELTO_A_OFICIALIA" && (
                                <Tooltip title={
                                    <>
                                        <Typography color="inherit">{params.row.tipoEntrada + ' por coregir'}</Typography>

                                        {params.row.motivoDevolucion}
                                    </>
                                }>
                                    <PriorityHighIcon
                                        style={{ marginRight: '10px', cursor: 'pointer' }}
                                        className="icon-color"
                                        onClick={(event) => { event.stopPropagation(); }}
                                    />
                                </Tooltip>
                            )}


                            <Tooltip title="Impresión de sello">
                                <ApprovalIcon
                                    style={{ marginRight: '10px', cursor: 'pointer' }}
                                    className="icon-color"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        handleDownloadSello(params.row);
                                    }}
                                />
                                
                            </Tooltip>
                            <Tooltip title="Impresión de carátula">
                                <span>
                                    <PrintIcon
                                        style={{ marginRight: '10px', cursor: 'pointer' }}
                                        className="icon-color"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            handleDownloadCaratula(params.row);
                                        }}
                                    />
                                </span>
                            </Tooltip>

                            {params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                                <Tooltip title="Salida">
                                    <span>
                                        {params.row.selloEstatus === "VALIDO" && params.row.hasFile && (
                                            <SalidaIcon
                                                style={{ marginRight: '10px', cursor: 'pointer' }}
                                                className="icon-color"
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    handleSalida(params.row);
                                                }}
                                            />
                                        )}
                                    </span>
                                </Tooltip>
                            )}

                            {hasPermission("workflow-editar-demandas", "PATCH") && (
                                <Tooltip title="Corrección">
                                    <EditNoteIcon
                                        style={{ marginRight: '10px', cursor: 'pointer' }}
                                        className="icon-color"
                                        onClick={() => handleEditDemanda(params.row.id, params.row.tipoEntrada)}
                                    />
                                </Tooltip>
                            )}
                        </Stack>
                    </>
                )
            },
        ]
    )

    const { showSnackbar } = useSnackbar();
    //States para cambiar a acciones rapidas.
    const [selectedDigitalizacion, setSelectedDigitalizacion] = useState(null);

    const navigate = useNavigate();

    const buildServerFiltersFromGrid = (model) => {
        const parsed = {};
        (model?.items || []).forEach((it) => {
            const { columnField, operatorValue, value } = it || {};
            if (value == null || value === '') return;

            // mapea columna → parámetro del back
            switch (columnField) {
                case 'folio':
                    parsed.folio = value;
                    break;
                case 'expediente':
                    parsed.expediente = value;
                    break;
                case 'materia':
                    parsed.materia = value;
                    break;
                case 'tipoEntrada':
                    parsed.tipoEntrada = value;
                    break;
                case 'organoJurisdiccional':
                    parsed.organoJurisdiccional = value;
                    break;
                case 'fechaRegistro':
                    parsed.fechaRegistro = value;
                    break;

                default: parsed.q = value;
            }

        });
        return parsed;
    };

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = getToken();
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);

            const { rows: r, total } = await fetchEntradasConFiltros({
                token,
                page,
                pageSize,
                sortModel,
                filters: {
                    folio: folio || undefined,
                    expediente: debouncedExpediente || undefined,
                    materia: materia || undefined,
                    tipoEntrada: tipoEntrada || undefined,
                    organoJurisdiccional: organoJurisdiccional || undefined,
                    fechaRegistro: fechaRegistro || undefined,
                    key: debouncedQ || undefined,
                    ...serverFiltersFromGrid,
                },
            });

            setRows(r);
            setRowCount(total);
        } catch (e) {
            console.error(e);
            setError('No se pudo cargar la bandeja.');
        } finally {
            setLoading(false);
        }
    }, [getToken, page, pageSize, sortModel, filterModel, debouncedExpediente, debouncedQ]);

    useEffect(() => { loadData(); }, [loadData]);

    //Metodos para renderizar componentes de acciones rapidas:
    const handleDigitalizacion = (documento) => {

        setSelectedDigitalizacion(documento); // Al hacer clic, actualiza el registro seleccionado
        setIsDigitalizacion(true);
    };

    const handleEditDemanda = (documentoId, tipoEntrada) => {
        const editarDemandaDocumento = '/api/workflow/demanda/edit';
        const editarExhorto = '/api/workflow/exhorto/edit';
        const editarPromocion = '/api/bandeja/entrada/correccion/promocion';

        const editarRegistros = {
            Demanda: () => navigate(editarDemandaDocumento, { state: { documentoId } }),
            Exhorto: () => navigate(editarExhorto, { state: { documentoId } }),
            Promocion: () => navigate(editarPromocion, { state: { documentoId } }),
        };

        // Ejecuta la función correspondiente
        editarRegistros[tipoEntrada]();

    }

    //Metodo para descargar el documento
    const handleDownloadDocumento = async (item) => {
        try {
            const documento = await getDocumento(token, item.idDocumento);
            downloadPdf(documento, 'documento.pdf');
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    //Metodo para descargar sello
    const handleDownloadSello = async (item) => {
        try {
            const sello = await getSello(token, item.idDocumento);
            downloadPdf(sello, 'sello.pdf');
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    //Metodo para descargar caratula
    const handleDownloadCaratula = async (item) => {
        try {
            const caratula = await getCaratula(token, item.idDocumento);
            downloadPdf(caratula, "caratula.pdf");
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    const handleSalida = async (item) => {
        try {
            const response = await salidaDocumento(token, item.id, 1);
            showSnackbar(`Estatus del expediente "${item.expediente}" actualizado con éxito`, "success");
            loadBandejas();
        } catch (error) {
            console.error("Error al cambiar status:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    const onRefresh = () => {
        loadData();
    };

    return (<>
        {!selectedDigitalizacion ? (
            <TableMovimientos
                titleTable={"Bandeja de entrada"}
                onRefresh={onRefresh}
                q={q}
                setQ={setQ}
                rows={rows}
                columns={columns}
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
                errorFetch={error}
            />

        ) : (
            < Digitalizacion
                registro={selectedDigitalizacion}
                token={token}
                onClose={() => {
                    loadBandejas();
                    setSelectedDigitalizacion(null);
                    setIsDigitalizacion(false);
                }}
            />
        )}

    </>);
};

export default BandejaEntrada;
