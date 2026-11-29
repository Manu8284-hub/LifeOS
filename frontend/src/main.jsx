import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import './styles/theme.css';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PerformanceProvider } from './context/PerformanceContext';
import { SoundProvider } from './context/SoundContext';
import { LifeOSProvider } from './context/LifeOSContext';
import { useAuth } from './context/AuthContext';

function AccountScopedLifeOSProvider({ children }) {
  const { user } = useAuth();
  const accountKey = user?.id || user?.email || 'guest';
  return <LifeOSProvider key={accountKey}>{children}</LifeOSProvider>;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <PerformanceProvider>
          <SoundProvider>
            <AuthProvider>
              <AccountScopedLifeOSProvider>
                <App />
              </AccountScopedLifeOSProvider>
            </AuthProvider>
          </SoundProvider>
        </PerformanceProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
