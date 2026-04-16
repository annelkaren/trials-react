import { useState, useEffect, useRef } from "react";
import {
    Button, TextField, Select, MenuItem, InputLabel,
    FormControl, FormHelperText, Typography, Box
} from "@mui/material";
import fetchListTipoPartes from "@/pages/Catalogos/TipoPartes/TipoPartesService";
import fetchIdentificaciones from "@/shared/services/IdentificacionService";
import { registrarAsistencia } from "@/shared/services/AsistenciaAudienciaService";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import FormModal from "./FormModal";

const ModalRegistrarAsistencia = ({ open, onClose, participante, item, refreshParticipantes }) => {
    const [tipos, setTipos] = useState([]);
    const [selectedTipo, setSelectedTipo] = useState("");
    const [documento, setDocumento] = useState([]);
    const [selectedDocumento, setSelectedDocumento] = useState("");
    const [errors, setErrors] = useState({ tipo: false, documento: false });
    const [file, setFile] = useState(null);
    const fileInputRef = useRef(null);
    const { showSnackbar } = useSnackbar();

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;
        if (selectedFile.size > 50 * 1024 * 1024) { showSnackbar('El archivo debe ser menor a 50 MB', 'error'); return; }
        if (selectedFile.type !== "application/pdf") { showSnackbar('Solo se permiten archivos PDF.', 'error'); return; }
        setFile(selectedFile);
    };

    useEffect(() => {
        const load = async () => {
            try { setTipos(await fetchListTipoPartes(item.idCarpeta)); } catch (e) { console.error(e); }
            try { setDocumento(await fetchIdentificaciones()); } catch (e) { console.error(e); }
        };
        load();
    }, []);

    useEffect(() => {
        if (open) {
            setSelectedTipo(participante?.tipoParte ? tipos.find(t => t.nombre === participante.tipoParte)?.id || "" : "");
            setSelectedDocumento("");
            setErrors({ tipo: false, documento: false });
            setFile(null);
        }
    }, [open, participante, tipos]);

    const validate = () => {
        const newErrors = { tipo: !selectedTipo, documento: !selectedDocumento };
        setErrors(newErrors);
        return !newErrors.tipo && !newErrors.documento;
    };

    const handleGuardar = async () => {
        if (!validate()) return;
        if (!file) { showSnackbar('Por favor, carga un archivo PDF para registrar la asistencia.', 'error'); return; }
        try {
            await registrarAsistencia({ idPersonaDocumento: participante?.id, idAudiencia: item?.id, idDocumentoIdentificacion: selectedDocumento }, file);
            await refreshParticipantes();
            showSnackbar(`Asistencia de ${participante.nombre} ${participante.apellidoPaterno} ${participante.apellidoMaterno} registrada con éxito`, 'success');
            onClose();
        } catch (error) {
            console.error(error);
            showSnackbar(`Hubo un error al registrar la asistencia`, 'error');
        }
    };

    return (
        <FormModal
            open={open}
            onClose={onClose}
            title="Registro de asistencia"
            maxWidth="520px"
            actions={
                <>
                    <Button className="button-close" onClick={onClose}>Cancelar</Button>
                    <Button className="button-save" onClick={handleGuardar}>Aceptar</Button>
                </>
            }
        >
            {participante ? (
                <>
                    <TextField label="Nombre" value={`${participante.nombre} ${participante.apellidoPaterno} ${participante.apellidoMaterno}`} fullWidth margin="normal" size="small" InputProps={{ readOnly: true }} sx={{ mb: 2 }} />

                    <FormControl fullWidth margin="normal" size="small" sx={{ mb: 2 }} error={errors.tipo}>
                        <InputLabel>Tipo</InputLabel>
                        <Select value={selectedTipo} onChange={(e) => { setSelectedTipo(e.target.value); setErrors(prev => ({ ...prev, tipo: !e.target.value })); }} label="Tipo" disabled={!!participante?.tipoParte}>
                            {tipos.map(t => <MenuItem key={t.id} value={t.id}>{t.nombre}</MenuItem>)}
                        </Select>
                        {errors.tipo && <FormHelperText>Por favor, selecciona un tipo.</FormHelperText>}
                    </FormControl>

                    <FormControl fullWidth margin="normal" size="small" sx={{ mb: 2 }} error={errors.documento}>
                        <InputLabel>Documento con el cuál se identifica</InputLabel>
                        <Select value={selectedDocumento} onChange={(e) => { setSelectedDocumento(e.target.value); setErrors(prev => ({ ...prev, documento: !e.target.value })); }} label="Documento con el cual se identifica">
                            {documento.map(d => <MenuItem key={d.id} value={d.id}>{d.identificacion}</MenuItem>)}
                        </Select>
                        {errors.documento && <FormHelperText>Por favor, selecciona un documento.</FormHelperText>}
                    </FormControl>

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
                </>
            ) : (
                <Typography>No hay datos disponibles.</Typography>
            )}
        </FormModal>
    );
};

export default ModalRegistrarAsistencia;
