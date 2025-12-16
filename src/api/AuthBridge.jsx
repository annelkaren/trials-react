import { useContext, useEffect } from "react";
import keycloakConf from "./keycloakConf"; 
import { bindAuth } from "./axiosConfig";

export default function AuthBridge() {
  const { getFreshToken, setSessionExpired } = useContext(keycloakConf);

  useEffect(() => {
    bindAuth({
      getFreshToken,
      onSessionExpired: () => setSessionExpired(true),
    });
  }, [getFreshToken, setSessionExpired]);

  return null;
}
