import axios from 'axios';

export const fetchRoles = async (token) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/roles`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar roles:', error);
    throw error; 
  }
};

export const fetchRolesByUserId = async (token, userId) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL +  `/rest/api/core/roles/${userId}`, {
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