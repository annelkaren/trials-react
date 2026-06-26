import axios from "@/api/axiosConfig";

export const fetchDistritos = async () => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/distritos`, {
            
        });

        return response.data.content;
    } catch (error) {
        console.error('Error al listar distritos:', error);
        throw error;
    }
};

export const getDistritos = async (token) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/distritos/select`, {
       headers: {
                Authorization: `Bearer ${token}`,
        }
    });
    return response.data;
  } catch (error) {
    console.error("Error al obtener catálogo de distritos:", error.response || error);
    throw error;
  }
};

export const fetchMaterias = async (token) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/materias/select`, {
       headers: {
                Authorization: `Bearer ${token}`,
            }
    });
    return response.data;
  } catch (error) {
    console.error("Error al obtener catálogo de materias:", error.response || error);
    throw error;
  }
};

export const fetchDistritosAll = async (token) => {
  try {
    const response = await axios.get(
      import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/distritos/all`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    return response.data
  } catch (error) {
    console.error('Error al listar distritos:', error)
    throw error
  }
}