import {
  Button,
  Card,
  CardContent,
  FormControl,
  Grid2,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useCallback, useMemo, useState } from "react";
import { onlyNumbers } from "@/components/Caracteres/caracteresEspeciales";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "@/shared/Util";
import {
  getCaratulaByDocumentoId,
  getDocumentosImpresion,
  getSelloByDocumentoId,
  printCaratulasMasivas,
  printSellosMasivos,
} from "@/shared/services/DocumentoService";
import TableMovimientos from "@/components/Table/TableMovimientos";
import ApprovalIcon from "@mui/icons-material/Approval";
import PrintIcon from "@mui/icons-material/Print";
import { useColorMode } from "@/shared/ThemeContext";


const ImpresionDocumentos = () => {
  const [form, setForm] = useState({ expediente: "", year: "" });
  const [loading, setLoading] = useState(false);
  const [documentos, setDocumentos] = useState([]);
  const [selected, setSelected] = useState([]);
  const [expedienteCompleto, setExpedienteCompleto] = useState("");
  const { showSnackbar } = useSnackbar();
  const { mode, toggleColorMode } = useColorMode();

  const canPrintSello = useCallback((doc) => doc.puedeImprimirSello && !doc.esPieza, []);
  const canPrintCaratula = useCallback((doc) => doc.puedeImprimirCaratula, []);
  const isSelectable = useCallback((doc) => canPrintSello(doc) || canPrintCaratula(doc), [canPrintSello, canPrintCaratula]);

  const handleBuscar = async () => {
    if (!form.expediente || !form.year) {
      showSnackbar("Debe capturar expediente y año", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await getDocumentosImpresion(form.expediente, form.year);
      setDocumentos(response.documentos || []);
      setSelected([]);
      setExpedienteCompleto(response.expediente || `${form.expediente}/${form.year}`);
      if (!response.documentos?.length) {
        showSnackbar("No se encontraron documentos para esta carpeta", "warning");
      }
    } catch (error) {
      showSnackbar("No fue posible obtener los documentos de la carpeta", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleImpresionIndividualSello = useCallback(async (documentoId) => {
    const documento = documentos.find((doc) => doc.documentoId === documentoId);
    if (!documento || !canPrintSello(documento)) {
      showSnackbar("No es posible imprimir sello para piezas", "warning");
      return;
    }

    try {
      const file = await getSelloByDocumentoId(documentoId);
      downloadPdf(file);
    } catch (error) {
      showSnackbar("No fue posible generar la impresión del sello", "error");
    }
  }, [documentos, canPrintSello, showSnackbar]);

  const handleImpresionIndividualCaratula = useCallback(async (documentoId) => {
    try {
      const file = await getCaratulaByDocumentoId(documentoId);
      downloadPdf(file);
    } catch (error) {
      showSnackbar("No fue posible generar la carátula", "error");
    }
  }, [showSnackbar]);

  const handleImpresionMasiva = async (tipo) => {
    if (!selected.length) {
      showSnackbar("Seleccione al menos un documento para impresión masiva", "warning");
      return;
    }

    const ids = selected.filter((id) => {
      const doc = documentos.find((it) => it.documentoId === id);
      if (!doc) return false;
      return tipo === "SELLO" ? canPrintSello(doc) : canPrintCaratula(doc);
    });

    if (!ids.length) {
      showSnackbar(
        tipo === "SELLO"
          ? "Ningún documento seleccionado permite imprimir sello"
          : "Ningún documento seleccionado permite imprimir carátula",
        "info"
      );
      return;
    }

    try {
      const file = tipo === "SELLO" ? await printSellosMasivos(ids) : await printCaratulasMasivas(ids);
      downloadPdf(file);
      showSnackbar(tipo === "SELLO" ? "Se generó el PDF masivo de sellos" : "Se generó el PDF masivo de carátulas", "success");
    } catch (error) {
      showSnackbar(
        tipo === "SELLO"
          ? "No fue posible generar la impresión masiva de sellos"
          : "No fue posible generar la impresión masiva de carátulas",
        "error"
      );
    }
  };

  const columns = useMemo(() => [
    { field: "documentoId", headerName: "ID Documento", flex: 1 },
    { field: "expediente", headerName: "Expediente", flex: 1, valueGetter: (value, row) => row.expediente || "-" },
    { field: "folio", headerName: "Folio", flex: 1, valueGetter: (value, row) => row.folio || "-" },
    { field: "tipoEntrada", headerName: "Tipo entrada", flex: 1, valueGetter: (value, row) => row.tipoEntrada || "-" },
    { field: "tipoPieza", headerName: "Tipo pieza", flex: 1, valueGetter: (value, row) => row.esPieza ? row.tipoPieza || "Pieza" : "-" },
    {
      field: "fechaRegistro",
      headerName: "Fecha registro",
      flex: 1,
      valueGetter: (value, row) => row.fechaRegistro ? new Date(row.fechaRegistro).toLocaleString() : "-",
    },
    {
      field: "acciones",
      headerName: "Acciones",
      flex: 2,
      sortable: false,
      filterable: false,
      renderCell: (p) => (
        <>

          <Tooltip title="Impresión de sello">
            <ApprovalIcon style={{ marginRight: "10px", cursor: "pointer" }} className="icon-color" onClick={() => handleImpresionIndividualSello(p.row.documentoId)} />
          </Tooltip>
          <Tooltip title="Impresión de carátula">
            <PrintIcon style={{ cursor: "pointer" }} className="icon-color" onClick={() => handleImpresionIndividualCaratula(p.row.documentoId)} />
          </Tooltip>


        </>
      ),
    },
  ], [canPrintSello, canPrintCaratula, handleImpresionIndividualSello, handleImpresionIndividualCaratula]);

  return (
    <Grid2 container spacing={2} sx={{ mt: 1 }}>
      <Grid2 size={{ xs: 12 }}>
        <Typography variant="h6">Impresión de documentos</Typography>
      </Grid2>

      <Grid2 size={{ xs: 12 }}>
        <Card>
          <CardContent>
            <Grid2 container spacing={2}>
              <Grid2 size={{ md: 3, sm: 6, xs: 12 }}>
                <FormControl fullWidth>
                  <TextField
                    label="Expediente"
                    name="expediente"
                    value={form.expediente}
                    onChange={(e) => setForm((prev) => ({ ...prev, expediente: onlyNumbers(e.target.value) }))}
                    inputProps={{ maxLength: 6 }}
                  />
                </FormControl>
              </Grid2>

              <Grid2 size={{ md: 3, sm: 6, xs: 12 }}>
                <FormControl fullWidth>
                  <TextField
                    label="Año"
                    name="year"
                    value={form.year}
                    onChange={(e) => setForm((prev) => ({ ...prev, year: onlyNumbers(e.target.value) }))}
                    inputProps={{ maxLength: 4 }}
                  />
                </FormControl>
              </Grid2>

              <Grid2 size={{ md: 3, sm: 6, xs: 12 }}>
                <Button variant="contained" className="button-save" onClick={handleBuscar} disabled={loading}>
                  Buscar documentos
                </Button>
              </Grid2>
            </Grid2>
          </CardContent>
        </Card>
      </Grid2>


      <Grid2 size={{ xs: 12 }}>
        <Card>
          <CardContent sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Button className={mode === 'light' ? 'button-close' : 'button-save'} onClick={() => handleImpresionMasiva("SELLO")} disabled={!selected.length}>
              Imprimir sellos seleccionados
            </Button>
            <Button className={mode === 'light' ? 'button-close' : 'button-save'} onClick={() => handleImpresionMasiva("CARATULA")} disabled={!selected.length}>
              Imprimir carátulas seleccionadas
            </Button>
          </CardContent>
        </Card>
      </Grid2>

      <Grid2 size={{ xs: 12 }}>
        <TableMovimientos
          titleTable="Documentos"
          rows={documentos}
          columns={columns}
          getRowId={(row) => row.documentoId}
          clientSide
          loading={loading}
          enableRowSelection
          rowSelectionModel={selected}
          onRowSelectionModelChange={setSelected}
          isRowSelectable={(params) => isSelectable(params.row)}
          actionsTopBar={[]}
        />
      </Grid2>
    </Grid2>
  );
};

export default ImpresionDocumentos;
