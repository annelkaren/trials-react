
import React, { useEffect, useState, useContext } from 'react';
import DomiciliosTable from './CRUD/DomiciliosTable';
// import AddJuzgado from './CRUD/AddJuzgado'; // Comentado, no se usa por ahora
// import { fetchJuzgados, addJuzgado, deleteJuzgado } from './JuzgadosService';
import { fetchDomicilios, deleteDomicilios  } from './DomiciliosService';
import KeycloakConf from '../../api/keycloakConf'; 

const Domicilios = () => {
  const [domicilios, setDomicilios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadJuzgados = async () => {
      setLoading(true);
      try {
        const data = await fetchDomicilios();
        setDomicilios(data);
      } catch (error) {
        console.error('Error cargando juzgados:', error);
      } finally {
        setLoading(false);
      }
    };

    loadJuzgados();
  }, []);

  // Función para agregar un nuevo juzgado, comentada por ahora
  /*
  const handleAddJuzgado = async (sdescription, scodigo) => {
    const token = getToken();
    try {
      await addJuzgado(token, sdescription, scodigo);
      const updatedJuzgados = await fetchJuzgados(token); 
      setJuzgados(updatedJuzgados);
    } catch (error) {
      console.error('Error agregando juzgado:', error);
    }
  };
  */

  const handleDeleteDomicilios = async (id) => {
    try {
      await deleteDomicilios( id);
      setDomicilios(domicilios.filter(domicilios => domicilios.psid !== id)); 
    } catch (error) {
      console.error('Error eliminando juzgado:', error)
    }
  };

  return (
    <div>
      <h1>Domicilios</h1>
      {/* Sección para agregar nuevo juzgado, comentada por ahora */}
      {/* 
      <AddJuzgado onAdd={handleAddJuzgado} /> 
      */}
      {loading ? <p>Cargando...</p> : <DomiciliosTable domicilios={domicilios} onDelete={handleDeleteDomicilios} />}
    </div>
  );
};

export default Domicilios;
