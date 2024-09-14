import { Box, Button, Card, CardContent, CardMedia, Divider, Grid, Typography } from "@mui/material";
import { useState } from "react";
import SweetAlertDelete from "../../components/Alert/SweetAlertDelete/SweetAlertDelete";

const handleSubmit = () => {
  // Lógica de envío del formulario
};

const handleCancel = () => {
  // Lógica para regresar a la pantalla anterior
};

const Digitalizacion = () => {
  const [formData, setFormData] = useState({
    id: "",
    folio: "xxxxxxx",
    expediente: "xxxxxxx",
    tipo: "xxxx",
    file: { id: null, nombre: "" }, // Ahora solo un archivo
  });

  // Función para manejar la eliminación del archivo
  const handleRemoveFile = () => {
    SweetAlertDelete.confirmDeletion().then((response) => {
      if (response) {
        setFormData((prevState) => ({
          ...prevState,
          file: { id: null, nombre: "" }, // Eliminar archivo
        }));
        SweetAlertDelete.showSuccess();
      }
    });
  };

  // Función para manejar la carga de un archivo
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("El archivo debe ser menor a 5 MB.");
      return;
    }
    if (file.type !== "application/pdf") {
      alert("Solo se permiten archivos PDF.");
      return;
    }

    setFormData((prevState) => ({
      ...prevState,
      file: { id: Date.now(), nombre: file.name }, // Guardar un solo archivo
    }));
  };

  return (
    <>
      {/* Botonera */}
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
              style={{ marginLeft: "10px" }}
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
          <Typography variant="body1">{`Folio: ${formData.folio} `}</Typography>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="body1">{`Expediente: ${formData.expediente} `}</Typography>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="body1">{`Tipo: ${formData.tipo} `}</Typography>
        </Grid>
      </Grid>

      {/* Interfaz para cargar archivo */}
      <Box sx={{ marginTop: 3 }}>
        <Divider />
      </Box>
      <Box>
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          De clic en el botón "Cargar Archivo", posteriormente de clic en el botón de guardar.
        </Typography>

        <Box mt={2}>
          <Button variant="contained" component="label">
            Cargar Archivo
            <input type="file" accept="application/pdf" hidden onChange={handleFileChange} />
          </Button>
        </Box>

        {formData.file.nombre && (
          <Grid container spacing={3} sx={{ marginTop: 1 }}>
            <Grid item xs={12} sm={6} md={2}>
              <Card
                sx={{
                  maxWidth: 245,
                  margin: "0 auto",
                  position: "relative", // Para posicionar la "X"
                }}
              >
                {/* Elemento para la letra "X" */}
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
                  onClick={handleRemoveFile}
                >
                  X
                </Typography>
                <CardMedia
                  component="img"
                  height="100"
                  image="/pdfVector.svg"
                  alt={formData.file.nombre}
                  sx={{
                    objectFit: "cover",
                    width: "100%",
                    height: "50%",
                  }}
                />
                <CardContent>
                  <Typography variant="h6">{formData.file.nombre}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </>
  );
};

export default Digitalizacion;
