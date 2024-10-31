import { useContext, useEffect, useRef, useState } from "react";
import Acciones from "../../components/Acciones/Acciones";
import { Autocomplete, Box, Button, Card, CardContent, Divider, FormControl, Grid, InputLabel, MenuItem, Select, styled, Tab, Tabs, TextField, Typography } from "@mui/material";
import keycloakConf from "../../api/keycloakConf";
import { fetchInstitucionesAutoComplete } from "../Instituciones/institucionService";
import ConfirmationModal from "../../components/Modal/ConfirmationModal";
import { useToastAlertUpdate } from "../../components/Alert/ToastAlertUpdate/ToastAlertUpdate";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

import { useToastAlert } from "../../components/Alert/ToastAlertSave/ToastAlertSave";
import ConfirmationDialog from "../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import FormInstitucion from "../Instituciones/Form/FormInstitucion";
import { onlyAlphaNumericSpace } from "../../components/Caracteres/caracteresEspeciales";
import { actualizarOficio, cancelarOficio, digitalizarAcuse, obtenerDatosOficio, obtenerOficioCargado, publicarOficio } from "./RegistroOficiosService";
import { useToastAlertValidation } from "../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import { Editor } from '@tinymce/tinymce-react';
import DigitalizarAcuseModal from "../../components/Modal/ModalDigitalizacionAcuse";
import { validateFields } from "../../components/Alert/ValidationRequired/validationRequired";

const DigitalizacionOficios = () => {

    const [modalOpen, setModalOpen] = useState(false);
    const [modalOpenUploadAcuse, setModalOpenUploadAcuse] = useState(false);
    const [instituciones, setInstituciones] = useState([]);
    const [tabvalue, setTabValue] = useState(0);
    const { getToken } = useContext(keycloakConf);
    const [errors, setErrors] = useState({});
    const { showSnackbar } = useToastAlert();
    const [modalOpenInstitucion, setModalOpenInstitucion] = useState(false);
    const [modalOpenPublicarOficio, setModalOpenPublicarOficio] = useState(false);
    const { showSnackbar: showUpdateSnackbar } = useToastAlertUpdate();
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();
    const fileInputRefAcuse = useRef(null);
    const references = useRef(); //refierencias hacia las importaciones
    const editorRef = useRef(null);
    const VisuallyHiddenInput = styled('input')({
        clip: 'rect(0 0 0 0)',
        clipPath: 'inset(50%)',
        height: 1,
        overflow: 'hidden',
        position: 'absolute',
        bottom: 0,
        left: 0,
        whiteSpace: 'nowrap',
        width: 1,
    });

    const formatos = {
        'general.asunto': onlyAlphaNumericSpace
    }

    const [formData, setFormData] = useState({
        general: {
            numeroOficio: "",
            expediente: "",
            fechaEmision: "",
            idOficio: "",
            dependencia: "",
            fechaEntrega: "",
            estatus: "",
            asunto: ""
        },
        oficio: {
            tamanioPapel: "",
            oficioPublicado: "",
            estatusAcuse: "",
            existeAcuse: "",
            fechaEntregaOficio: "",
            acuseFile: "",
            acuseComentario: "",
            textoEditor: "",
        }
    })

    useEffect(() => {
        loadInstituciones();
        loadOficio();
    }, []);

    const loadOficio = async () => {
        let documentoId = 51; //sustituir por el id que venga de la bandeja.
        try {
            const token = getToken();
            const oficio = await obtenerDatosOficio(token, documentoId);
            console.log(oficio);

            setFormData((prevState) => ({
                ...prevState,
                general: {
                    numeroOficio: oficio.numeroFolio || "",
                    expediente: oficio.expediente || "",
                    fechaEmision: oficio.fechaEmision || "",
                    idOficio: oficio.idOficio || "",
                    dependencia: oficio.dependencia || "",
                    fechaEntrega: oficio.fechaEntrega || "",
                    estatus: oficio.estatus || "",
                    asunto: oficio.asunto || ""
                },
                oficio: {
                    tamanioPapel: oficio.tamanioPapel === ' ' ? '' : oficio.tamanioPapel,
                    oficioPublicado: oficio.oficioPublicado,
                    estatusAcuse: oficio.estatusAcuse,
                    fechaEntregaOficio: oficio.fechaEntrega,
                    acuseFile: "",
                    acuseComentario: oficio.comentario,
                    textoEditor: oficio.textoEditor,
                    existeAcuse: oficio.estatusAcuse != "CREADO" ? true : false
                }
            }));

        } catch (error) {
            console.log("Error al obtener las instituciones");
        }

    };

    const loadInstituciones = async () => {
        try {
            const token = getToken();
            let instituciones = await fetchInstitucionesAutoComplete(token, 0, 20);
            setInstituciones(instituciones.content);

        } catch (error) {
            console.log("Error al obtener las instituciones");
        }

    };

    const actualizarInformacion = async () => {
        const data = {
            idOficio: 51, //actualizar con el id del documento
            dependencia: formData.general.dependencia,
            asunto: formData.general.asunto,
            tamanioPapel: formData.oficio.tamanioPapel === '' ? ' ' : formData.oficio.tamanioPapel,
            nombreAcuse: "",
            comentario: formData.oficio.comentario,
            textoEditor: formData.oficio.textoEditor
        }

        try {
            const token = getToken();
            let response = await actualizarOficio(token, data);
            showAlertValidate('Información actualizada exitosamente.', 'success', '¡Excelente!');
        } catch (error) {

        }
    }

    const handleTabChange = (event, tabnewValue) => {
        setTabValue(tabnewValue);
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name === "general.dependencia" && value === "otra") {
            setModalOpenInstitucion(true);
        }

        // Verificar si el campo es uno que necesita la función de limpieza
        const caracterValue = (formatos[name] || ((val) => val))(value);

        // Dividir el name para saber en qué parte del objeto anidado debe ir el valor
        const nameParts = name.split('.');  // Dividimos por el punto: ["general", "asunto"]

        setFormData((prevState) => {
            let newFormData = { ...prevState };  // Clonamos el estado actual

            // Navegamos hasta el nivel correcto del objeto anidado
            let currentLevel = newFormData;
            for (let i = 0; i < nameParts.length - 1; i++) {
                currentLevel = currentLevel[nameParts[i]];
            }

            // Actualizamos el campo correcto
            currentLevel[nameParts[nameParts.length - 1]] = caracterValue;

            return newFormData;
        });

    };


    const handleCancelOficio = async () => {
        try {
            const token = getToken();
            let documentoId = 51;  //actualizar con el id del documento
            let response = await cancelarOficio(token, documentoId);
            showAlertValidate('Oficio cancelado exitosamente.', 'success', '¡Excelente!');
            loadOficio();
        } catch (error) {

        }
    }

    const preLoadAcuse = (event) => {
        setModalOpenUploadAcuse(true);
        return

    }

    const handleRemoveFileAcuse = () => {
        //TODO Implementar logica para eliminar Acuse, modal ? solo con apretar boton.

        setFormData((prevState) => ({
            ...prevState,
            oficio: {
                ...prevState.oficio,
                acuseFile: "",
            },
        }));
        console.log(fileInputRefAcuse);

        if (fileInputRefAcuse.current) {
            fileInputRefAcuse.current.value = null;
        }
    }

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


    const handlePublicarOficio = async () => {
        let documentoId = 51; //sustituir por el id que venga de la bandeja.
        try {
            const token = getToken();
            const oficio = await publicarOficio(token, documentoId, "S");

            if (oficio === 1) {
                setFormData((prevState) => ({
                    ...prevState,
                    oficio: {
                        ...prevState.oficio,
                        oficioPublicado: "S",
                    },
                }));


                showAlertValidate('Oficio publicado exitosamente.', 'success', '¡Excelente!');
            } else {
                showSnackbar('Ha ocurrido un error', 'error');
            }


        } catch (error) {
            console.log("Error al actualizar el oficio");
        }
    }

    const handleSaveAcuseFile = async () => {
        const rules = {
            acuseFile: { required: true },
            estatusAcuse: { required: true },
            fechaEntregaOficio: { required: true },
            acuseComentario: { required: true }
        };
        const errors = validateFields(formData.oficio, rules, showAlertValidate);
        if (Object.keys(errors).length > 0) {
            setErrors(errors);
            return;
        }

        setErrors({});

        // hacemos la petición al end point:
        const data = {
            documentoId: 51,
            file: formData.oficio.acuseFile,
            estado: formData.oficio.estatusAcuse,
            fechaEntrega: formData.oficio.fechaEntregaOficio,
            comentario: formData.oficio.acuseComentario
        }

        const digitalizacion = await digitalizarAcuse(getToken(), data);




    };


    return <>
        <Acciones accion1={actualizarInformacion} accion2={() => setModalOpen(true)} />
        <Box sx={{ marginTop: 2 }}>
            <Divider />
        </Box>
        <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={8}>
                <Tabs
                    value={tabvalue}
                    onChange={handleTabChange}
                >
                    <Tab label="General" />
                    <Tab label="Oficio" />

                </Tabs>


            </Grid>
            <Grid item xs={4}></Grid>
        </Grid>

        {tabvalue == 0 && (
            <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={4}>
                    <TextField
                        label="Número de oficio: "
                        name="general.numeroOficio"
                        disabled={true}
                        fullWidth
                        value={formData.general.numeroOficio}
                        onChange={handleInputChange}
                    />

                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Expediente: "
                        name="general.expediente"
                        disabled={true}
                        fullWidth
                        value={formData.general.expediente}
                        onChange={handleInputChange}
                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Fecha de emisión: "
                        name="general.fechaEmision"
                        disabled={true}
                        fullWidth
                        type="date"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.general.fechaEmision}
                        onChange={handleInputChange}
                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="ID oficio: "
                        name="general.idOficio"
                        disabled={true}
                        fullWidth
                        value={formData.general.idOficio}


                    />
                </Grid>

                <Grid item xs={4}>
                    <Autocomplete
                        disabled={formData.general.estatus == "CANCELADO" || formData.general.estatus == "CONACUSE"}
                        options={
                            [...instituciones, { id: 'otra', nombre: 'Registrar nueva' }].filter(
                                (option, index, self) =>
                                    index === self.findIndex((o) => o.id === option.id) // Eliminar duplicados
                            )
                        }
                        getOptionLabel={(option) => option.nombre}
                        value={
                            instituciones.find((institucion) => institucion.id === formData.general.dependencia) || null
                        }
                        onChange={(event, newValue) => {
                            handleInputChange({
                                target: {
                                    name: 'general.dependencia',
                                    value: newValue ? newValue.id : ''
                                }
                            });
                        }}
                        filterOptions={(options, state) => {
                            const filtered = options.filter((option) =>
                                option.nombre.toLowerCase().includes(state.inputValue.toLowerCase())
                            );
                            // Asegurarse de que "Registrar nueva" siempre esté visible
                            if (!filtered.some((option) => option.id === 'otra')) {
                                filtered.unshift({ id: 'otra', nombre: 'Registrar nueva' });
                            }
                            return filtered;
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Seleccione una dependencia"
                                variant="outlined"
                                required
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Fecha de entrega: "
                        name="general.fechaEntrega"
                        disabled={true}
                        fullWidth
                        type="date"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.general.fechaEntrega}
                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Estatus: "
                        name="general.estatus"
                        disabled={true}
                        fullWidth
                        value={formData.general.estatus}
                    />
                </Grid>

                <Grid item xs={4}>
                    <TextField
                        label="Asunto"
                        name="general.asunto"
                        multiline
                        disabled={formData.general.estatus == "CANCELADO" || formData.general.estatus == "CONACUSE"}
                        variant="outlined"
                        value={formData.general.asunto}
                        onChange={handleInputChange}
                        fullWidth
                    />
                </Grid>

                <Grid item xs={4}>
                    <Button
                        disabled={formData.general.estatus == "CANCELADO"}
                        type="button"
                        variant="contained"
                        className="button-close"
                        onClick={() => setModalOpen(true)}
                    >
                        Cancelar oficio
                    </Button>
                </Grid>

            </Grid>
        )}

        {tabvalue === 1 && (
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
                    {formData.oficio.existeAcuse  && (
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
        )}


        { /*  SECCIÓN DE MODALES */}
        <ConfirmationModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            onConfirm={handleCancelOficio}
            title="¿Cancelar Oficio?"
            message={"Se cancelará el Oficio " + formData.general.numeroOficio + " de manera permanente."}
            confirmationButton="Sí, cancelar"
            closeButton="No, salir"
        />

        <ConfirmationModal
            open={modalOpenPublicarOficio}
            onClose={() => setModalOpenPublicarOficio(false)}
            onConfirm={handlePublicarOficio}
            title="¿Publicar Oficio?"
            message={"Se publicara el oficio."}
            confirmationButton="Sí, publicar"
            closeButton="No, salir"
        />

        <ConfirmationDialog
            open={modalOpenInstitucion}
            onClose={() => setModalOpenInstitucion(false)}

            onConfirm={() => { references.current?.guardar() }}
            title="Agregar institución"
            message={
                <FormInstitucion
                    token={getToken()}
                    onCancel={async () => {
                        await loadInstituciones();
                        setModalOpenInstitucion(false);

                    }
                    }
                    ref={(el) => { references.current = el; }}
                />
            }
            btnLeft="Cancelar"
            btnRight="Guardar"
            widthGeneric="90%"
            autoClose={false}
        ></ConfirmationDialog>

        <DigitalizarAcuseModal
            isOpen={modalOpenUploadAcuse}
            handleClose={() => {
                setModalOpenUploadAcuse(false);
                setFormData((prevState) => ({
                    ...prevState,
                    oficio: {
                        ...prevState.oficio,
                        estatusAcuse: "",
                        fechaEntregaOficio: "",
                        acuseFile: "",
                        acuseComentario: "",
                    },
                }));
            }}
            handleSaveAcuseFile={handleSaveAcuseFile}
            setFormData={setFormData}
            formData={formData}
            handleRemoveFileAcuse={handleRemoveFileAcuse}
            fileInputRefAcuse={fileInputRefAcuse}
            errors={errors}
        >

        </DigitalizarAcuseModal>
    </>
}

export default DigitalizacionOficios;