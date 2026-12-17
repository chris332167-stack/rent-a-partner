import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary';
import './globals.css';
import App from './App';

createRoot(document.getElementById('root')!).render(<ErrorBoundary><App/></ErrorBoundary>);
