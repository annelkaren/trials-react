import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
import Keycloak from 'keycloak-js';

const keycloakConf = createContext();

const keycloakConfig = {
  url: process.env.REACT_APP_KEYCLOAK_API_URL,
  realm: 'trials-realm',
  clientId: 'trials-ui',
};

export const KeycloakProvider = ({ children }) => {
  const [keycloak, setKeycloak] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  // ✅ para UI (modal/snackbar)
  const [sessionExpired, setSessionExpired] = useState(false);

  // ✅ evita refresh simultáneo desde varias requests
  const refreshPromiseRef = useRef(null);

  useEffect(() => {
    const initKeycloak = async () => {
      const keycloakInstance = new Keycloak(keycloakConfig);

      try {
        const auth = await keycloakInstance.init({ onLoad: 'login-required' });
        const isLitigante = keycloakInstance.hasRealmRole('LITIGANTE');

        // ❗ Si este client NO es para litigantes, los sacas (tu lógica)
        if (isLitigante) {
          sessionStorage.clear();
          await keycloakInstance.logout({ redirectUri: window.location.origin });
          return;
        }

        setKeycloak(keycloakInstance);
        setAuthenticated(auth);

        if (auth && !isLitigante) console.log('Autenticado con éxito');
        else console.log('No autenticado');
      } catch (error) {
        console.error(`Error de Keycloak: ${error}`);
      } finally {
        setLoading(false);
      }
    };

    initKeycloak();
  }, []);

  const login = useCallback(() => {
    keycloak?.login();
  }, [keycloak]);

  const logout = useCallback(() => {
    if (keycloak) {
      sessionStorage.removeItem("menu");
      sessionStorage.removeItem("policies");
      sessionStorage.removeItem("centroTrabajo");
      keycloak.logout({ redirectUri: window.location.origin });
    }
  }, [keycloak]);

  // ✅ compat: token raw (sync) para no romper módulos viejos
  const getToken = useCallback(() => {
    return keycloak?.token ?? null;
  }, [keycloak]);

  // ✅ recomendado: claims parseados para UI (sin decodificar JWT)
  const getClaims = useCallback(() => {
    return keycloak?.tokenParsed ?? null;
  }, [keycloak]);

  // ✅ token fresco: para axios/AuthBridge (async)
  const getFreshToken = useCallback(async (minValiditySeconds = 30) => {
    if (!keycloak || !keycloak.authenticated) return null;

    try {
      if (!refreshPromiseRef.current) {
        refreshPromiseRef.current = keycloak
          .updateToken(minValiditySeconds)
          .finally(() => {
            refreshPromiseRef.current = null;
          });
      }

      await refreshPromiseRef.current;
      return keycloak.token;
    } catch (e) {
      setSessionExpired(true);
      throw e;
    }
  }, [keycloak]);

  // ✅ refresh periódico (best-effort)
  useEffect(() => {
    if (!keycloak) return;

    const refreshToken = async () => {
      try {
        await keycloak.updateToken(60);
      } catch (error) {
        console.error('Error actualizando token:', error);
        setSessionExpired(true);
      }
    };

    const intervalId = setInterval(refreshToken, 30000);
    return () => clearInterval(intervalId);
  }, [keycloak]);

  return (
    <keycloakConf.Provider value={{
      authenticated,
      loading,
      login,
      logout,

      // compat
      getToken,

      // nuevo
      getClaims,
      getFreshToken,
      sessionExpired,
      setSessionExpired,
    }}>
      {!loading && children}

      {/* Modal básico opcional. Si ya tienes SnackbarProvider, lo puedes reemplazar */}
      {sessionExpired && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{ background: '#fff', padding: 20, borderRadius: 8, minWidth: 320 }}>
            <h3>Sesión expirada</h3>
            <p>Tu sesión expiró. Por favor inicia sesión de nuevo.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={logout}>Salir</button>
              <button onClick={() => { setSessionExpired(false); login(); }}>
                Iniciar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </keycloakConf.Provider>
  );
};

export default keycloakConf;
