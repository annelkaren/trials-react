

import FormConcepto from "./FormConcepto";
import { useLocation, useNavigate } from 'react-router-dom'; 

export default function EditConcepto() {
    const location = useLocation();
    const { concepto } = location.state || {};
  
    const navigate = useNavigate();
    return (
        <div>
          {concepto ? (
            <FormConcepto
              onAdd={async () => {
                navigate('/api/core/conceptos'); 
              }}
              onEdit={concepto}
            />
          ) : (
            <p>No se encontró el registro.</p>
          )}
        </div>
      );
}
