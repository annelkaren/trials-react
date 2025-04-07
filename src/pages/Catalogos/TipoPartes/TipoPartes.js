import React, { useEffect, useState, useContext } from 'react';
import TipoPartesTable from './CRUD/TipoPartesTable';
import { fetchTipoPartes, deleteTipoPartes  } from './TipoPartesService';
import KeycloakConf from '../../../api/keycloakConf';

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