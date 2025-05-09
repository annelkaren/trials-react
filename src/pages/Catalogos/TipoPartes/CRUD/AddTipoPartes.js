// src/pages/Juzgados/CRUD/AddJuzgado.js
import React, { useState } from 'react';

const AddTipoPartes = ({ onAdd }) => {
  const [sdescription, setSdescription] = useState('');
  const [scodigo, setScodigo] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(sdescription, scodigo); 
    setSdescription('');
    setScodigo('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={sdescription}
        onChange={(e) => setSdescription(e.target.value)}
        placeholder="Descripción del Juzgado"
        required
      />
      <input
        type="text"
        value={scodigo}
        onChange={(e) => setScodigo(e.target.value)}
        placeholder="Código del Juzgado"
        required
      />
      <button type="submit">Agregar Juzgado</button>
    </form>
  );
};

export default AddTipoPartes;
