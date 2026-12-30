import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PublicPortfolioPage from './pages/PublicPortfolioPage';
import TemplatePreviewPage from './pages/TemplatePreviewPage';
import LivePreviewPage from './pages/LivePreviewPage';
import HomePage from './pages/HomePage';
import './app.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/portfolio/:slug" element={<PublicPortfolioPage />} />
        <Route path="/preview/live" element={<LivePreviewPage />} />
        <Route path="/preview/portfolio" element={<LivePreviewPage />} />
        <Route path="/preview/:templateKey" element={<TemplatePreviewPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
