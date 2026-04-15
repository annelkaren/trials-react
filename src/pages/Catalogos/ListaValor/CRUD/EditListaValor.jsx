import { useLocation, useNavigate } from 'react-router-dom';
import FormListaValor from './FormListaValor';

const EditListaValor = () => {
  const location = useLocation();
  const { item } = location.state || {};

  const navigate = useNavigate();

  return (
    <div>
      <h1>Editar Lista Valor</h1>
      {item ? (
        <FormListaValor
          onAdd={async () => {
            navigate('/api/core/listavalor');
          }}
          onEdit={item}
        />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </div>
  );
};

export default EditListaValor;
