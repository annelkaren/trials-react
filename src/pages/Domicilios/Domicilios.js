
import React, { useEffect, useState, useContext } from 'react';
import DomiciliosTable from './CRUD/DomiciliosTable';
import { fetchDomicilios, deleteDomicilios  } from './DomiciliosService';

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
