import React, { useState, useEffect } from 'react';

const OficiosAsignados = ({ personaId }) => {
  const [oficios, setOficios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOficios = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/oficios?personaId=${personaId}`);
        if (!response.ok) {
          throw new Error('Error al cargar los oficios');
        }
        const data = await response.json();
        setOficios(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (personaId) {
      fetchOficios();
    }
  }, [personaId]);

  if (loading) {
    return <div className="loading">Cargando oficios...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="oficios-container">
      <h2>Oficios Asignados</h2>
      {oficios.length === 0 ? (
        <p className="no-oficios">No hay oficios asignados a esta persona</p>
      ) : (
        <ul className="oficios-list">
          {oficios.map((oficio) => (
            <li key={oficio.id} className="oficio-item">
              <div className="oficio-header">
                <span className="oficio-numero">{oficio.numero}</span>
                <span className="oficio-fecha">{new Date(oficio.fecha).toLocaleDateString()}</span>
              </div>
              <div className="oficio-content">
                <p className="oficio-asunto"><strong>Asunto:</strong> {oficio.asunto}</p>
                <p className="oficio-descripcion">{oficio.descripcion}</p>
              </div>
              <div className="oficio-footer">
                <span className="oficio-estado">{oficio.estado}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default OficiosAsignados;
