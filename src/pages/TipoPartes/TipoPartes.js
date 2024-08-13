import React, { useEffect, useState, useContext } from 'react';
import TipoPartesTable from './CRUD/TipoPartesTable';
// import AddJuzgado from './CRUD/AddJuzgado'; // Comentado, no se usa por ahora
// import { fetchJuzgados, addJuzgado, deleteJuzgado } from './JuzgadosService';
import { fetchTipoPartes, deleteTipoPartes  } from './TipoPartesService';
import KeycloakConf from '../../api/keycloakConf'; 

const TipoPartes = () => {
    const [tipoPartes, setTipoPartes] = useState([]);
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      const loadJuzgados = async () => {
        setLoading(true);
        try {
          const data = await fetchTipoPartes();
          setTipoPartes(data);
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
  
    const handleDeleteTipoPartes = async (id) => {
      try {
        await deleteTipoPartes( id);
        setTipoPartes(tipoPartes.filter(tipoPartes => tipoPartes.psid !== id)); 
      } catch (error) {
        console.error('Error eliminando juzgado:', error)
      }
    };
  
    return (
      <div>
        <h1>Tipo Partes</h1>
        {/* Sección para agregar nuevo juzgado, comentada por ahora */}
        {/* 
        <AddJuzgado onAdd={handleAddJuzgado} /> 
        */}
        {loading ? <p>Cargando...</p> : <TipoPartesTable tipoPartes={tipoPartes} onDelete={handleDeleteTipoPartes} />}
      </div>
    );
  };
  
  export default TipoPartes;