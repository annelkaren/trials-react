import axios from 'axios';

// Función para obtener todas las salas
export const fetchSalas = async (token, page = 0, size = 10, sort = '', nombre = '') => {
    try {
      const response = await axios.get(`http://localhost:8888/api/core/salas`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page,
          size,
          sort,
          nombre
        },
      });
  
      return response.data.content; // Devuelve el contenido de los juzgados
    } catch (error) {
      console.error('Error al listar salas:', error);
      throw error; 
    }
};

export const create = async (token, nuevaSala) => {
    console.log(nuevaSala);
    
    try {
      
      const response = await axios.post(`http://localhost:8888/api/core/salas`, nuevaSala, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      return response.data; // Devuelve la respuesta al agregar un juzgado
    } catch (error) {
      console.error('Error al agregar sala:', error);
      throw error; 
    }
  };
  
  
  export const update = async (token, sala) => {
    console.log(sala);
    
    try {
        const response = await axios.put(`http://localhost:8888/api/core/salas`, sala, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json' 
            },
          
        });
        return response.data; // Devuelve la respuesta de la API
    } catch (error) {
        console.error('Error al actualizar sala:', error);
        throw error; 
    }
  };
  
  // Función para eliminar un sala
  export const deleteSalas = async (token, id) => {
    try {
      const response = await axios.delete(`http://localhost:8888/api/core/salas/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
  
      return response.data; // Devuelve información sobre la eliminación
    } catch (error) {
      console.error('Error al eliminar sala:', error);
      throw error;
    }
  };
  
  export const fetchSalasById = async (token, id) => {
    try {
      const response = await axios.get(`http://localhost:8888/api/core/salas/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener la sala:', error);
      throw error;
    }
  };
  
  
export const findAllBloques = async (token) => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/bloques`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar los bloques:', error);
    throw error;
  }
};


export const findAllJuzgados = async (token) => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/juzgados/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar los bloques:', error);
    throw error;
  }
};

export const findAllJueces = async (token) => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/personas/jueces`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar los jueces:', error);
    throw error;
  }
};