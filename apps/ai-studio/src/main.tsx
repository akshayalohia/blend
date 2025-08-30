import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import EditorPage from './pages/Editor';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

// Expose GEMINI_API_KEY to the editor bundle if defined via Vite define
// @ts-ignore
if (
  typeof window !== 'undefined' &&
  !(window as any).GEMINI_API_KEY &&
  // @ts-ignore
  import.meta && (import.meta as any).env && (import.meta as any).env.GEMINI_API_KEY
) {
  // @ts-ignore
  (window as any).GEMINI_API_KEY = (import.meta as any).env.GEMINI_API_KEY;
}

ReactDOM.render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/edit" element={<EditorPage />} />
    </Routes>
  </BrowserRouter>,
  rootElement
);


