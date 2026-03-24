import { useEffect, useState } from "react";

export default function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const h = setTimeout(() => {
      setDebounced(prev => (Object.is(prev, value) ? prev : value));
    }, delay);

    return () => clearTimeout(h);
  }, [value, delay]);

  return debounced;
}
