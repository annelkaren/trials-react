import { Box, Button, Card, CardContent, FormControl, Grid, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Editor } from '@tinymce/tinymce-react';
import { useContext, useRef } from "react";
import {  obtenerOficioCargado, publicarOficio } from "../../RegistroOficiosService";
import keycloakConf from "../../../../api/keycloakConf";
import { useToastAlertValidation } from "../../../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import { useToastAlert } from "../../../../components/Alert/ToastAlertSave/ToastAlertSave";
const Oficio = ({ formData, setFormData, handleInputChange, setModalOpenUploadAcuse, handleRemoveFileAcuse, setModalOpenPublicarOficio  }) => {
    const editorRef = useRef(null);
    const { getToken } = useContext(keycloakConf);
    const { showSnackbar } = useToastAlert();
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();

    const handleRemoveFileOficio = async () => {
        let documentoId = 51; //sustituir por el id que venga de la bandeja.

        try {
            const token = getToken();
            const oficio = await publicarOficio(token, documentoId, "N");

            if (oficio === 1) {
                setFormData((prevState) => ({
                    ...prevState,
                    oficio: {
                        ...prevState.oficio,
                        oficioPublicado: "N",
                    },
                }));


                showAlertValidate('Oficio eliminado exitosamente.', 'success', '¡Excelente!');
            } else {
                showSnackbar('Ha ocurrido un error', 'error');
            }


        } catch (error) {
            console.log("Error al actualizar el oficio");
        }
    }

    const handleObtenerOficioCargado = async () => {
        let documentoId = 51; //sustituir por el id que venga de la bandeja.
        try {
            const token = getToken();
            let documento = await obtenerOficioCargado(token, documentoId, formData.oficio.tamanioPapel);

            let blob = new Blob([documento], { type: 'application/pdf' });
            let link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob)
            link.target = "oficio.pdf"
            link.click()

        } catch (error) {
            console.log("Error al obtener el oficio");
        }
    }

    const preLoadAcuse = (event) => {
        setModalOpenUploadAcuse(true);
        return

    }


    return <>
        <Grid container spacing={2} sx={{ mt: 2 }}>

            <Grid item xs={3}>
                <FormControl fullWidth>
                    <InputLabel id="select-tamanio-papel-label">Tamaño de papel</InputLabel>
                    <Select
                        name="oficio.tamanioPapel"
                        labelId="select-tamanio-papel-label"
                        value={formData.oficio.tamanioPapel || ""}
                        onChange={handleInputChange}
                        label="Tamaño de papel"
                    >
                        <MenuItem value="c">Carta</MenuItem>
                        <MenuItem value="o">Oficio</MenuItem>
                    </Select>
                </FormControl>
            </Grid>


            <Grid item xs={3}>
                <InputLabel id="select-oficio-label">Oficio</InputLabel>


            </Grid>

            <Grid item xs={3}>
                <InputLabel id="select-oficio-label">Acuse</InputLabel>

                <Button
                    component="label"
                    disabled={formData.general.estatus == "CANCELADO"}
                    role={undefined}
                    variant="contained"
                    onClick={preLoadAcuse}
                    tabIndex={-1}
                    startIcon={<CloudUploadIcon />}
                >
                    Cargar acuse pdf

                </Button>
            </Grid>

            <Grid item xs={3}>
                <TextField
                    label="Estado del oficio"
                    name="oficio.estatusAcuse"
                    disabled
                    fullWidth
                    value={formData.oficio.estatusAcuse}
                />
            </Grid>


            <Grid item xs={3}></Grid>

            { /*  CONTAINER OFICIO */}
            <Grid item xs={3}>
                {formData.oficio.oficioPublicado === "S" && (
                    <Card sx={{ maxWidth: 130, margin: "0 auto", position: "relative" }}>
                        <Typography
                            variant="body4"
                            sx={{
                                position: "absolute",
                                top: 10,
                                right: 10,
                                cursor: "pointer",
                                fontWeight: "bold",
                                color: "red",
                                zIndex: 1,
                            }}
                            onClick={handleRemoveFileOficio}
                        >
                            X
                        </Typography>

                        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 80 }}>
                            <PictureAsPdfIcon sx={{ fontSize: 75, color: "black" }} />
                        </Box>

                        <CardContent>
                            <a href="#" onClick={handleObtenerOficioCargado}>oficio.pdf</a>
                        </CardContent>
                    </Card>
                )}
            </Grid>

            { /*  CONTAINER ACUSE */}
            <Grid item xs={3}>
                {formData.oficio.existeAcuse && (
                    <Card sx={{ maxWidth: 130, margin: "0 auto", position: "relative" }}>
                        <Typography
                            variant="body4"
                            sx={{
                                position: "absolute",
                                top: 10,
                                right: 10,
                                cursor: "pointer",
                                fontWeight: "bold",
                                color: "red",
                                zIndex: 1,
                            }}
                            onClick={handleRemoveFileAcuse}
                        >
                            X
                        </Typography>

                        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 80 }}>
                            <PictureAsPdfIcon sx={{ fontSize: 75, color: "black" }} />
                        </Box>

                        <CardContent>
                            <Typography variant="body1">Acuse.pdf</Typography>
                        </CardContent>
                    </Card>
                )}
            </Grid>
            <Grid item xs={3}>
                <TextField
                    label="Comentario "
                    name="oficio.acuseComentario"
                    disabled
                    fullWidth
                    value={formData.oficio.acuseComentario}
                />
            </Grid>


            <Grid item xs={12}>
                <Editor
                    apiKey='yyx29rtycwcn6ah3hylli7g8kdg3fxwov5qmain2f9mn8rtz'
                    onInit={(_evt, editor) => editorRef.current = editor}
                    value={formData.oficio.textoEditor}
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
                            format: { title: 'Format', items: 'underline strikethrough superscript subscript codeformat | styles blocks fontfamily fontsize align lineheight | forecolor backcolor | language | removeformat' },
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
                <Button type="submit" variant="contained" className="button-save" onClick={() => setModalOpenPublicarOficio(true)} sx={{ mt: 2 }}>
                    <Typography variant="button">Publicar</Typography>
                </Button>
            </Grid>
        </Grid>
    </>;
}


export default Oficio;