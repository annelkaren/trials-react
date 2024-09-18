import { Box, Button, Card, CardContent, CardMedia, Divider, Grid, Typography } from "@mui/material";
import { useState, useContext } from "react";
import KeycloakConf from '../../api/keycloakConf';
import SweetAlertDelete from "../../components/Alert/SweetAlertDelete/SweetAlertDelete";
import { createDocument } from "./DigitalizacionService";
import { useToastAlert } from '../../components/Alert/ToastAlertSave/ToastAlertSave';
import { useToastAlertUpdate } from '../../components/Alert/ToastAlertUpdate/ToastAlertUpdate';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';




const handleCancel = () => {
  // Lógica para regresar a la pantalla anterior
};

const Digitalizacion = () => {

  const { getToken } = useContext(KeycloakConf); //Se coloca momentaneamente la obtención del token aqui, actualizar cuando se tenga bandeja de entrada lista.
  //Se setea el formData momentaneamente con estos datos, cambiar a datos reales cuando se tenga la bandeja de entrada lista.
  const [formData, setFormData] = useState({
    id: "1",
    folio: "xxxxxxx",
    expediente: "xxxxxxx",
    tipo: "xxxx",
    file: "",
  });

  const { showSnackbar, showConfirmDialog } = useToastAlert();
  const { showSnackbar: showUpdateSnackbar } = useToastAlertUpdate();


  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.file.name) {
      alert("Por favor, cargue un archivo PDF antes de guardar.");
      return;
    }

    const dataSend = new FormData();

    dataSend.append("file", formData.file);

    try {

      const result = await createDocument(getToken(), dataSend, formData.id);
      showSnackbar('Registro guardado con éxito', 'success');

    } catch (error) {
      console.error("Error al guardar el documento:", error);
      showSnackbar('¡Algo salió mal!', 'error');
    }


  };

  const handleRemoveFile = () => {
    SweetAlertDelete.confirmDeletion().then((response) => {
      if (response) {
        setFormData((prevState) => ({
          ...prevState,
          file: "",
        }));
        SweetAlertDelete.showSuccess();
      }
    });
  };


  const handleFileChange = (event) => {
    const file = event.target.files[0];
    console.log(file);

    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      showSnackbar('El archivo debe ser menor a 50 MB', 'error');
      return;
    }
    if (file.type !== "application/pdf") {
      showSnackbar("Solo se permiten archivos PDF.", "error");
      return;
    }

    setFormData((prevState) => ({
      ...prevState,
      file: file,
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

        {formData.file.name && (
          <Grid container spacing={3} sx={{ marginTop: 1 }}>
            <Grid item xs={12} sm={6} md={2}>
              <Card
                sx={{
                  maxWidth: 245,
                  margin: "0 auto",
                  position: "relative",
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

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: 100,
                  }}
                >
                  <PictureAsPdfIcon sx={{ fontSize: 80, color: "black" }} />
                </Box>

                <CardContent>
                  <Typography variant="h6">{formData.file.name}</Typography>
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
