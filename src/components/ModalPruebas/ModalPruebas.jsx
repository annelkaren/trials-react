import { useEffect, useState, useRef } from 'react';
import { Typography, TextField, MenuItem, Select, InputLabel, FormControl, Button, Box } from '@mui/material';
import { fetchTipoPruebas } from '@/shared/services/tipoPruebaService';
import { fetchMateriaPericial } from '@/shared/services/MateriaPericialService';
import ConfirmationModal from '../Modal/ConfirmationModal';
import { createAudienciaPrueba } from '@/shared/services/tipoPruebaService';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import FormModal from '../Modal/FormModal';

export const ModalRegistroPrueba = ({ open: modalOpen, handleClose, item }) => {
    const [tiposPrueba, setTiposPrueba] = useState([]);
    const [materiasPericiales, setMateriasPericiales] = useState([]);
    const fileInputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [openModal, setOpenModal] = useState(false);
    const [formData, setFormData] = useState([]);
    const { showSnackbar } = useSnackbar();

    useEffect(() => {
        if (modalOpen) {
            setFormData({ tipoPruebaId: '', nombreDeclarante: '', materiaPericialId: null, descripcionInstrumento: '', absolvente: '', objeto: '', descripcionDocumento: '', audienciaId: item.id });
        }
    }, [modalOpen]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) { setFile(null); return; }
        if (selectedFile.size > 50 * 1024 * 1024) { showSnackbar('El archivo debe ser menor a 50 MB', 'error'); return; }
        if (selectedFile.type !== "application/pdf") { showSnackbar('Solo se permiten archivos PDF.', 'error'); return; }
        setFile(selectedFile);
    };

    useEffect(() => {
        fetchTipoPruebas(item.carpetaId).then(setTiposPrueba).catch(console.error);
        fetchMateriaPericial().then(setMateriasPericiales).catch(console.error);
    }, []);

    const handleSave = () => {
        if (!formData.tipoPruebaId) { showSnackbar('Por favor elija un tipo de prueba', 'error'); return; }
        setOpenModal(true);
    };

    const handleConfirmSave = async () => {
        try {
            await createAudienciaPrueba(formData, file);
            showSnackbar('Prueba registrada correctamente', 'success');
            setOpenModal(false);
            handleClose();
        } catch (error) {
            console.error(error);
            showSnackbar('Error al registrar la prueba', 'error');
        }
    };

    const tipoNombre = tiposPrueba.find(t => t.id === formData.tipoPruebaId)?.nombre || '';

    return (
        <FormModal
            open={modalOpen}
            onClose={handleClose}
            title="Registrar prueba"
            maxWidth="620px"
            actions={
                <>
                    <Button className="button-close" onClick={handleClose}>Cancelar</Button>
                    <Button className="button-save" onClick={handleSave}>Guardar</Button>
                </>
            }
        >
            <FormControl fullWidth sx={{ mt: 1 }}>
                <InputLabel>Tipo</InputLabel>
                <Select name="tipoPruebaId" value={formData.tipoPruebaId} onChange={handleChange} label="Tipo">
                    {tiposPrueba.map(t => <MenuItem key={t.id} value={t.id}>{t.nombre}</MenuItem>)}
                </Select>
                {tiposPrueba.length === 0 && <Typography color="error" sx={{ mt: 1 }}>Este expediente no tiene ningún tipo de prueba asociado.</Typography>}
            </FormControl>

            {(tipoNombre === 'Confesional' || tipoNombre === 'Pericial') && (
                <TextField name="nombreDeclarante" label="Nombre del declarante" value={formData.nombreDeclarante} onChange={handleChange} fullWidth sx={{ mt: 2 }} />
            )}
            {tipoNombre === 'Pericial' && (
                <FormControl fullWidth sx={{ mt: 2 }}>
                    <InputLabel>Materia pericial</InputLabel>
                    <Select name="materiaPericialId" value={formData.materiaPericialId || ''} onChange={handleChange} label="Materia pericial">
                        {materiasPericiales.map(m => <MenuItem key={m.id} value={m.id}>{m.nombre}</MenuItem>)}
                    </Select>
                </FormControl>
            )}
            {tipoNombre === 'Instrumento Público' && <TextField name="descripcionInstrumento" label="Descripción del instrumento" value={formData.descripcionInstrumento} onChange={handleChange} fullWidth sx={{ mt: 2 }} />}
            {tipoNombre === 'Reconocimiento de contenido y firma' && <TextField name="absolvente" label="Absolvente" value={formData.absolvente} onChange={handleChange} fullWidth sx={{ mt: 2 }} />}
            {tipoNombre === 'Documento Privado' && <TextField name="descripcionDocumento" label="Descripción del documento" value={formData.descripcionDocumento} onChange={handleChange} fullWidth sx={{ mt: 2 }} />}
            {tipoNombre === 'Inspección judicial' && <TextField name="objeto" label="Objeto" value={formData.objeto} onChange={handleChange} fullWidth sx={{ mt: 2 }} />}

            <Box sx={{ display: "flex", alignItems: "center", mt: 2 }}>
                <Button className="button-save" component="label" sx={{ mr: 2 }}>
                    Cargar archivo
                    <input type="file" accept="application/pdf" hidden onChange={handleFileChange} ref={fileInputRef} />
                </Button>
                {file && (
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: 'background.default', p: 2, borderRadius: 1, boxShadow: 1, maxWidth: "300px", overflow: "hidden", flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "80%" }}>{file.name}</Typography>
                        <Button variant="text" color="error" onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = null; }} sx={{ minWidth: "auto", p: 0 }}>
                            <Typography sx={{ fontSize: "1.5rem", lineHeight: "1", color: 'error.main' }}>✖</Typography>
                        </Button>
                    </Box>
                )}
            </Box>

            <ConfirmationModal
                open={openModal}
                title="Confirmación"
                message="¿Está seguro de que desea guardar esta prueba?"
                onConfirm={handleConfirmSave}
                confirmationButton="Si, guardar"
                closeButton="No cancelar"
                onClose={() => setOpenModal(false)}
            />
        </FormModal>
    );
};
