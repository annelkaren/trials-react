
import axios from 'axios';

// Función para obtener todas las personas desde la API
export const fetchPersonas = async (token, page = 0, size = 20, sort = '') => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/personas`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,
        size,
        sort,
      },
    });

    return response.data.content; // Devuelve el contenido de las personas
  } catch (error) {
    console.error('Error al listar personas:', error);
    throw error;
  }
};

// Función para agregar una nueva persona a la API
export const addPersona = async (token, nuevaPersona) => {
  try {
    const response = await axios.post(`http://localhost:8888/api/core/personas`, nuevaPersona, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data; // Devuelve la respuesta al agregar la persona
  } catch (error) {
    console.error('Error al agregar persona:', error);
    throw error;
  }
};

// Función para actualizar una persona usando la API
export const updatePersona = async (token, persona) => {
  console.log('Datos enviando para actualizar: ', persona);
  try {
    const response = await axios.put(`http://localhost:8888/api/core/personas`, persona, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });
    return response.data; // Devuelve la respuesta de la API
  } catch (error) {
    console.error('Error al actualizar persona:', error);
    throw error;
  }
};

// Función para eliminar una persona usando la API
export const deletePersonas = async (token, psid) => {
  try {
    await axios.delete(`http://localhost:8888/api/core/personas/${psid}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    console.error('Error al eliminar persona:', error);
    throw error;
  }
}

export const fetchPersonaById = async (token, id) => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/personas/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener una persona:', error);
    throw error;
  }
};
