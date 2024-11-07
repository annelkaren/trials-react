import React, { createContext, useContext } from 'react';

// Crear el contexto
const ItemContext = createContext(null);

// Proveedor del contexto
const ItemProvider = ({ children, item }) => {
    return (
        <ItemContext.Provider value={item}>
            {children}
        </ItemContext.Provider>
    );
};

// Hook personalizado para usar el contexto
const useItem = () => useContext(ItemContext);

export { ItemProvider, useItem };
