import { Box, Button, Typography, Grid2, Card, CardContent } from "@mui/material";
import { useState, useRef } from "react";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";

const DigitalizarDemanda = ({ token, onClose, onFileSelect }) => {
    const [file, setFile] = useState(null);
    const fileInputRef = useRef(null);
    const { showSnackbar } = useSnackbar();

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        if (selectedFile.size > 50 * 1024 * 1024) {
            showSnackbar('El archivo debe ser menor a 50 MB', 'error');
            return;
        }

        // Validación de tipo de archivo (solo PDF)
        if (selectedFile.type !== "application/pdf") {
            showSnackbar("Solo se permiten archivos PDF.", "error");
            return;
        }

        setFile(selectedFile);
        onFileSelect(selectedFile);
    };


    const handleRemoveFile = () => {
        setFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = null;
        }
    };

    const handleDownloadPdf = (event) => {
        var blob = new Blob([file], { type: "application/pdf" });
        let link = document.createElement("a");

        link.href = window.URL.createObjectURL(blob);
        link.target = "digitalizacion.pdf";
        link.click();
    }

    return (

        <Grid2  xs={10} mb={2} ml={7}>
            <Box display="flex" justifyContent="flex-start" mt={2}>

                <Grid2>
                    <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                        De clic en el botón "Cargar archivo" para seleccionar un archivo PDF.
                    </Typography>
                </Grid2>

                <Grid2 ml={2}>
                    <Button className='button-validation' variant="contained" component="label">
                        Cargar archivo
                        <input
                            type="file"
                            accept="application/pdf"
                            hidden
                            onChange={handleFileChange}
                            ref={fileInputRef}
                        />
                    </Button>
                </Grid2>

            </Box>

            {file && (
                <Grid2 container spacing={3} sx={{ marginTop: 1 }}>
                    <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
                        <Card sx={{ maxWidth: 245, margin: "0 auto", position: "relative" }}>
                            <Typography
                                variant="body4"
                                sx={{
                                    position: "absolute",
                                    top: 10,
                                    right: 10,
                                    cursor: "pointer",
                                    color: "error.main",
                                    zIndex: 1,
                                }}
                                onClick={handleRemoveFile}
                            >
                                X
                            </Typography>

                            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 100 }}>
                                <PictureAsPdfIcon sx={{ fontSize: 80 }} />
                            </Box>

                            <CardContent>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        color: 'primary.main',
                                        textDecoration: 'underline',
                                        cursor: 'pointer',
                                        maxWidth: '200px',
                                    }}
                                    onClick={handleDownloadPdf}
                                >
                                    {file.name}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid2>
                </Grid2>
            )}
        </Grid2>
    );
};

export default DigitalizarDemanda;
