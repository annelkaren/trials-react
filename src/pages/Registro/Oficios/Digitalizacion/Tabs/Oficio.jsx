import { Box, Button, Card, CardContent, Divider, FormControl, FormHelperText, Grid2, InputLabel, MenuItem, Paper, Select, TextField, Typography } from "@mui/material";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Editor } from '@tinymce/tinymce-react';
import { useRef } from "react";
import { obtenerOficioCargado, obtenerAcuseCargado } from "@/shared/services/RegistroOficiosService";

import { downloadPdf } from "@/shared/Util";

const Oficio = ({
    formData,
    setFormData,
    handleInputChange,
    setModalOpenUploadAcuse,
    setModalOpenUploadAnexosOficio,
    setModalOpenPublicarOficio,
    handleObtenerAnexoOficio,
    idDocumento,
    errors
}) => {
    const editorRef = useRef(null);
    const documentoId = idDocumento;
    const isReadOnly = formData.general.estatus === "CANCELADO" || formData.oficio.estatusAcuse !== "Creado";
    const isOficioPublicado = formData.oficio.oficioPublicado === "S";

    const handleObtenerOficioCargado = async () => {
        try {
            const documento = await obtenerOficioCargado(documentoId, formData.oficio.tamanioPapel);
            downloadPdf(documento);
        } catch (error) {
            console.log("Error al obtener el oficio");
        }
    }

    const handleObtenerAcuseCargado = async () => {
        try {
            const documento = await obtenerAcuseCargado(documentoId);
            downloadPdf(documento);
        } catch (error) {
            console.log("Error al obtener el oficio");
        }
    }

    const renderPdfCard = (label, onClick) => (
        <Card sx={{ width: "100%", maxWidth: 220, mx: "auto" }}>
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 80 }}>
                <PictureAsPdfIcon sx={{ fontSize: 65 }} />
            </Box>
            <CardContent sx={{ pt: 0, textAlign: "center" }}>
                <Typography
                    variant="body2"
                    sx={{
                        color: "primary.main",
                        textDecoration: "underline",
                        cursor: "pointer",
                        "&:hover": { textDecoration: "none" },
                        wordBreak: "break-word"
                    }}
                    onClick={onClick}
                >
                    {label}
                </Typography>
            </CardContent>
        </Card>
    );

    return (
        <Grid2 container spacing={2} sx={{ mt: 2 }}>
            <Grid2 size={{ xs: 12 }}>
                <Paper elevation={1} sx={{ p: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                        Configuracion del oficio
                    </Typography>

                    <Grid2 container spacing={2}>
                        <Grid2 size={{ xs: 12, md: 4 }}>
                            <FormControl fullWidth>
                                <InputLabel id="select-tamanio-papel-label">Tamano de papel</InputLabel>
                                <Select
                                    name="oficio.tamanioPapel"
                                    labelId="select-tamanio-papel-label"
                                    disabled={isReadOnly}
                                    value={formData.oficio.tamanioPapel || ""}
                                    onChange={handleInputChange}
                                    error={!!errors["oficio.tamanioPapel"]}
                                    label="Tamano de papel"
                                >
                                    <MenuItem value="c">Carta</MenuItem>
                                    <MenuItem value="o">Oficio</MenuItem>
                                </Select>
                            </FormControl>
                            <FormHelperText sx={{ color: 'error.main' }}>
                                {errors["oficio.tamanioPapel"] || ''}
                            </FormHelperText>
                        </Grid2>

                        <Grid2 size={{ xs: 12, md: 4 }}>
                            <TextField
                                label="Estado del oficio"
                                name="oficio.estatusAcuse"
                                disabled
                                fullWidth
                                value={formData.oficio.estatusAcuse.charAt(0).toUpperCase() + formData.oficio.estatusAcuse.slice(1).toLowerCase()}
                            />
                        </Grid2>

                        <Grid2 size={{ xs: 12, md: 4 }}>
                            <TextField
                                label="Comentario"
                                name="oficio.acuseComentario"
                                disabled
                                fullWidth
                                value={formData.oficio.acuseComentario || ""}
                            />
                        </Grid2>
                    </Grid2>
                </Paper>
            </Grid2>

            <Grid2 size={{ xs: 12 }}>
                <Paper elevation={1} sx={{ p: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                        Cuerpo del oficio
                    </Typography>

                    <Editor
                        apiKey='zb00d05qfmbbu6nyr7rvemq1siihfac4ehlonnhfjajbe589'
                        onInit={(_evt, editor) => editorRef.current = editor}
                        value={formData.oficio.textoEditor}
                        disabled={isReadOnly}
                        onEditorChange={(newValue) =>
                            setFormData((prevState) => ({
                                ...prevState,
                                oficio: {
                                    ...prevState.oficio,
                                    textoEditor: newValue
                                }
                            }))
                        }
                        init={{
                            height: 400,
                            menubar: 'edit insert view format table',
                            menu: {
                                edit: { title: 'Edit', items: 'cut copy paste pastetext | selectall | searchreplace' },
                                view: { title: 'View', items: 'visualaid visualchars visualblocks | spellchecker  | showcomments' },
                                insert: { title: 'Insert', items: 'image link  addcomment pageembed codesample inserttable | math | charmap emoticons hr' },
                                format: { title: 'Format', items: 'underline strikethrough superscript subscript codeformat | styles blocks fontsize align lineheight | forecolor backcolor | language | removeformat' },
                                tools: { title: 'Tools', items: 'spellchecker spellcheckerlanguage | a11ycheck code wordcount' },
                                table: { title: 'Table', items: 'inserttable | cell row column | advtablesort | tableprops deletetable' },
                            },
                            language: 'es',
                            branding: false,
                            plugins: [
                                'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                                'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                                'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount', 'table', 'anchor'
                            ],
                            toolbar: 'undo redo | blocks | ' +
                                'bold italic forecolor | alignleft aligncenter ' +
                                'alignright alignjustify | bullist numlist outdent indent | removeformat',
                            statusbar: false,
                            content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
                        }}
                    />
                    <FormHelperText sx={{ color: 'error.main' }}>
                        {errors["oficio.textoEditor"] || ''}
                    </FormHelperText>
                    <Button
                        disabled={isReadOnly}
                        type="submit"
                        variant="contained"
                        className="button-save"
                        onClick={() => setModalOpenPublicarOficio(true)}
                        sx={{ mt: 2 }}
                    >
                        <Typography variant="button">Publicar</Typography>
                    </Button>
                </Paper>
            </Grid2>

            <Grid2 size={{ xs: 12 }}>
                <Paper elevation={1} sx={{ p: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                        Archivos y acciones
                    </Typography>

                    <Grid2 container spacing={2}>
                        {isOficioPublicado && (
                            <Grid2 size={{ xs: 12, md: 4 }}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    disabled={!!formData.oficio.acuseComentario}
                                    onClick={() => setModalOpenUploadAcuse(true)}
                                    startIcon={<CloudUploadIcon />}
                                >
                                    Cargar acuse PDF
                                </Button>
                            </Grid2>
                        )}

                        {isOficioPublicado && (
                            <Grid2 size={{ xs: 12, md: 4 }}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    onClick={() => setModalOpenUploadAnexosOficio(true)}
                                    startIcon={<CloudUploadIcon />}
                                >
                                    Cargar anexos PDF
                                </Button>
                            </Grid2>
                        )}
                    </Grid2>

                    <Divider sx={{ my: 2 }} />

                    <Grid2 container spacing={2}>
                        {isOficioPublicado && (
                            <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
                                {renderPdfCard("oficio.pdf", handleObtenerOficioCargado)}
                            </Grid2>
                        )}

                        {formData.oficio.rutaAcuse !== "" && formData.oficio.rutaAcuse !== null && (
                            <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
                                {renderPdfCard("acuse.pdf", handleObtenerAcuseCargado)}
                            </Grid2>
                        )}

                        {formData.oficio.anexosOficio && formData.oficio.anexosOficio.map((anexo) => (
                            <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={anexo.id}>
                                {renderPdfCard(anexo.nombreArchivo, () => handleObtenerAnexoOficio(anexo.id))}
                            </Grid2>
                        ))}
                    </Grid2>
                </Paper>
            </Grid2>


        </Grid2>
    )
}

export default Oficio;
