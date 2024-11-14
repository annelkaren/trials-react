import { useNavigate, useLocation } from "react-router-dom";

const AcuerdoNotificacion = () =>{
    const location = useLocation();
    const { item } = location.state || {};
   
    return <>ACUERDO NOTIFICACION</>
}

export default AcuerdoNotificacion;