
import  { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import MateriasTable from './CRUD/MateriasTable'; 
import { fetchMaterias, deleteMateria } from './MateriasService'; 
import FormMateria from './CRUD/Formulario/FormMaterias'; 

const Materias = () => {
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [materiaToEdit, setMateriaToEdit] = useState(null); 

  useEffect(() => {
    const loadMaterias = async () => {
      setLoading(true);
      try {
        const data = await fetchMaterias();
        setMaterias(data);
      } catch (error) {
        console.error('Error cargando materias:', error);
      } finally {
        setLoading(false);
      }
    };
    loadMaterias();
  }, []);

  const handleAddMateria = async () => {
    try {
      const data = await fetchMaterias();
      setMaterias(data); // Actualiza la lista de materias
    } catch (error) {
      console.error('Error recargando materias:', error);
    }
  };

  const handleDeleteMateria = async (id) => {
    try {
      await deleteMateria(id);
      setMaterias(materias.filter(materia => materia.id !== id)); // Elimina localmente el elemento
    } catch (error) {
      console.error('Error eliminando materia:', error);
    }
  };

  const handleEditMateria = async (updatedMateria) => {
    try {
      const data = await fetchMaterias();
      setMaterias(data); // Actualiza la lista de materias tras la edición
    } catch (error) {
      console.error('Error cargando materias después de la edición:', error);
    }
    setMateriaToEdit(null); // Limpia el estado de edición
  };

  return (
    <div>
      <h1>Materias</h1>
      <Box mb={2}>
        <FormMateria 
          onAddMateria={handleAddMateria} 
          materiaToEdit={materiaToEdit} 
          onEdit={handleEditMateria} 
        />
      </Box>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <MateriasTable 
            materias={materias} 
            onDelete={handleDeleteMateria} 
            onEdit={(materia) => setMateriaToEdit(materia)} // Pasamos la función para editar
          />
        )}
      </Box>
    </div>
  );
};

export default Materias;
