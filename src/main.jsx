import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

import { KeycloakProvider } from './api/keycloakConf';
import { ToastAlertSaveProvider } from './components/Alert/ToastAlertSave/ToastAlertSave';
import { ToastAlertUpdateProvider } from './components/Alert/ToastAlertUpdate/ToastAlertUpdate';
import { ToastAlertValidation } from './components/Alert/ToastAlertValidation/ToastAlertValidation';
import { TooltipBProvider } from './components/Breadcrumb/TooltipContext';
import { ItemProvider } from './components/ItemProvider/ItemContext';
import { SnackbarProvider } from './hooks/SnackbarProvider/SnackbarProvider';

ReactDOM.createRoot(document.getElementById('root')).render(
    <KeycloakProvider>
        <SnackbarProvider>
            <ToastAlertSaveProvider>
                <ToastAlertUpdateProvider>
                    <ToastAlertValidation>
                        <TooltipBProvider>
                            <ItemProvider>
                                <App />
                            </ItemProvider>
                        </TooltipBProvider>
                    </ToastAlertValidation>
                </ToastAlertUpdateProvider>
            </ToastAlertSaveProvider>
        </SnackbarProvider>
    </KeycloakProvider>
);