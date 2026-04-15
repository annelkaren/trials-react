import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

import { KeycloakProvider } from './api/keycloakConf';
import { SnackbarProvider } from './hooks/SnackbarProvider/SnackbarProvider';
import { JuicioProvider } from './components/Breadcrumb/JuicioContext';
import { ExpedienteProvider } from './components/Breadcrumb/ExpedienteContext';
import { TooltipBProvider } from './components/Breadcrumb/TooltipContext';
import { ItemProvider } from './components/ItemProvider/ItemContext';
import { NumAcuerdoProvider } from './components/Breadcrumb/NumAcuerdoContext';
import AuthBridge from './api/AuthBridge';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <KeycloakProvider>
        <AuthBridge />
        <SnackbarProvider>
            <JuicioProvider>
                <ExpedienteProvider>
                    <TooltipBProvider>
                        <ItemProvider>
                            <NumAcuerdoProvider>
                                <App />
                            </NumAcuerdoProvider>
                        </ItemProvider>
                    </TooltipBProvider>
                </ExpedienteProvider>
            </JuicioProvider>
        </SnackbarProvider>
    </KeycloakProvider>
);



