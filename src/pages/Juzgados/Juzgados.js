import React, { useEffect, useState, useContext } from 'react';
import JuzgadosTable from './CRUD/JuzgadosTable';
import { fetchJuzgados, deleteJuzgado } from './JuzgadosService';
import KeycloakConf from '../../api/keycloakConf';
import { Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import SweetAlert from '../../components/Alert/SweetAlertDelete/SweetAlertDelete'; 
import ButtonAdd from '../../components/Button/ButtonAdd';
import { fetchMaterias } from '../Materias/MateriasService';
const Juzgados = () => {

  const [juzgados, setJuzgados] = useState([]);
  const [materias, setMaterias] = useState([]);

  const [loading, setLoading] = useState(true);
  const { getToken } = useContext(KeycloakConf);
  const navigate = useNavigate();

  useEffect(() => {
    const loadJuzgadosAndMaterias = async () => {
      setLoading(true);
      const token = getToken();
      try {
        const [juzgadosData, materiasData] = await Promise.all([
          fetchJuzgados(token),
          fetchMaterias(token) // Carga las materias
        ]);
        setJuzgados(juzgadosData);
        setMaterias(materiasData); // Almacena las materias
      } catch (error) {
        console.error('Error cargando juzgados y materias:', error);
      } finally {
        setLoading(false);
      }
    };
    loadJuzgadosAndMaterias();
  }, [getToken]);

  const handleDeleteJuzgado = async (id, itemName) => {
    const confirmed = await SweetAlert.confirmDeletion(itemName);
    if (confirmed) {
      const token = getToken();
      try {
        await deleteJuzgado(token, id);
        setJuzgados(juzgados.filter(juzgado => juzgado.id !== id));
        SweetAlert.showSuccess(itemName);
      } catch (error) {
        console.error('Error eliminando juzgado:', error);
        SweetAlert.showError(itemName);
      }
    } else {
      SweetAlert.showError(itemName);
    }
  };

  const handleEditJuzgado = (juzgado) => {
    navigate('/api/core/juzgados/editar_juzgado', { state: { juzgado } });
  };

  return (
    <div>
      <h1>Juzgados</h1>
      <Box mb={2} display="flex" >
        <Link to="/api/core/juzgados/crear_juzgado">
          <ButtonAdd ariaLabel="añadir nuevo juzgado" />
        </Link>
      </Box>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <JuzgadosTable
            juzgados={juzgados.map(juzgado => ({
              ...juzgado,
              materiaNombre: materias.find(materia => materia.id === juzgado.materia)?.nombre || 'Materia no encontrada'
            }))}
            onDelete={handleDeleteJuzgado} 
            onEdit={handleEditJuzgado}
          />
        )}
      </Box>
    </div>
  );
};

export default Juzgados;
