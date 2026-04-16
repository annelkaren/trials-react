import { useState, useEffect } from 'react';
import { FormControl, Grid2, Button, TextField, Autocomplete, Box, Typography, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchJuzgadosAutocomplete } from '@/shared/services/JuzgadosService';
import { fetchJuzgadoActual } from '@/shared/services/JuzgadosService';
import Acciones from '@/components/Acciones/Acciones';
import Breadcrumbs from '@/components/Breadcrumb/breadcrumbs';

const FormExpedienteJuzgado = ({
  handleSubmit,
  handleValidate,
  formData,
  setFormData,
  errorMessages,
  irAruta,
  isDisabled,
  showJuzgado = true,
  isEditAmparo,
  cancelState = null
}) => {
  const navigate = useNavigate();
  const [juzgados, setJuzgados] = useState([]);
  const mostrarActual = irAruta ? true : false;

  useEffect(() => {
    loadJuzgados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadJuzgados = async () => {
    try {

      const juzgados = mostrarActual ? await fetchJuzgadoActual() : await fetchJuzgadosAutocomplete(0, 20);
      setJuzgados(juzgados || []);

      if (mostrarActual) {
        setFormData(prevFormData => ({
          ...prevFormData,
          juzgado: juzgados.pop()
        }));
      }
    } catch (error) {
      console.log("Error al obtener los Juzgados");
    }
  };

  const handleJuzgadoChange = (event, newValue) => {
    setFormData(prevFormData => ({
      ...prevFormData,
      juzgado: newValue
    }));
  };

  const handleCancel = () => {

    const ruta = irAruta ? irAruta : '/api/bandeja/entrada';
    if (cancelState) {
      navigate(ruta, { state: cancelState });
      return;
    }
    navigate(ruta);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  useEffect(() => {
    if (isEditAmparo) {
      if (
        formData?.expediente?.trim() &&
        formData?.year?.trim() &&
        formData?.juzgado &&
        !isDisabled
      ) {
        handleValidate();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditAmparo, handleValidate]);

  return (
    <form>
      <Acciones textoBoton1={"Guardar"} accion1={handleSubmit} accion2={handleCancel} />

      <Box sx={{ mb: 2, px: 1 }}>
        <Breadcrumbs mode="title" className="title2"></Breadcrumbs>
      </Box>

      <Box className="card-form">
        <Typography variant="h6" className="text-primary" gutterBottom sx={{ fontWeight: 'bold' }}>
          Búsqueda de Expediente
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <Grid2 container spacing={2}>
          <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth variant="outlined">
              <TextField
                name="expediente"
                label="Expediente"
                variant="outlined"
                fullWidth
                value={formData?.expediente || ''}
                onChange={handleChange}
                error={!!errorMessages.expediente}
                helperText={errorMessages.expediente}
                disabled={isDisabled}
              />
            </FormControl>
          </Grid2>

          <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth variant="outlined">
              <TextField
                name="year"
                label="Año"
                variant="outlined"
                fullWidth
                value={formData?.year || ''}
                onChange={handleChange}
                error={!!errorMessages.year}
                helperText={errorMessages.year}
                onInput={(e) => {
                  e.target.value = e.target.value.replace(/[^0-9]/g, '');  // Solo permite números
                }}
                inputProps={{ maxLength: 4 }}
                disabled={isDisabled}
              />
            </FormControl>
          </Grid2>

          <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
            {showJuzgado && (
              <Autocomplete
                options={juzgados.sort((a, b) => a.materia.localeCompare(b.materia))}
                getOptionLabel={(option) => option.nombre || ''}
                groupBy={(option) => option.materia}
                value={formData?.juzgado || null}
                onChange={handleJuzgadoChange}
                disabled={mostrarActual}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Juzgado"
                    variant="outlined"
                    error={!!errorMessages.juzgado}
                    helperText={errorMessages.juzgado}
                  />
                )}
              />
            )}
          </Grid2>
          {!isDisabled && (
            <Grid2 container spacing={2} sx={{ mt: 2, ml: 0, mb: 1 }} >
              <Grid2 size={{ xs: 12 }}>
                <Button
                  className='button-validation'
                  variant="contained"
                  color="primary"
                  onClick={handleValidate}
                >
                  Validar
                </Button>
              </Grid2>
            </Grid2>
          )}
        </Grid2>
      </Box>

    </form>
  );
};

export default FormExpedienteJuzgado;
