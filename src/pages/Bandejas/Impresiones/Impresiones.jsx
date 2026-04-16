import { Alert, Card, CardContent, FormControl, Grid2, InputLabel, MenuItem, Select } from "@mui/material";
import { useState } from "react";
import Breadcrumbs from "@/components/Breadcrumb/breadcrumbs";
import CanvasGeneradorEtiquetas from "./CanvasGeneradorEtiquetas";
import FormGeneradorEtiquetas from "./FormGeneradorEtiquetas";
import ImpresionDocumentos from "./ImpresionDocumentos";

const MODULOS_IMPRESION = {
  ETIQUETAS: "ETIQUETAS",
  DOCUMENTOS: "DOCUMENTOS",
};

const Impresiones = () => {
  const [moduloImpresion, setModuloImpresion] = useState(MODULOS_IMPRESION.ETIQUETAS);
  const [tipoGeneracionEtiquetas, setTipoGeneracionEtiquetas] = useState(1);

  const esEtiquetas = moduloImpresion === MODULOS_IMPRESION.ETIQUETAS;

  return (
    <>
      <Grid2 container spacing={2} sx={{ mt: 2 }}>
        <Breadcrumbs mode="title" className="title" />

        <Grid2 size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Grid2 container spacing={2}>
                <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
                  <FormControl fullWidth variant="outlined">
                    <InputLabel id="select-print-module-label">Tipo de impresión:</InputLabel>
                    <Select
                      labelId="select-print-module-label"
                      label="Tipo de impresión"
                      name="moduloImpresion"
                      value={moduloImpresion}
                      onChange={(e) => setModuloImpresion(e.target.value)}
                    >
                      <MenuItem value={MODULOS_IMPRESION.ETIQUETAS}>Etiquetas</MenuItem>
                      <MenuItem value={MODULOS_IMPRESION.DOCUMENTOS}>Documentos (sello y carátula)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid2>
              </Grid2>
            </CardContent>
          </Card>
        </Grid2>

        {esEtiquetas && (
          <>
            <Grid2 size={{ sm: 12 }}>
              <Card>
                <CardContent>
                  <Alert severity="warning">
                    SI REQUIERE ETIQUETAS AUTOADHERIBLES FAVOR DE SOLICITAR EN EL ALMACEN PARA IMPRESORA LASER MODELO DE HOJAS J-5260
                  </Alert>
                </CardContent>
              </Card>
            </Grid2>

            <Grid2 size={{ xs: 12 }}>
              <Card>
                <CardContent>
                  <Grid2 container spacing={2}>
                    <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
                      <FormControl fullWidth variant="outlined">
                        <InputLabel id="select-type-label">Tipo de generación:</InputLabel>
                        <Select
                          labelId="select-type-label"
                          label="Tipo de generación"
                          name="tipoGeneracionName"
                          value={tipoGeneracionEtiquetas}
                          onChange={(e) => setTipoGeneracionEtiquetas(e.target.value)}
                        >
                          <MenuItem key={1} value={1}>
                            Generación etiquetas números continuos (Ejemplo 000001 - 000030)
                          </MenuItem>
                          <MenuItem key={2} value={2}>Generar etiquetas individuales</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid2>
                  </Grid2>
                </CardContent>
              </Card>
            </Grid2>
          </>
        )}
      </Grid2>

      {moduloImpresion === MODULOS_IMPRESION.ETIQUETAS &&
        (tipoGeneracionEtiquetas === 1 ? <FormGeneradorEtiquetas /> : <CanvasGeneradorEtiquetas />)}

      {moduloImpresion === MODULOS_IMPRESION.DOCUMENTOS && <ImpresionDocumentos />}
    </>
  );
};

export default Impresiones;

