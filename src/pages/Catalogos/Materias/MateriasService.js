import axios from "@/api/axiosConfig";

// Función para obtener todas las materias desde la API
export const fetchMaterias = async (page = 0, size = 10, sort = '') => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/materias`, {
            params: {
                page,
                size,
                sort,
            },
        });

        return response.data.content; // Devuelve el contenido de las materias
    } catch (error) {
        console.error('Error al listar materias:', error);
        throw error;
    }
};

// Función para agregar una nueva materia a la API
export const addMateria = async (nuevaMateria) => {

    try {
        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/materias`, nuevaMateria, {
           
        });

        return response.data; // Devuelve la respuesta al agregar una materia
    } catch (error) {
        console.error('Error al agregar materia:', error);
        throw error;
    }
    
};

// Función para actualizar una materia en la API
export const updateMateria = async (materia) => {

    try {
        const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/materias`, materia, {
          
        });
        return response.data; // Devuelve la respuesta de la API
    } catch (error) {
        console.error('Error al actualizar materia:', error);
        throw error;
    }

};

// Función para eliminar una materia usando la API
export const deleteMateria = async ( id) => {
    try {
        const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/materias/${id}`, {
           
        });
        return response.data; // Devuelve respuesta de eliminación
    } catch (error) {
        console.error('Error al eliminar materia:', error);
        throw error;
    }
};

// funcion para traer las materias listadas
export const fetchMateriasAll = async (token) => {
    try {
        
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/materias/all`,{
            headers:{
                Authorization: `Bearer ${token}`,
            }
        });
        return response.data // Espera: [{ id: 1, nombre: "..." }]
    } catch (error) {
        console.error('Error al obtener materias:', error)
        throw error
    }
}