import React, { useEffect, useState } from 'react';
import TemplateRenderer from '../templates/TemplateRenderer';
import { fetchPortfolioById } from '../services/api';

/**
 * LivePreviewPage is embedded inside the PortfolioPilot mobile app's WebView.
 * The native app injects either:
 *  - window.__PP_LIVE_PORTFOLIO__ (unsaved draft/customization JSON) on initial load, then pushes updates via postMessage
 *  - window.__PP_AUTH__ = { token, portfolioId } to load an owner's draft securely from the API
 */
export default function LivePreviewPage() {
  const [portfolio, setPortfolio] = useState(() => window.__PP_LIVE_PORTFOLIO__ || null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDraft = async () => {
      const auth = window.__PP_AUTH__;
      if (auth && auth.portfolioId) {
        try {
          const res = await fetchPortfolioById(auth.portfolioId, auth.token);
          setPortfolio(res.data.portfolio);
          setError('');
        } catch (err) {
          setError(err.response?.data?.message || 'Unable to load portfolio preview.');
        }
      }
    };
    if (window.__PP_AUTH__?.portfolioId) loadDraft();

    const handler = (event) => {
      try {
        const raw = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!raw || typeof raw !== 'object') return;
        if (raw.type === 'live-preview' && raw.portfolio) {
          setPortfolio(raw.portfolio);
        } else if (raw.selectedTemplate || raw.personalInformation || raw.projects || raw.skills) {
          setPortfolio(raw);
        }
      } catch {
        // ignore non-JSON messages
      }
    };

    window.addEventListener('message', handler);
    document.addEventListener('message', handler);
    return () => {
      window.removeEventListener('message', handler);
      document.removeEventListener('message', handler);
    };
  }, []);

  if (error) {
    return (
      <div className="pp-status-page">
        <div className="pp-status-card"><h2>Preview unavailable</h2><p>{error}</p></div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="pp-status-page">
        <div className="pp-spinner" />
        <p>Preparing live preview…</p>
      </div>
    );
  }

  return <TemplateRenderer portfolio={portfolio} />;
}
