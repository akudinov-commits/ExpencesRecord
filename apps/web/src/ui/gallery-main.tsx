import { MonthViewGallery } from './MonthViewGallery.js';
import { createRoot } from 'react-dom/client';
import { Gallery } from './Gallery.js';
import '../styles.css';
createRoot(document.getElementById('root')!).render(new URLSearchParams(window.location.search).has('month-view') ? <MonthViewGallery /> : <Gallery />);
