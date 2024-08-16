
import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Grid,
  FormHelperText,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
} from '@mui/material';
import GenericModal from '../../../../components/Modal/Modal';
import { addPersona, updatePersona } from '../../PersonasService'; 

const FormPersona = ({ token, onAddPersona, personaToEdit, onEdit }) => {
  const [persona, setPersona] = useState({
    id: '',
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    curp: '',
    sexo: '',
    correoElectronico: '',
    domicilio: '',
    estado: '',
    rfc: '',
    telefono: '',
    celular: '',
    audit: {
      fechaAlta: new Date().toISOString(),
      usuarioAlta: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    },
    fechaNacimiento: '',
    estadoCivil: '',
    ocupacion: '',
    escolaridad: '',
    municipioNacimiento: '',
    estadoNacimiento: '',
  });

  const [isOpen, setIsOpen] = useState(false);
  const [errorMessages, setErrorMessages] = useState({});

  useEffect(() => {
    if (personaToEdit) {
      setPersona(personaToEdit);
      setIsOpen(true); // Abre el modal si se está editando
    } else {
      // Reinicia los campos al crear una nueva persona
      setPersona({
        id: '',
        nombre: '',
        apellidoPaterno: '',
        apellidoMaterno: '',
        curp: '',
        sexo: '',
        correoElectronico: '',
        domicilio: '',
        estado: '',
        rfc: '',
        telefono: '',
        celular: '',
        audit: {
          fechaAlta: new Date().toISOString(),
          usuarioAlta: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
        },
        fechaNacimiento: '',
        estadoCivil: '',
        ocupacion: '',
        escolaridad: '',
        municipioNacimiento: '',
        estadoNacimiento: '',
      });
    }
  }, [personaToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPersona({
      ...persona,
      [name]: value,
    });

    setErrorMessages({
      ...errorMessages,
      [name]: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let errors = {};

    // Validación para campos obligatorios
    if (!persona.nombre) {
      errors.nombre = 'Este campo es obligatorio';
    }
    if (!persona.apellidoPaterno) {
      errors.apellidoPaterno = 'Este campo es obligatorio';
    }
    if (!persona.apellidoMaterno) {
      errors.apellidoMaterno = 'Este campo es obligatorio';
    }
    if (!persona.curp) {
      errors.curp = 'Este campo es obligatorio';
    }
    if (!persona.sexo) {
      errors.sexo = 'Este campo es obligatorio';
    }
    if (!persona.correoElectronico) {
      errors.correoElectronico = 'Este campo es obligatorio';
    }
    if (!persona.domicilio) {
      errors.domicilio = 'Este campo es obligatorio';
    }
    if (!persona.estado) {
      errors.estado = 'Este campo es obligatorio';
    }
    if (!persona.telefono) {
      errors.telefono = 'Este campo es obligatorio';
    }
    if (!persona.celular) {
      errors.celular = 'Este campo es obligatorio';
    }
    if (!persona.fechaNacimiento) {
      errors.fechaNacimiento = 'Este campo es obligatorio';
    }
    if (!persona.estadoCivil) {
      errors.estadoCivil = 'Este campo es obligatorio';
    }
    if (!persona.ocupacion) {
      errors.ocupacion = 'Este campo es obligatorio';
    }
    if (!persona.escolaridad) {
      errors.escolaridad = 'Este campo es obligatorio';
    }
    if (!persona.municipioNacimiento) {
      errors.municipioNacimiento = 'Este campo es obligatorio';
    }
    if (!persona.estadoNacimiento) {
      errors.estadoNacimiento = 'Este campo es obligatorio';
    }

    // Si hay errores, muestra mensajes
    if (Object.keys(errors).length > 0) {
      setErrorMessages(errors);
      return;
    }

    try {
      if (persona.id) {
        await updatePersona(token, persona); // Usa el servicio para actualizar persona
        if (onEdit) {
          onEdit(); // Actualiza la lista de personas
        }
      } else {
        await addPersona(token, persona); // Usa el servicio para agregar persona
        handleClose();
        if (onAddPersona) {
          onAddPersona(); // Actualiza la lista de personas
        }
      }
      handleClose(); 
    } catch (error) {
      console.error('Error al guardar persona:', error);
    }
  };

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => {
    setIsOpen(false);
    setPersona({
      id: '',
      nombre: '',
      apellidoPaterno: '',
      apellidoMaterno: '',
      curp: '',
      sexo: '',
      correoElectronico: '',
      domicilio: '',
      estado: '',
      rfc: '',
      telefono: '',
      celular: '',
      audit: {
        fechaAlta: new Date().toISOString(),
        usuarioAlta: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      },
      fechaNacimiento: '',
      estadoCivil: '',
      ocupacion: '',
      escolaridad: '',
      municipioNacimiento: '',
      estadoNacimiento: '',
    });
    setErrorMessages({});
  };

  return (
    <>
      <Button variant="contained" color="success" onClick={handleOpen}>
        Crear Nueva Persona
      </Button>
      <GenericModal isOpen={isOpen} handleClose={handleClose} title={persona.id ? "Editar Persona" : "Crear Nueva Persona"}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="nombre"
                label="Nombre *"
                variant="outlined"
                fullWidth
                value={persona.nombre}
                onChange={handleChange}
                error={!!errorMessages.nombre}
              />
              {errorMessages.nombre && <FormHelperText error>{errorMessages.nombre}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="apellidoPaterno"
                label="Apellido Paterno *"
                variant="outlined"
                fullWidth
                value={persona.apellidoPaterno}
                onChange={handleChange}
                error={!!errorMessages.apellidoPaterno}
              />
              {errorMessages.apellidoPaterno && <FormHelperText error>{errorMessages.apellidoPaterno}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="apellidoMaterno"
                label="Apellido Materno *"
                variant="outlined"
                fullWidth
                value={persona.apellidoMaterno}
                onChange={handleChange}
                error={!!errorMessages.apellidoMaterno}
              />
              {errorMessages.apellidoMaterno && (
                <FormHelperText error>{errorMessages.apellidoMaterno}</FormHelperText>
              )}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="curp"
                label="CURP *"
                variant="outlined"
                fullWidth
                value={persona.curp}
                onChange={handleChange}
                error={!!errorMessages.curp}
              />
              {errorMessages.curp && <FormHelperText error>{errorMessages.curp}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="rfc"
                label="RFC (13 caracteres)"
                variant="outlined"
                fullWidth
                value={persona.rfc}
                onChange={handleChange}
                inputProps={{ maxLength: 13 }} // Limita la entrada a 13 caracteres
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="telefono"
                label="Teléfono *"
                variant="outlined"
                fullWidth
                value={persona.telefono}
                onChange={handleChange}
                error={!!errorMessages.telefono} // Indicador de error para Teléfono
              />
              {errorMessages.telefono && <FormHelperText error>{errorMessages.telefono}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="celular"
                label="Celular *"
                variant="outlined"
                fullWidth
                value={persona.celular}
                onChange={handleChange}
                error={!!errorMessages.celular} // Indicador de error para Celular
              />
              {errorMessages.celular && <FormHelperText error>{errorMessages.celular}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth variant="outlined" error={!!errorMessages.sexo}>
                <InputLabel id="sexo-label">Sexo *</InputLabel>
                <Select
                  labelId="sexo-label"
                  name="sexo"
                  value={persona.sexo}
                  onChange={handleChange}
                >
                  <MenuItem value="H">H</MenuItem>
                  <MenuItem value="M">M</MenuItem>
                </Select>
                {errorMessages.sexo && <FormHelperText error>{errorMessages.sexo}</FormHelperText>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="correoElectronico"
                label="Correo *"
                variant="outlined"
                fullWidth
                value={persona.correoElectronico}
                onChange={handleChange}
                error={!!errorMessages.correoElectronico}
              />
              {errorMessages.correoElectronico && <FormHelperText error>{errorMessages.correoElectronico}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="fechaNacimiento"
                label="Fecha de Nacimiento *"
                type="date"
                variant="outlined"
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
                value={persona.fechaNacimiento}
                onChange={handleChange}
                error={!!errorMessages.fechaNacimiento}
              />
              {errorMessages.fechaNacimiento && <FormHelperText error>{errorMessages.fechaNacimiento}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="estadoCivil"
                label="Estado Civil *"
                variant="outlined"
                fullWidth
                value={persona.estadoCivil}
                onChange={handleChange}
                error={!!errorMessages.estadoCivil}
              />
              {errorMessages.estadoCivil && <FormHelperText error>{errorMessages.estadoCivil}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="ocupacion"
                label="Ocupación *"
                variant="outlined"
                fullWidth
                value={persona.ocupacion}
                onChange={handleChange}
                error={!!errorMessages.ocupacion}
              />
              {errorMessages.ocupacion && <FormHelperText error>{errorMessages.ocupacion}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="escolaridad"
                label="Escolaridad *"
                variant="outlined"
                fullWidth
                value={persona.escolaridad}
                onChange={handleChange}
                error={!!errorMessages.escolaridad}
              />
              {errorMessages.escolaridad && <FormHelperText error>{errorMessages.escolaridad}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="municipioNacimiento"
                label="Municipio de Nacimiento *"
                variant="outlined"
                fullWidth
                value={persona.municipioNacimiento}
                onChange={handleChange}
                error={!!errorMessages.municipioNacimiento}
              />
              {errorMessages.municipioNacimiento && <FormHelperText error>{errorMessages.municipioNacimiento}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="estadoNacimiento"
                label="Estado de Nacimiento *"
                variant="outlined"
                fullWidth
                value={persona.estadoNacimiento}
                onChange={handleChange}
                error={!!errorMessages.estadoNacimiento}
              />
              {errorMessages.estadoNacimiento && <FormHelperText error>{errorMessages.estadoNacimiento}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                name="domicilio"
                label="Domicilio *"
                variant="outlined"
                fullWidth
                value={persona.domicilio}
                onChange={handleChange}
                error={!!errorMessages.domicilio}
              />
              {errorMessages.domicilio && <FormHelperText error>{errorMessages.domicilio}</FormHelperText>}
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth variant="outlined" error={!!errorMessages.estado}>
                <InputLabel id="estado-label">Estado *</InputLabel>
                <Select
                  labelId="estado-label"
                  name="estado"
                  value={persona.estado}
                  onChange={handleChange}
                >
                  <MenuItem value="A">A</MenuItem>
                  <MenuItem value="I">I</MenuItem>
                  <MenuItem value="D">D</MenuItem>
                </Select>
                {errorMessages.estado && <FormHelperText error>{errorMessages.estado}</FormHelperText>}
              </FormControl>
            </Grid>
          </Grid>
          <Box sx={{ marginTop: 2 }}>
            <Button type="submit" variant="contained" color="success">
              {persona.id ? "Actualizar Persona" : "Crear Persona"}
            </Button>
          </Box>
        </form>
      </GenericModal>
    </>
  );
};

export default FormPersona;
