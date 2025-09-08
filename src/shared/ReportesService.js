import axios from "../api/axiosConfig"

export const getAll = async (token) => {
  try {
    const response = await axios.get(
      `${process.env.REACT_APP_TRIALS_API_URL}/api/reportes`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al obtener los motivos de audiencias:', error);
    throw error;
  }
};

export const getReporte = async (token, key, startDate, endDate) => {
  try {
    const res = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/reportes/export`, {
      responseType: 'blob',
      params: {
        key: key,
        startDate: startDate,
        endDate: endDate,
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const ct = res.headers["content-type"] || "";

    // Blob de Excel
    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    // Nombre de archivo
    const dispo = res.headers["content-disposition"];
    const filename = getFilenameFromDisposition(dispo);

    // Descargar
    const urlObject = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = urlObject;
    a.download = filename;
    a.click();
    setTimeout(() => window.URL.revokeObjectURL(urlObject), 2000);
    return true;
    
  } catch (error) {
    console.error("Error al descargar el documento:", error);
    return false;
  }
}

const getFilenameFromDisposition = (disposition) => {
  if (!disposition) return null;
  const star = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(disposition);
  if (star?.[1]) return decodeURIComponent(star[1]);
  const quoted = /filename\s*=\s*"([^"]+)"/i.exec(disposition);
  if (quoted?.[1]) return quoted[1];
  const plain = /filename\s*=\s*([^;]+)/i.exec(disposition);
  if (plain?.[1]) return plain[1].trim();
  return null;
};