import { createRoot } from 'react-dom/client';
import { App } from './App';
import { initCloud } from './lib/cloud';
import { initLeague } from './lib/league';
import './index.css';

initLeague();
initCloud(); // до роутера: обробляє посилання з листів (#access_token=…)

createRoot(document.getElementById('root')!).render(<App />);
