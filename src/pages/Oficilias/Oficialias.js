import React, { useEffect, useState, useContext } from 'react';
import OficialiasTable from './CRUD/OficialiasTable';
// import AddJuzgado from './CRUD/AddJuzgado'; // Comentado, no se usa por ahora
// import { fetchJuzgados, addJuzgado, deleteJuzgado } from './JuzgadosService';
import { fetchOficialias, deleteOficialias  } from './OficialiasService';
import KeycloakConf from '../../api/keycloakConf'; 

const Oficialias = () => {
  const [oficialias, setOficialias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOficialias = async () => {
      setLoading(true);
      try {
        const data = await fetchOficialias();
        setOficialias(data);
      } catch (error) {
        console.error('Error cargando juzgados:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOficialias();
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

  const handleDeleteOficialias = async (id) => {
    try {
      await deleteOficialias( id);
      setOficialias(oficialias.filter(oficialias => oficialias.psid !== id)); 
    } catch (error) {
      console.error('Error eliminando juzgado:', error)
    }
  };

  return (
    <div>
      <h1>Oficialias</h1>
      {/* Sección para agregar nuevo juzgado, comentada por ahora */}
      {/* 
      <AddJuzgado onAdd={handleAddJuzgado} /> 
      */}
      {loading ? <p>Cargando...</p> : <OficialiasTable oficialias={oficialias} onDelete={handleDeleteOficialias} />}
    </div>
  );
};

export default Oficialias;
