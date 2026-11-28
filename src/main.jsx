import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { CardIndex } from './components/CardIndex.jsx';
import './styles.css';

const showIndex = new URLSearchParams(location.search).has('cards');
createRoot(document.getElementById('root')).render(<StrictMode>{showIndex ? <CardIndex /> : <App />}</StrictMode>);
