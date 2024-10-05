import React from 'react';
import ReactDOM from 'react-dom/client';
// import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { KeycloakProvider } from './api/keycloakConf';
import { ToastAlertSaveProvider } from './components/Alert/ToastAlertSave/ToastAlertSave';
import { ToastAlertUpdateProvider } from './components/Alert/ToastAlertUpdate/ToastAlertUpdate';
import { ToastAlertValidation } from './components/Alert/ToastAlertValidation/ToastAlertValidation';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <KeycloakProvider>
    <ToastAlertSaveProvider>
      <ToastAlertUpdateProvider>
        <ToastAlertValidation>
          <App />
        </ToastAlertValidation>
      </ToastAlertUpdateProvider>
    </ToastAlertSaveProvider>
  </KeycloakProvider>
);


reportWebVitals();
