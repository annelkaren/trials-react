import { Box, Button, Card, CardContent, CardMedia, Divider, Grid, Typography } from "@mui/material";
import { useState } from "react";
import SweetAlertDelete from "../../components/Alert/SweetAlertDelete/SweetAlertDelete";



const handleSubmit = () => {

}


const handleCancel = () => {
    //Logica para regresar a la pantalla anterior -
}

const Digitalizacion = () => {

    const [formData, setFormData] = useState({
        id: "",
        folio: "xxxxxxx",
        expediente: "xxxxxxx",
        tipo: "xxxx",
        files: [{ id: 1, nombre: "nombre.pdf", },
        { id: 2, nombre: "nombre2.pdf" },
        { id: 3, nombre: "nombre3.pdf" },
        { id: 4, nombre: "nombre4.pdf" }
        ],
        filesPreLoaders: [
            { id: 1, nombre: "archivoNum2.pdf" },
            { id: 2, nombre: "archivoNum3.pdf" },
        ]

    });

    const handleRemoveFile = (id) => {
        SweetAlertDelete.confirmDeletion().then(response => {

            if (response) {
                const updatedFiles = formData.filesPreLoaders.filter(file => file.id !== id);

                setFormData(prevState => ({
                    ...prevState,
                    filesPreLoaders: updatedFiles
                }));
                SweetAlertDelete.showSuccess()
            }

        })

    }

    const handleRemoveFliesPreLoader = (id) => {
        SweetAlertDelete.confirmDeletion().then(response => {

            if (response) {
                const updatedFiles = formData.files.filter(file => file.id !== id);

                setFormData(prevState => ({
                    ...prevState,
                    files: updatedFiles
                }));
                SweetAlertDelete.showSuccess()
            }

        })
    };

    // Función para manejar la carga de archivos
    const handleFileChange = (event) => {
        const files = event.target.files;
        const newFiles = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (file.size > 5 * 1024 * 1024) { // 5 MB en bytes
                alert('El archivo debe ser menor a 5 MB.');
                continue;
            }
            if (file.type !== 'application/pdf') {
                alert('Solo se permiten archivos PDF.');
                continue;
            }
            newFiles.push({
                id: Date.now() + i, // Genera un ID único para cada archivo
                nombre: file.name,
            });
        }
        setFormData(prevState => ({
            ...prevState,
            files: [...prevState.files, ...newFiles]
        }));
    };



    return (
        <>
            {/* botonera */}
            <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={4}>
                        <Button type="submit" variant="contained" color="success">
                            Guardar
                        </Button>
                        <Button
                            type="button"
                            variant="contained"
                            color="error"
                            onClick={handleCancel}
                            style={{ marginLeft: '10px' }}
                        >
                            Cerrar
                        </Button>
                    </Grid>
                </Grid>
            </form>

            {/* Datos del registro */}
            <Box sx={{ marginTop: 2 }}>
                <Divider />
            </Box>

            <Grid container spacing={2} sx={{ marginTop: 1 }}>

                <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="body1">
                        {`Folio: ${formData.folio} `}
                    </Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="body1">
                        {`Expediente: ${formData.expediente} `}
                    </Typography>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="body1">
                        {`Tipo: ${formData.tipo} `}
                    </Typography>
                </Grid>

            </Grid>

            {/* Interfaz para cargar archivos */}
            <Box sx={{ marginTop: 3 }}>
                <Divider />
            </Box>
            <Box>
                <Typography
                    variant="body2" 
                    sx={{ fontWeight: 'bold' }}
                >
                    De clic en el botón "Cargar Archivos", posteriormente de clic en el botón de guardar.
                </Typography>

                <Box mt={2}>
                    <Button
                        variant="contained"
                        component="label"
                    >
                        Cargar Archivos
                        <input
                            type="file"
                            multiple
                            accept="application/pdf"
                            hidden
                            onChange={handleFileChange}
                        />
                    </Button>
                </Box>

                <Grid container spacing={3} sx={{ marginTop: 1 }}>
                    {formData.filesPreLoaders.map((file) => (
                        <Grid item xs={12} sm={6} md={2} key={file.id}>
                            <Card sx={{
                                maxWidth: 245,
                                margin: '0 auto',
                                position: 'relative' // Asegura que el "X" se posicione correctamente
                            }}>
                                {/* Elemento para la letra "X" */}
                                <Typography
                                    variant="body4"
                                    sx={{
                                        position: 'absolute',
                                        top: 10,
                                        right: 10,
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        color: 'red', // Color para la "X"
                                        zIndex: 1
                                    }}
                                    onClick={() => handleRemoveFliesPreLoader(file.id)}
                                >
                                    X
                                </Typography>
                                <CardMedia
                                    component="img"
                                    height="100"
                                    image="/pdfVector.svg"
                                    alt={file.nombre}
                                    sx={{
                                        objectFit: 'cover', // Ajusta la imagen al contenedor sin distorsionarla
                                        width: '100%',      // Asegura que la imagen ocupe el ancho completo del contenedor
                                        height: '50%',     // Ajusta la imagen al contenedor
                                    }}
                                />
                                <CardContent>
                                    <Typography variant="h6">{file.nombre}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>

            {/* Interfaz para ver los archivos cargados y eliminarlos. */}
            <Box sx={{ marginTop: 3 }}>
                <Divider />
            </Box>
            <Box>
                <Typography
                    variant="body2"
                    sx={{ fontWeight: 'bold' }}>
                    Archivos cargados:
                </Typography>

                <Grid container spacing={3} sx={{ marginTop: 1 }}>
                    {formData.files.map((file) => (
                        <Grid item xs={12} sm={6} md={2} key={file.id}>
                            <Card sx={{
                                maxWidth: 245,
                                margin: '0 auto',
                                position: 'relative' // Asegura que el "X" se posicione correctamente
                            }}>
                                {/* Elemento para la letra "X" */}
                                <Typography
                                    variant="body4"
                                    sx={{
                                        position: 'absolute',
                                        top: 10,
                                        right: 10,
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        color: 'red', // Color para la "X"
                                        zIndex: 1
                                    }}
                                    onClick={() => handleRemoveFile(file.id)}
                                >
                                    X
                                </Typography>
                                <CardMedia
                                    component="img"
                                    height="100"
                                    image="/pdfVector.svg"
                                    alt={file.nombre}
                                    sx={{
                                        objectFit: 'cover', // Ajusta la imagen al contenedor sin distorsionarla
                                        width: '100%',      // Asegura que la imagen ocupe el ancho completo del contenedor
                                        height: '50%',     // Ajusta la imagen al contenedor
                                    }}
                                />
                                <CardContent>
                                    <Typography variant="h6">{file.nombre}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>



        </>
    )
}



export default Digitalizacion;