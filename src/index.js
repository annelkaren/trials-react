import React from 'react';
import ReactDOM from 'react-dom/client';
// import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { KeycloakProvider } from './api/keycloakConf';


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <KeycloakProvider>
      <App />
  </KeycloakProvider>
);


reportWebVitals();
