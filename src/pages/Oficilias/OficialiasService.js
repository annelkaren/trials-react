// Importa el archivo JSON
import OficialiasData from './OficialiasData.json';

// Función para obtener todas las materias desde el JSON
export const fetchOficialias = (page = 0, size = 10, sort = 'snombre,desc') => {
  try {
    // Simular paginación, ordenamiento, etc.
    const { oficialias } = OficialiasData;

    // Aplica el ordenamiento (esto es un ejemplo simple, debes adaptarlo si necesitas un ordenamiento más complejo)
    const sortedOficialias = oficialias.sort((a, b) => {
      const [field, direction] = sort.split(',');
      if (direction === 'asc') {
        return a[field].localeCompare(b[field]);
      } else {
        return b[field].localeCompare(a[field]);
      }
    });

    // Simular paginación
    const start = page * size;
    const end = start + size;
    const paginatedOficialias = sortedOficialias.slice(start, end);

    return paginatedOficialias; // Devuelve el contenido paginado y ordenado
  } catch (error) {
    console.error('Error al listar materias:', error);
    throw error;
  }
};

// Función para agregar una nueva materia al JSON (esto es solo una simulación local)
export const addOficialias = (snombre, susuarioalta) => {
  try {
    const newOficialias = {
      pnid: generateUUID(), // Genera un nuevo UUID
      nversion: 1, // Asigna la versión inicial
      snombre,
      sestado: 'A', // Estado inicial
      tfechaalta: new Date().toISOString(), // Fecha actual
      tfechaedita: new Date().toISOString(), // Fecha de edición actual
      susuarioalta,
      susuarioedita: susuarioalta // Inicialmente el mismo usuario
    };

    // Agrega la nueva materia al contenido
    OficialiasData.oficialias.push(newOficialias);

    return newOficialias; // Devuelve la nueva materia
  } catch (error) {
    console.error('Error al agregar materia:', error);
    throw error;
  }
};

// Función para eliminar una materia del JSON (esto es solo una simulación local)
export const deleteOficialias = (pnid) => {
  try {
    // Encuentra el índice de la materia a eliminar
    const index = OficialiasData.oficialias.findIndex(oficialias => oficialias.pnid === pnid);

    if (index === -1) {
      throw new Error('Materia no encontrada');
    }

    // Elimina la materia del contenido
    const [deletedOficialias] = OficialiasData.oficialias.splice(index, 1);

    return deletedOficialias; // Devuelve la materia eliminada
  } catch (error) {
    console.error('Error al eliminar materia:', error);
    throw error;
  }
};

// Función para generar un UUID (solo para uso local)
function generateUUID() {
  // Usa una implementación simple de UUID v4 para generar un nuevo UUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
