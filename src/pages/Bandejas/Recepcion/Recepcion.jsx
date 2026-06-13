import { Box, Card, Checkbox, FormControlLabel, Grid, Typography, TextField, Button, Modal, IconButton, Divider } from "@mui/material";
import { useEffect, useState } from "react";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import { getDocumento, getDocumentoByMovimiento } from "@/shared/services/BandejaService";
import { Link } from "react-router-dom";
import CloseIcon from '@mui/icons-material/Close';
import { downloadPdf } from "@/shared/Util";

const Recepcion = ({ item, onOpen, onClose, data, devolverCorrespondencia, onSave }) => {
    const { showSnackbar } = useSnackbar();
    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: "80%",
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderRadius: '8px',
        boxShadow: 24,
        p: 4,
    };

    useEffect(() => {
        console.log(data);
        console.log("MATERIA:", data?.materia);
        console.log("TIPO:", data?.tipoEntrada);    
        setFormData({
            documentoId: data?.documentoId || "",
            folio: data?.folio || "",
            expediente: data?.expediente || "",
            tipoEntrada: data?.tipoEntrada || "",
            origen: data?.origen || "",
            digitalizacion: data?.digitalizacion || "",
            anexos: data?.anexos || [],
            observaciones: data?.observaciones || "",
            recomendaciones: data?.recomendaciones || "",
            movimientoId: data?.movimientoId || "",
            materia: data?.materia || ""
        })
    }, [data]);

    const [formData, setFormData] = useState({});


    const handleRecepcionIndividual = () => {

        const bodyData = {
            expediente: formData.expediente,
            origen: formData.origen,
            documentoId: formData.documentoId,
            anexos: formData.anexos,
            observaciones: formData.observaciones,
            recomendaciones: formData.recomendaciones,
            tipoEntrada: formData.tipoEntrada,
            movimientoId: formData.movimientoId
        };

        onSave(bodyData);
        onClose();
    }


    const setAnexoEstado = (e, anexoId) => {
        const estado = e.target.checked ? 1 : 0;

        setFormData((prevState) => ({
            ...prevState,
            anexos: prevState.anexos.map((anexo) =>
                anexo.id === anexoId ? { ...anexo, estado } : anexo
            ),
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevFormData) => ({
            ...prevFormData,
            [name]: value,
        }));
    };

    const handleDownloadDocumento = async () => {
        try {
            let documento;
            if (data.documentoId) {
                documento = await getDocumento(data.documentoId);
            } else if (data.movimientoId) {
                documento = await getDocumentoByMovimiento(data.movimientoId);
            } else {
                showSnackbar("No hay documento disponible para descargar", "warning");
                return;
            }
            downloadPdf(documento, 'documento.pdf');
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    return (
        <>
            {/* Modal que contiene el contenido principal */}
            <Modal open={onOpen} onClose={onClose} onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleRecepcionIndividual();
                }
            }}>
                <Box sx={style}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography id="modal-title" variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>
                            Anotaciones
                        </Typography>
                        <IconButton onClick={() => {
                            onClose();
                        }}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    <Box>
                        {/* Información del formulario */}
                        <Grid container spacing={2} sx={{ marginTop: 1 }}>
                            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                                <Typography variant="body1">{`Folio: ${formData.folio}`}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                                <Typography variant="body1">{`Expediente: ${formData.expediente}`}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                                <Typography variant="body1">
                                    {`Tipo: ${
                                    formData.tipoEntrada === "Promocion"
                                        ? "Promoción"
                                        : (
                                            ["PENAL", "JUSTICIA PARA ADOLESCENTES"].includes(
                                            formData.materia?.toUpperCase()
                                            ) &&
                                            formData.tipoEntrada === "Demanda"
                                        )
                                            ? "Carpeta"
                                            : formData.tipoEntrada
                                    }`}
                                </Typography>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                                <Typography variant="body1">{`Origen: ${formData.origen}`}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                                <Typography variant="body1" component="span">{`Digitalización: `}</Typography>
                                {item?.tipoEntrada !== "APELACION" && (
                                    <Link
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleDownloadDocumento();
                                        }}
                                        sx={{ textDecoration: "none", color: "primary.main", cursor: "pointer" }}
                                    >
                                        {formData.digitalizacion}
                                    </Link>
                                )}
                            </Grid>
                        </Grid>

                        <Divider sx={{ my: 1 }} />

                        <Grid container spacing={2} sx={{ marginTop: 4 }}>
                            <Grid size={{ sm: 6 }}>
                                {formData?.anexos?.length > 0 && (<>
                                    <Typography variant="body1">Recepción de anexos: Total {formData.anexos.length}</Typography>
                                    <Card variant="outlined" sx={{ height: "220px", overflow: "auto" }} >
                                        {formData.anexos.map((anexo) => (
                                            <Grid size={{ xs: 12 }} key={anexo.id} sx={{ margin: "10px" }}>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={anexo.estado === 1}
                                                            onChange={(e) => setAnexoEstado(e, anexo.id)}
                                                            color="primary"
                                                        />
                                                    }
                                                    label={anexo.nombre}
                                                />
                                            </Grid>
                                        ))}

                                    </Card>
                                </>)}

                                {formData?.anexos?.length === 0 && (
                                    <Typography sx={{ textAlign: 'center', my: 2 }} variant="body1">Sin anexos</Typography>
                                )}

                            </Grid>

                            <Grid size={{ sm: 6 }}>
                                <TextField
                                    label="Observaciones"
                                    name="observaciones"
                                    fullWidth
                                    variant="outlined"
                                    value={formData.observaciones}
                                    onChange={handleInputChange}
                                    helperText={`${formData?.observaciones?.length}/300 caracteres`}
                                    inputProps={{ maxLength: 300 }}
                                    multiline
                                    rows={3}
                                    maxRows={3}
                                    FormHelperTextProps={{
                                        style: { textAlign: "right" },
                                    }}
                                />
                                <TextField
                                    label="Recomendaciones"
                                    name="recomendaciones"
                                    fullWidth
                                    variant="outlined"
                                    value={formData.recomendaciones}
                                    onChange={handleInputChange}
                                    helperText={`${formData?.recomendaciones?.length}/60 caracteres`}
                                    inputProps={{ maxLength: 60 }}
                                    multiline
                                    rows={3}
                                    maxRows={3}
                                    FormHelperTextProps={{
                                        style: { textAlign: "right" },
                                    }}
                                />
                            </Grid>

                        </Grid>

                    </Box>


                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5 }}>
                        <Button variant="outlined" className="button-close" onClick={() => { onClose() }} >
                            Cancelar
                        </Button>

                        <Button variant="outlined" className="button-close" sx={{ ml: 2 }} onClick={() => devolverCorrespondencia()}
                        >
                            Devolver
                        </Button>

                        <Button variant="outlined" className="button-save" sx={{ ml: 2 }} onClick={() => handleRecepcionIndividual()} >
                            Recibir
                        </Button>

                    </Box>
                </Box>


            </Modal>
        </>
    );
};

export default Recepcion;
