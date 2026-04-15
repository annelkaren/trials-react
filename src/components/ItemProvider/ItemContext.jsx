import { createContext, useState, useContext } from 'react';

const ItemContext = createContext();
const ITEM_STORAGE_KEY = 'itemContext';

const readStoredItem = () => {
  try {
    const raw = sessionStorage.getItem(ITEM_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_error) {
    sessionStorage.removeItem(ITEM_STORAGE_KEY);
    return null;
  }
};

export const ItemProvider = ({ children }) => {
  const [item, setItemState] = useState(readStoredItem);

  const setItem = (nextValueOrFn) => {
    setItemState((prevValue) => {
      const nextValue =
        typeof nextValueOrFn === 'function' ? nextValueOrFn(prevValue) : nextValueOrFn;

      if (nextValue === null || nextValue === undefined) {
        sessionStorage.removeItem(ITEM_STORAGE_KEY);
        return null;
      }

      sessionStorage.setItem(ITEM_STORAGE_KEY, JSON.stringify(nextValue));
      return nextValue;
    });
  };

  return (
    <ItemContext.Provider value={{ item, setItem }}>
      {children}
    </ItemContext.Provider>
  );
};

export const useItem = () => useContext(ItemContext);
