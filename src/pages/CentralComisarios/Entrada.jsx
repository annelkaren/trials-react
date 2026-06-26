import { useState, useEffect } from 'react';
import { getOficiosCentralComisarios } from '@/shared/services/CentralComisariosService';
import TableBandejaOficios from '../Bandejas/Oficios/Grid/TableBandejaOficios';
import TableOficiosCentral from './Grid/TableOficiosCentral';

const EntradaOficio = () => {
  const [oficiId, setOficiId] = useState('');
  const [oficioData, setOficioData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [oficios , setOficios] = useState([]);

  const handleSearch = async (e) => {
    getOficiosCentralComisarios('PENDIENTE')
      .then((data) => {
        setOficios(data);
      })
      .catch((err) => {
        console.error('Error al obtener los oficios:', err);
        setError('No se pudieron obtener los oficios. Por favor, intenta nuevamente.');
      });
  };

  const handleClear = () => {
    setOficiId('');
    setOficioData(null);
    setError('');
  };

  useEffect(() => {
    getOficiosCentralComisarios('PENDIENTE')
      .then((data) => {
        setOficios(data);
      })
      .catch((err) => {
        console.error('Error al obtener los oficios:', err);
        setError('No se pudieron obtener los oficios. Por favor, intenta nuevamente.');
      });
  }, []);

  return (
    <div className="oficios-container">
      <h2>Oficios pendientes de Entrada a la Central</h2>
      {oficios.length === 0 ? (
        <p className="no-oficios">No hay oficios pendientes</p>
      ) : (
        <TableOficiosCentral
          rows={oficios}
          rowCount={oficios.length}
          paginationModel={{ page: 0, pageSize: 10 }}
          onPaginationModelChange={() => {}}
          onRefresh={handleSearch}
          loading={loading}
          errorFetch={error}
          setModalOpen={() => {}}
          setIdDoc={() => {}}
          q={oficiId}
          setQ={setOficiId}
          sortModel={[]}
          setSortModel={() => {}}
          filterModel={{ items: [] }}
          setFilterModel={() => {}}
        />
      )}
    </div>
  );
}

export default EntradaOficio;
