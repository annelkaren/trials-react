import axios from "axios";

let spinnerCallback = null;
export const setSpinnerCallback = (callback) => {
  spinnerCallback = callback;
};


let getFreshTokenRef = null;
let onSessionExpiredRef = null;

export const bindAuth = ({ getFreshToken, onSessionExpired }) => {
  getFreshTokenRef = getFreshToken;
  onSessionExpiredRef = onSessionExpired;
};

const instance = axios.create();

instance.interceptors.request.use(async (config) => {
  const shouldShowSpinner =
    config.showSpinner || ["post", "put"].includes(config.method);

  if (shouldShowSpinner && spinnerCallback) {
    config._showSpinner = true;
    spinnerCallback(true);
  }

  config.metadata = { startTime: new Date() };

 
  if (getFreshTokenRef) {
    try {
      const token = await getFreshTokenRef(30);
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // Si no se pudo refrescar, disparas UX global
      onSessionExpiredRef?.();
      return Promise.reject(e);
    }
  }

  return config;
});

instance.interceptors.response.use(
  (response) => {
    if (response.config._showSpinner && spinnerCallback) {
      const elapsed = new Date() - response.config.metadata.startTime;
      const delay = Math.max(500, 1000 - elapsed);

      setTimeout(() => spinnerCallback(false), delay);
    }
    return response;
  },
  (error) => {
    if (error.config?._showSpinner && spinnerCallback) {
      setTimeout(() => spinnerCallback(false), 500);
    }

    // ✅ fallback: si backend responde 401, muestra sesión expirada
    if (error?.response?.status === 401) {
      onSessionExpiredRef?.();
    }

    return Promise.reject(error);
  }
);

export default instance;

