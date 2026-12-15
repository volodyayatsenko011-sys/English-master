import { createRoot } from 'react-dom/client';
import { App } from './App';
import { initCloud } from './lib/cloud';
import './index.css';

initCloud(); // до роутера: обробляє посилання з листів (#access_token=…)

createRoot(document.getElementById('root')!).render(<App />);
