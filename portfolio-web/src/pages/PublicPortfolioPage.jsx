import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import TemplateRenderer from '../templates/TemplateRenderer';
import { fetchPublicPortfolio } from '../services/api';

export default function PublicPortfolioPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, portfolio: null, error: '' });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, portfolio: null, error: '' });
    fetchPublicPortfolio(slug)
      .then((res) => {
        if (cancelled) return;
        const p = res.data.portfolio;
        document.title = `${p.personalInformation?.fullName || p.title} — Portfolio`;
        setState({ loading: false, portfolio: p, error: '' });
      })
      .catch((err) => {
        if (cancelled) return;
        const status = err.response?.status;
        const message =
          status === 404
            ? 'This portfolio is private, unpublished, or no longer available.'
            : err.response?.data?.message || 'Unable to load this portfolio right now. Please try again later.';
        setState({ loading: false, portfolio: null, error: message });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.loading) {
    return (
      <div className="pp-status-page">
        <div className="pp-spinner" />
        <p>Loading portfolio…</p>
      </div>
    );
  }

  if (state.error || !state.portfolio) {
    return (
      <div className="pp-status-page">
        <div className="pp-status-card">
          <span className="pp-status-icon">🔒</span>
          <h1>Portfolio unavailable</h1>
          <p>{state.error}</p>
          <Link to="/" className="pp-home-link">Back to PortfolioPilot</Link>
        </div>
      </div>
    );
  }

  return <TemplateRenderer portfolio={state.portfolio} />;
}
