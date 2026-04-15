import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App';
import './styles.css';

const baseUrl = import.meta.env.BASE_URL;
const routerBase = baseUrl && baseUrl !== '/' ? baseUrl.replace(/\/$/, '') : undefined;
const useHashRouter = Boolean(routerBase);
const RouterComponent = useHashRouter ? HashRouter : BrowserRouter;
const routerProps = useHashRouter ? {} : { basename: routerBase };

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterComponent {...routerProps}>
      <App />
    </RouterComponent>
  </StrictMode>,
);
