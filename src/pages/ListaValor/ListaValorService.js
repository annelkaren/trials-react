
import axios from 'axios';

export const findAll = async (token, page = 0, size = 10, sort = '') => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/listavalor`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,
        size,
        sort,
      },
    });

    return response.data.data.content;
  } catch (error) {
    console.error('Error al listar los registros:', error);
    throw error;
  }
};

export const create = async (token, data) => {
  try {
    const response = await axios.post(`http://localhost:8888/api/core/listavalor`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al agregar el registro:', error);
    throw error;
  }
};


export const update = async (token, data) => {
  try {
    const response = await axios.put(`http://localhost:8888/api/core/listavalor`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },

    });
    return response.data;
  } catch (error) {
    console.error('Error al actualizar el registro:', error);
    throw error;
  }
};

export const remove = async (token, id) => {
  try {
    const response = await axios.delete(`http://localhost:8888/api/core/listavalor/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al eliminar el registro:', error);
    throw error;
  }
};

export const fetchById = async (token, id) => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/listavalor/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener el registro:', error);
    throw error;
  }
};