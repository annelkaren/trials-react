import React, { useEffect, useState, useContext } from 'react';
import { Box,  Divider, Paper, Grid, Button } from '@mui/material';
import keycloakConf from '../../api/keycloakConf';
import { getAllTipoJuicio } from './DemandaService';
import DemandaTable from './Grid/DemandaTable';

export default function Demanda() {
  const [datosAgrupados, setDatosAgrupados] = useState([]);

  const { getToken } = useContext(keycloakConf);

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const token = getToken();
        if (token) {
          const dataJuicios = await getAllTipoJuicio(token);

          // Agrupar los juicios por materia
          const agrupados = dataJuicios.content.reduce((acc, juicio) => {
            const materia = juicio.materiaRecord.nombre;
            if (!acc[materia]) {
              acc[materia] = [];
            }
            acc[materia].push(juicio);
            return acc;
          }, {});

          // Convertir el objeto en un arreglo para poder mapearlo 
          const datos = Object.entries(agrupados).map(([materia, juicios]) => ({
            materia,
            juicios,
          }));

          setDatosAgrupados(datos);
        }
      } catch (error) {
        console.error('Error al cargar los juicios:', error);
      }
    };

    obtenerDatos();
  }, [getToken]);

  return (
    <>
    <Grid item xs={12} sm={6} md={4}>
          <Button  variant="contained" color="success">
            Guardar
          </Button>
          <Button
            variant="contained"
            color="error"
         
            style={{ marginLeft: '10px' }}
          >
            Cerrar
          </Button>
        </Grid>
    
      
      <Box   sx={{ padding: 3, height: '500px', overflowY: 'scroll' }}>        
        <DemandaTable datos={datosAgrupados} />
      </Box>
    </>
  );
}
