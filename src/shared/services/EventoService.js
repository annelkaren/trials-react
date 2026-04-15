import axios from "../../api/axiosConfig";

export const createPeriodos = async (record) => {
	try {
		const response = await axios.post(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/evento/periodos`, record);
		return response.data;
	} catch (error) {
		console.error('Error al crear el periodo:', error);
		throw error;
	}
};

export const getEventosGenerales = async () => {
	try {
		const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/evento/generales`);
		return response.data;
	} catch (error) {
		console.error("Error al obtener eventos generales:", error);
		throw error;
	}
};

export const getEventosOficialiaComun = async () => {
	try {
		const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/evento/oficialiacomun`);
		return response.data;
	} catch (error) {
		console.error("Error al obtener eventos de oficialia comun:", error);
		throw error;
	}
};

export const deleteEventoById = async (id) => {
	try {
		const response = await axios.delete(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/evento/${id}`,
			{
			}
		);
		return response.status;
	} catch (error) {
		console.error("Error al eliminar el evento:", error);
		throw error;
	}
};

export const editarEventoPeriodo = async (record) => {
	try {
		const response = await axios.put(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/evento/editarperiodo`,
			record,
			{
			}
		);
		return response.data;
	} catch (error) {
		console.error("Error al editar el periodo del evento:", error);
		throw error;
	}
};
