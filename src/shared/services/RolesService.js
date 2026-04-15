import axios from "@/api/axiosConfig";

export const fetchRoles = async () => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/roles`, {
     
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar roles:', error);
    throw error; 
  }
};

export const fetchRolesByUserId = async (userId, tipoCentroTrabajo, isEdicion, id) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL +  `/api/core/roles/${userId}/${tipoCentroTrabajo}/${isEdicion}/${id}`, {
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener el registro:', error);
    throw error;
  }
};
