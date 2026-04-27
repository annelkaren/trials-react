import { useState, useEffect } from 'react';
import { CssBaseline } from '@mui/material';
import { RouterProvider } from 'react-router-dom';

import Spinner from './components/Spinner/Spinner';
import router from './components/Routes';
import { setSpinnerCallback } from './api/axiosConfig';
import { ThemeModeProvider } from './shared/ThemeContext';

const App = () => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSpinnerCallback(setLoading);
  }, []);

  return (
    <ThemeModeProvider>
      <CssBaseline />
      <Spinner open={loading} />
      <RouterProvider router={router} />
    </ThemeModeProvider>
  );
};

export default App;
