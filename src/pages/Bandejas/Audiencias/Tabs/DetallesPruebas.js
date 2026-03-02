import React, { useState, useEffect } from 'react';
import { fetchAudienciasPruebas } from 'shared/services/AudienciasService';
import TablaDetallesPruebas from './Tables/TablaDetallesPruebas';

const DetallesPruebas = ({ item, isConsulta, rows }) => {
  const [audienciaPrueba, setAudienciaPrueba] = useState([]);
  const [page, setPage] = useState(0); // Página actual
  const [rowsPerPage, setRowsPerPage] = useState(25); // Filas por página
  const [pageable, setPageable] = useState([]);

  useEffect(() => {
    if (!item?.id) return;
    loadTiposAudiencia();
  }, [page, rowsPerPage, item?.id]); 

  const loadTiposAudiencia = async () => {
    try {
      const data = await fetchAudienciasPruebas(page, rowsPerPage, item.id);
      setAudienciaPrueba(data.content);
      setPageable(data.page)
    } catch (error) {
      console.error("Error al cargar los datos:", error);
    }
  };

  return (
    <>
      <TablaDetallesPruebas
        rows={audienciaPrueba}
        pageable={pageable}
        page={page}
        setPage={setPage}
        rowsPerPage={rowsPerPage}
        onEdit={(row) => console.log('Editar:', row)} 
      />
    </>
  );
};

export default DetallesPruebas;
