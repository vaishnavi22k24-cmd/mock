import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import TemplateRenderer from '../templates/TemplateRenderer';
import { getSampleForTemplate } from '../services/sampleData';
import { fetchTemplate, fetchTemplates } from '../services/api';
import { TEMPLATE_DEFAULTS } from '../templates/themeUtils';

const KEYS = Object.keys(TEMPLATE_DEFAULTS);
const prettyName = (key) => key.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

export default function TemplatePreviewPage() {
  const { templateKey } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState(prettyName(templateKey));
  const [device, setDevice] = useState('desktop');
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    fetchTemplates().then((r) => setTemplates(r.data.templates || [])).catch(() => {});
  }, []);

  useEffect(() => {
    document.title = `${prettyName(templateKey)} — Template Preview | PortfolioPilot`;
    fetchTemplate(templateKey)
      .then((r) => setName(r.data.template?.name || prettyName(templateKey)))
      .catch(() => setName(prettyName(templateKey)));
  }, [templateKey]);

  const sample = { ...getSampleForTemplate(templateKey), selectedTemplate: templateKey };

  const width = device === 'mobile' ? 390 : device === 'tablet' ? 768 : '100%';
  const inIframeMode = new URLSearchParams(window.location.search).get('clean') === '1';

  return (
    <div style={{ background: '#ECECF5', minHeight: '100vh' }}>
      {!inIframeMode && (
        <div className="pp-preview-bar">
          <div className="pp-preview-left">
            <Link to="/" className="pp-preview-brand">PortfolioPilot</Link>
            <select
              className="pp-preview-select"
              value={KEYS.includes(templateKey) ? templateKey : KEYS[0]}
              onChange={(e) => navigate(`/preview/${e.target.value}`)}
            >
              {(templates.length ? templates : KEYS.map((k) => ({ templateKey: k, name: prettyName(k) }))).map((t) => (
                <option key={t.templateKey} value={t.templateKey}>{t.name || prettyName(t.templateKey)}</option>
              ))}
            </select>
            <span className="pp-preview-label">{name} — Live Template Preview</span>
          </div>
          <div className="pp-device-toggle">
            {['mobile', 'tablet', 'desktop'].map((d) => (
              <button key={d} className={device === d ? 'active' : ''} onClick={() => setDevice(d)}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: inIframeMode ? 0 : '24px 16px', width: '100%', overflowX: 'hidden' }}>
        <div
          style={{
            width,
            maxWidth: '100%',
            background: '#fff',
            boxShadow: device === 'desktop' ? 'none' : '0 0 0 1px rgba(0,0,0,0.08), 0 20px 50px rgba(15,23,42,0.15)',
            borderRadius: device === 'desktop' ? 0 : 16,
            overflow: 'hidden',
            transition: 'width 0.3s ease',
          }}
        >
          <TemplateRenderer portfolio={sample} templateKey={templateKey} />
        </div>
      </div>
    </div>
  );
}
