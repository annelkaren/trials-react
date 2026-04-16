import React, { useEffect, useMemo, useState } from 'react';
import { Box, Grid2, Button } from '@mui/material';

import { getAllTipoJuicio } from '@/shared/services/DemandaService';
import DemandaTable from './Grid/DemandaTable';
import SearchInput from '@/components/Search/SearchInput';
import { useNavigate } from 'react-router-dom';
import { useJuicio } from '@/components/Breadcrumb/JuicioContext';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary';

export default function Demanda() {
  const navigate = useNavigate();
  const { setJuicioSeleccionado } = useJuicio();
  const [datosAgrupados, setDatosAgrupados] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [openMaterias, setOpenMaterias] = useState({});

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const dataJuicios = await getAllTipoJuicio();

        const agrupados = dataJuicios.reduce((acc, juicio) => {
          const materia = juicio.materiaRecord.nombre;
          if (!acc[materia]) {
            acc[materia] = [];
          }
          acc[materia].push(juicio);
          return acc;
        }, {});

        const datos = Object.entries(agrupados).map(([materia, juicios]) => ({
          materia,
          juicios,
        }));

        setDatosAgrupados(datos);
      } catch (error) {
        console.error('Error al cargar los juicios:', error);
      }
    };

    obtenerDatos();
  }, []);

  const datosTabla = useMemo(() => {
    if (!searchTerm.trim()) {
      return datosAgrupados;
    }

    return datosAgrupados
      .map(({ materia, juicios }) => {
        const filteredItems = juicios.filter((item) =>
          item.nombre.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return {
          materia,
          juicios: filteredItems,
        };
      })
      .filter(({ juicios }) => juicios.length > 0);
  }, [datosAgrupados, searchTerm]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setOpenMaterias({});
      return;
    }

    const nuevasMateriasAbiertas = datosTabla.reduce((acc, { materia }) => {
      acc[materia] = true;
      return acc;
    }, {});
    setOpenMaterias(nuevasMateriasAbiertas);
  }, [datosTabla, searchTerm]);

  const handleJuicioSeleccionado = (juicio) => {
    setJuicioSeleccionado(juicio);
  };

  return (
    <>
      <Grid2 container spacing={2} alignItems="center">
        <Grid2 size={{ xs: 12, sm: 6, md: 9 }} >
          <Button
            variant="contained"
            className="button-close"
            style={{ marginLeft: '10px' }}
            onClick={() => navigate('/api/bandeja/entrada')}
          >
            Cerrar
          </Button>
        </Grid2>

        <Grid2 size={{ xs: 12, sm: 6, md: 3 }} >
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Grid2>
      </Grid2>

      <Box sx={{ padding: 3 }}>
        <ErrorBoundary>
          <DemandaTable
            datos={datosTabla}
            openMaterias={openMaterias}
            setOpenMaterias={setOpenMaterias}
            onJuicioSeleccionado={handleJuicioSeleccionado}
          />
        </ErrorBoundary>
      </Box>
    </>
  );
}
