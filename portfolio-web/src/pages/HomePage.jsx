import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchTemplates } from '../services/api';

const FALLBACK = [
  { templateKey: 'modern-developer', name: 'Modern Developer', category: 'Developer' },
  { templateKey: 'minimal-developer', name: 'Minimal Developer', category: 'Developer' },
  { templateKey: 'dark-code-portfolio', name: 'Dark Code Portfolio', category: 'Developer' },
  { templateKey: 'professional-tech-portfolio', name: 'Professional Tech Portfolio', category: 'Developer' },
  { templateKey: 'creative-designer', name: 'Creative Designer', category: 'Designer' },
  { templateKey: 'minimal-uiux-designer', name: 'Minimal UI/UX Designer', category: 'Designer' },
  { templateKey: 'modern-creative-portfolio', name: 'Modern Creative Portfolio', category: 'Designer' },
  { templateKey: 'visual-showcase-portfolio', name: 'Visual Showcase Portfolio', category: 'Designer' },
];

export default function HomePage() {
  const [templates, setTemplates] = useState(FALLBACK);

  useEffect(() => {
    document.title = 'PortfolioPilot — Your Skills. Your Story. Your Portfolio.';
    fetchTemplates()
      .then((r) => {
        if (r.data.templates?.length) setTemplates(r.data.templates);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="hp-root">
      <header className="hp-nav">
        <div className="hp-brand"><span className="hp-logo">PP</span> PortfolioPilot</div>
        <a className="hp-cta-sm" href="#templates">Explore Templates</a>
      </header>

      <section className="hp-hero">
        <span className="hp-pill">Portfolio Website Generator</span>
        <h1>Your Skills. Your Story.<br /><span>Your Portfolio.</span></h1>
        <p>Create and publish a stunning professional portfolio website in minutes — right from your phone. Choose from 8 designer-crafted templates, customize every detail, and share a live link with recruiters.</p>
        <div className="hp-actions">
          <a href="#templates" className="hp-btn">Browse 8 Templates</a>
        </div>
      </section>

      <section className="hp-gallery" id="templates">
        <h2>Professionally Crafted Templates</h2>
        <p>Real reusable React website templates — click any template to preview it live.</p>
        <div className="hp-grid">
          {templates.map((t) => (
            <Link key={t.templateKey} to={`/preview/${t.templateKey}`} className="hp-card">
              <img src={`/thumbnails/${t.templateKey}.png`} alt={t.name} loading="lazy" />
              <div className="hp-card-body">
                <span className="hp-cat">{t.category}</span>
                <h3>{t.name}</h3>
                <span className="hp-view">Live Preview →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="hp-footer">© {new Date().getFullYear()} PortfolioPilot · Built for developers, designers & freelancers.</footer>
    </div>
  );
}
