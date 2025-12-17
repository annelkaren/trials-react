import FormListaValor from './FormListaValor';

const CreateListaValor = () => {

  const handleAdd = async () => {

  };

  return (
    <div>
      <h1>Nueva Lista Valor</h1>
      <FormListaValor
        onAdd={handleAdd}
      />
    </div>
  );
};

export default CreateListaValor;

