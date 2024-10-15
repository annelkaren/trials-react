import { Box, Divider, FormControl, FormHelperText, FormLabel, Grid, InputLabel, MenuItem, Select, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import Acciones from "../../components/Acciones/Acciones";
import { useEffect, useState, useCallback } from "react";
import ConfirmationModal from "../../components/Modal/ConfirmationModal";
import { useToastAlert } from "../../components/Alert/ToastAlertSave/ToastAlertSave";
import { useToastAlertValidation } from "../../components/Alert/ToastAlertValidation/ToastAlertValidation";
import { validateFields } from "../../components/Alert/ValidationRequired/validationRequired";
import { onlyAlphaNumeric, onlyAlphaNumericSpace, onlyNumbers } from "../../components/Caracteres/caracteresEspeciales";

const RegistroOficios = () => {
    const [instituciones, setInstituciones] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [errors, setErrors] = useState({});
    const { showSnackbar, showConfirmDialog } = useToastAlert();
    const { showSnackbar: showAlertValidate } = useToastAlertValidation();
    const [formdata, setFormData] = useState({
        tipoOficio: "jurisdiccional",
        numeroExpediente: "",
        anioExpediente: "",
        institucionId: "",
        otraInstitucion: "",
        asunto: "",
        fechaEmision: ""
    });
    
    const formatos = {
        'numeroExpediente': onlyAlphaNumeric,
        'anioExpediente': onlyNumbers,
        'asunto': onlyAlphaNumericSpace
    }

    useEffect(() => {
        loadInstituciones();
    }, []);

    const loadInstituciones = async () => {
        let instituciones = [
            { id: 1, nombre: "Institución 1" },
            { id: 2, nombre: "Institución 2" }
        ];

        instituciones.push({ id: "otra", nombre: "Otra" })
        setInstituciones(instituciones);
    };

    const handleToggleChange = useCallback((event, newAlignment) => {
        setFormData({
            ...formdata,
            tipoOficio: newAlignment,
            numeroExpediente: "",
            anioExpediente: "",
        });
    }, [formdata]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;


        if (name == "institucionId" && value != "otra") {
            setFormData((prevState) => ({
                ...prevState,
                otraInstitucion: ""
            }));
        }


        // Verificar si el campo es uno que necesita la función de limpieza
        const caracterValue = (formatos[name] || ((val) => val))(value);

        setFormData((prevState) => ({
            ...prevState,
            [name]: caracterValue,
        }));


    };

    const handlerSave = () => {
        // Implementar la lógica para guardar
    };

    const handlerCancel = () => {
        // Implementar la lógica para cancelar
    };

    const validacionCampos = () => {
        let rules = {
            tipoOficio: { required: true },
            numeroExpediente: { required: formdata.tipoOficio === "jurisdiccional" },
            anioExpediente: { required: formdata.tipoOficio === "jurisdiccional" },
            institucionId: { required: true },
            otraInstitucion: { required: formdata.institucionId == "otra" },
            asunto: { required: true },
            fechaEmision: { required: true }
        }

        const validationErrors = validateFields(formdata, rules, showAlertValidate);
        console.log(validacionCampos);


        setErrors(validationErrors);
    }

    return (
        <>
            <Acciones accion1={validacionCampos} accion2={() => setModalOpen(true)} />
            <Box sx={{ marginTop: 2, marginBottom: 4 }}>
                <Divider />
            </Box>

            <ConfirmationModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onConfirm={handlerCancel}
                title="¿Salir sin generar Oficio?"
                message="Se perderán los datos del Oficio"
                confirmationButton="Si, salir"
                closeButton="No, cancelar"
            />

            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    <FormControl component="fieldset" fullWidth error={!!errors.tipoOficio}>
                        <FormLabel component="legend">¿Administrativo o Jurisdiccional?</FormLabel>
                        <ToggleButtonGroup
                            color="primary"
                            value={formdata.tipoOficio}
                            exclusive
                            onChange={handleToggleChange}
                            aria-label="¿Administrativo o Jurisdiccional?"
                        >
                            <ToggleButton value="jurisdiccional">Jurisdiccional</ToggleButton>
                            <ToggleButton value="administrativo">Administrativo</ToggleButton>
                        </ToggleButtonGroup>
                        {errors.tipoOficio && <FormHelperText>{errors.tipoOficio}</FormHelperText>}
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={4}>
                    <TextField
                        label="Número de expediente"
                        variant="outlined"
                        name="numeroExpediente"
                        value={formdata.numeroExpediente}
                        onChange={handleInputChange}
                        disabled={formdata.tipoOficio === "administrativo"}
                        fullWidth
                        error={!!errors.numeroExpediente}
                        helperText={errors.numeroExpediente}
                    />
                </Grid>

                <Grid item xs={12} sm={4}>
                    <TextField
                        label="Año de expediente"
                        variant="outlined"
                        name="anioExpediente"
                        value={formdata.anioExpediente}
                        onChange={handleInputChange}
                        disabled={formdata.tipoOficio === "administrativo"}
                        fullWidth
                        error={!!errors.anioExpediente}
                        helperText={errors.anioExpediente}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth variant="outlined" error={!!errors.institucionId}>
                        <InputLabel id="select-institucion-label">Seleccione una dependencia</InputLabel>
                        <Select
                            labelId="select-institucion-label"
                            name="institucionId"
                            value={formdata.institucionId}
                            onChange={handleInputChange}
                            label="Seleccione una dependencia"
                            required
                        >
                            {instituciones.map((institucion) => (
                                <MenuItem key={institucion.id} value={institucion.id}>
                                    {institucion.nombre}
                                </MenuItem>
                            ))}
                        </Select>
                        {errors.institucionId && <FormHelperText>{errors.institucionId}</FormHelperText>}
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                    {formdata.institucionId == "otra" && (
                        <TextField
                            label="Otra"
                            variant="outlined"
                            name="otraInstitucion"
                            value={formdata.otraInstitucion}
                            onChange={handleInputChange}
                            error={!!errors.otraInstitucion}
                            helperText={errors.otraInstitucion}
                            fullWidth
                        />
                    )}

                </Grid>


                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Asunto"
                        name="asunto"
                        multiline
                        rows={4}
                        variant="outlined"
                        value={formdata.asunto}
                        onChange={handleInputChange}
                        fullWidth
                        error={!!errors.asunto}
                        helperText={errors.asunto}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        label="Fecha de emisión"
                        type="date"
                        name="fechaEmision"
                        value={formdata.fechaEmision}
                        onChange={handleInputChange}
                        InputLabelProps={{
                            shrink: true,
                        }}
                        error={!!errors.fechaEmision}
                        helperText={errors.fechaEmision}
                        fullWidth
                    />
                </Grid>
            </Grid>
        </>
    );
};

export default RegistroOficios;
