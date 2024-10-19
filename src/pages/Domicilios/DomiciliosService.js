// Importa el archivo JSON
import DomiciliosData from './DomiciliosData.json';

// Función para obtener todas las Domicilios desde el JSON
export const fetchDomicilios = (page = 0, size = 10, sort = 'scalle,desc') => {
  try {
    // Simular paginación, ordenamiento, etc.
    const { domicilios } = DomiciliosData;

    // Aplica el ordenamiento (esto es un ejemplo simple, debes adaptarlo si necesitas un ordenamiento más complejo)
    const sortedDomicilios = domicilios.sort((a, b) => {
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
    const paginatedDomicilios = sortedDomicilios.slice(start, end);

    return paginatedDomicilios; // Devuelve el contenido paginado y ordenado
  } catch (error) {
    console.error('Error al listar Domicilios:', error);
    throw error;
  }
};

// Función para agregar una nueva Domicilios al JSON (esto es solo una simulación local)
export const addDomicilios = (scalle, susuarioalta) => {
  try {
    const newDomicilios = {
      psid: generateUUID(), // Genera un nuevo UUID
      nversion: 1, // Asigna la versión inicial
      scalle,
      sestado: 'A', // Estado inicial
      tfechaalta: new Date().toISOString(), // Fecha actual
      tfechaedita: new Date().toISOString(), // Fecha de edición actual
      susuarioalta,
      susuarioedita: susuarioalta // Inicialmente el mismo usuario
    };

    // Agrega la nueva Domicilios al contenido
    DomiciliosData.domicilios.push(newDomicilios);

    return newDomicilios; // Devuelve la nueva Domicilios
  } catch (error) {
    console.error('Error al agregar Domicilios:', error);
    throw error;
  }
};

// Función para eliminar una Domicilios del JSON (esto es solo una simulación local)
export const deleteDomicilios = (psid) => {
  try {
    // Encuentra el índice de la Domicilios a eliminar
    const index = DomiciliosData.domicilios.findIndex(domicilios => domicilios.psid === psid);

    if (index === -1) {
      throw new Error('Domicilios no encontrada');
    }

    // Elimina la Domicilios del contenido
    const [deletedDomicilios] = DomiciliosData.domicilios.splice(index, 1);

    return deletedDomicilios; // Devuelve la Domicilios eliminada
  } catch (error) {
    console.error('Error al eliminar Domicilios:', error);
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
