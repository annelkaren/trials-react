import axios from "axios";

let spinnerCallback = null;
export const setSpinnerCallback = (callback) => {
  spinnerCallback = callback;
};

const instance = axios.create();

instance.interceptors.request.use((config) => {
  const shouldShowSpinner =
    config.showSpinner ||
    ["post", "put"].includes(config.method); 

  if (shouldShowSpinner && spinnerCallback) {
    config._showSpinner = true;
    spinnerCallback(true);
  }

  config.metadata = { startTime: new Date() };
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
    return Promise.reject(error);
  }
);

export default instance;

