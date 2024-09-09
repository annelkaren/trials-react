import axios from 'axios';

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

    return response.data.content;
  } catch (error) {
    console.error('Error al listar personas:', error);
    throw error;
  }
};

export const addPersona = async (token, nuevaPersona) => {
  try {
    const response = await axios.post(`http://localhost:8888/api/core/personas`, nuevaPersona, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al agregar persona:', error);
    throw error;
  }
};

export const updatePersona = async (token, persona) => {
  console.log('Datos enviando para actualizar: ', persona);
  try {
    const response = await axios.put(`http://localhost:8888/api/core/personas`, persona, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error al actualizar persona:', error);
    throw error;
  }
};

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

export const fetchPersonaByCurp = async (token, curp) => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/personas/curp/${curp}`, {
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
