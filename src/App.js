import React, { useState, useEffect } from 'react';
import { CssBaseline } from '@mui/material';
import { RouterProvider } from 'react-router-dom';

import Spinner from './components/Spinner/Spinner';
import router from './components/Routes';
import  axiosInstance, { setSpinnerCallback } from './api/axiosConfig';

const App = () => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSpinnerCallback(setLoading); // Spinner con Axios
  }, []);

  return (
    <>
      <CssBaseline>
        <Spinner open={loading} /> {/* Spinner global */}
        <RouterProvider router={router} />
      </CssBaseline>
    </>
  );
};

export default App;
