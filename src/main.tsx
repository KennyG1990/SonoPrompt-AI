import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { AppProvider } from './hooks/useAppState';
import { AIConfigProvider } from './hooks/useAIConfig';
import { ProjectVaultProvider } from './hooks/useProjectVault';
import { StudioBoothProvider } from './hooks/useStudioBooth';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AIConfigProvider>
      <ProjectVaultProvider>
        <StudioBoothProvider>
          <AppProvider>
            <App />
          </AppProvider>
        </StudioBoothProvider>
      </ProjectVaultProvider>
    </AIConfigProvider>
  </StrictMode>,
);
