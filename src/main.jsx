import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
const CardIndex = lazy(() => import('./components/CardIndex.jsx').then((m) => ({ default: m.CardIndex })));
import './styles.css';

const showIndex = new URLSearchParams(location.search).has('cards');
createRoot(document.getElementById('root')).render(<StrictMode>{showIndex ? <Suspense fallback={null}><CardIndex /></Suspense> : <App />}</StrictMode>);
