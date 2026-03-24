import {
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControl,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { onlyNumbers } from "../../../components/Caracteres/caracteresEspeciales";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { downloadPdf } from "shared/Util";
import {
  getCaratulaByDocumentoId,
  getDocumentosImpresion,
  getSelloByDocumentoId,
  printCaratulasMasivas,
  printSellosMasivos,
} from "shared/services/DocumentoService";

const ImpresionDocumentos = () => {
  const [form, setForm] = useState({ expediente: "", year: "" });
  const [loading, setLoading] = useState(false);
  const [documentos, setDocumentos] = useState([]);
  const [selected, setSelected] = useState([]);
  const [expedienteCompleto, setExpedienteCompleto] = useState("");
  const { showSnackbar } = useSnackbar();

  const canPrintSello = (doc) => doc.puedeImprimirSello && !doc.esPieza;
  const canPrintCaratula = (doc) => doc.puedeImprimirCaratula;

  const documentosImprimibles = useMemo(() => {
    return documentos.filter((doc) => canPrintSello(doc) || canPrintCaratula(doc));
  }, [documentos]);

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

  const handleImpresionIndividualSello = async (documentoId) => {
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
  };

  const handleImpresionIndividualCaratula = async (documentoId) => {
    try {
      const file = await getCaratulaByDocumentoId(documentoId);
      downloadPdf(file);
    } catch (error) {
      showSnackbar("No fue posible generar la carátula", "error");
    }
  };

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

  const isSelectable = (doc) => canPrintSello(doc) || canPrintCaratula(doc);

  const toggleOne = (documentoId) => {
    setSelected((prev) =>
      prev.includes(documentoId) ? prev.filter((id) => id !== documentoId) : [...prev, documentoId]
    );
  };

  const toggleAll = () => {
    const allIds = documentosImprimibles.map((doc) => doc.documentoId);
    if (allIds.length === selected.length) {
      setSelected([]);
      return;
    }
    setSelected(allIds);
  };

  return (
    <Grid container spacing={2} sx={{ mt: 1 }}>
      <Grid item xs={12}>
        <Typography variant="h6">Impresión de documentos</Typography>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item md={3} sm={6} xs={12}>
                <FormControl fullWidth>
                  <TextField
                    label="Expediente"
                    name="expediente"
                    value={form.expediente}
                    onChange={(e) => setForm((prev) => ({ ...prev, expediente: onlyNumbers(e.target.value) }))}
                    inputProps={{ maxLength: 6 }}
                  />
                </FormControl>
              </Grid>

              <Grid item md={3} sm={6} xs={12}>
                <FormControl fullWidth>
                  <TextField
                    label="Año"
                    name="year"
                    value={form.year}
                    onChange={(e) => setForm((prev) => ({ ...prev, year: onlyNumbers(e.target.value) }))}
                    inputProps={{ maxLength: 4 }}
                  />
                </FormControl>
              </Grid>

              <Grid item md={3} sm={6} xs={12}>
                <Button variant="contained" className="button-save" onClick={handleBuscar} disabled={loading}>
                  Buscar documentos
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {!!expedienteCompleto && (
        <Grid item xs={12}>
          <Typography variant="body2">Expediente: {expedienteCompleto}</Typography>
        </Grid>
      )}

      <Grid item xs={12}>
        <Card>
          <CardContent sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Button variant="contained" onClick={() => handleImpresionMasiva("SELLO")} disabled={!selected.length}>
              Imprimir sellos seleccionados
            </Button>
            <Button variant="contained" onClick={() => handleImpresionMasiva("CARATULA")} disabled={!selected.length}>
              Imprimir carátulas seleccionadas
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={documentosImprimibles.length > 0 && selected.length === documentosImprimibles.length}
                    indeterminate={selected.length > 0 && selected.length < documentosImprimibles.length}
                    onChange={toggleAll}
                  />
                </TableCell>
                <TableCell>ID Documento</TableCell>
                <TableCell>Expediente</TableCell>
                <TableCell>Folio</TableCell>
                <TableCell>Tipo entrada</TableCell>
                <TableCell>Tipo pieza</TableCell>
                <TableCell>Fecha registro</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {documentos.map((doc) => {
                const imprimible = isSelectable(doc);
                return (
                  <TableRow key={doc.documentoId}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        disabled={!imprimible}
                        checked={selected.includes(doc.documentoId)}
                        onChange={() => toggleOne(doc.documentoId)}
                      />
                    </TableCell>
                    <TableCell>{doc.documentoId}</TableCell>
                    <TableCell>{doc.expediente || "-"}</TableCell>
                    <TableCell>{doc.folio || "-"}</TableCell>
                    <TableCell>{doc.tipoEntrada || "-"}</TableCell>
                    <TableCell>{doc.esPieza ? doc.tipoPieza || "Pieza" : "-"}</TableCell>
                    <TableCell>
                      {doc.fechaRegistro ? new Date(doc.fechaRegistro).toLocaleString() : "-"}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        disabled={!canPrintSello(doc)}
                        onClick={() => handleImpresionIndividualSello(doc.documentoId)}
                        sx={{ mr: 1 }}
                      >
                        Imprimir sello
                      </Button>
                      <Button
                        size="small"
                        disabled={!canPrintCaratula(doc)}
                        onClick={() => handleImpresionIndividualCaratula(doc.documentoId)}
                      >
                        Imprimir carátula
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default ImpresionDocumentos;

