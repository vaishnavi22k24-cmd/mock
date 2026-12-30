import React from 'react';
import ModernDeveloper from './ModernDeveloper';
import MinimalDeveloper from './MinimalDeveloper';
import DarkCodePortfolio from './DarkCodePortfolio';
import ProfessionalTechPortfolio from './ProfessionalTechPortfolio';
import CreativeDesigner from './CreativeDesigner';
import MinimalUIUXDesigner from './MinimalUIUXDesigner';
import ModernCreativePortfolio from './ModernCreativePortfolio';
import VisualShowcasePortfolio from './VisualShowcasePortfolio';
import { computeCustomization, getOrderedSections, SECTION_LABELS } from './themeUtils';
import { getModel } from './helpers';
import './styles.css';

const TEMPLATES = {
  'modern-developer': ModernDeveloper,
  'minimal-developer': MinimalDeveloper,
  'dark-code-portfolio': DarkCodePortfolio,
  'professional-tech-portfolio': ProfessionalTechPortfolio,
  'creative-designer': CreativeDesigner,
  'minimal-uiux-designer': MinimalUIUXDesigner,
  'modern-creative-portfolio': ModernCreativePortfolio,
  'visual-showcase-portfolio': VisualShowcasePortfolio,
};

const THEMED_NAV = {
  'modern-developer': 'nav-modern',
  'minimal-developer': 'nav-minimal',
  'dark-code-portfolio': 'nav-dark',
  'professional-tech-portfolio': 'nav-pro',
  'creative-designer': 'nav-creative',
  'minimal-uiux-designer': 'nav-minimal',
  'modern-creative-portfolio': 'nav-creative',
  'visual-showcase-portfolio': 'nav-minimal',
};

export default function TemplateRenderer({ portfolio = {}, templateKey }) {
  const key = templateKey || portfolio.selectedTemplate || 'modern-developer';
  const effective = { ...portfolio, selectedTemplate: key };
  const m = getModel(effective);
  const c = computeCustomization(effective);
  const sections = getOrderedSections(portfolio.customization || {});
  const Component = TEMPLATES[key] || ModernDeveloper;
  const isDark = key === 'dark-code-portfolio';
  const hasHero = sections.includes('hero');

  return (
    <div
      className={`pp-page t-${key} layout-${c.layoutStyle}`}
      style={{
        ...c.cssVars,
        backgroundColor: c.backgroundColor,
        color: c.textColor,
        fontFamily: c.cssVars['--t-font'],
        fontSize: c.baseFontSize,
      }}
    >
      <nav className={`pp-navbar ${THEMED_NAV[key] || 'nav-modern'}`} style={{ backgroundColor: c.backgroundColor, color: c.textColor, borderBottomColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)' }}>
        <div className="pp-nav-inner">
          <a href={hasHero ? '#hero' : '#'} className="pp-brand" style={{ color: c.textColor }}>
            <span className="pp-brand-dot" style={{ background: c.themeColor }} />
            {key === 'dark-code-portfolio' ? `~/` : ''}{m.firstName}
            {key === 'dark-code-portfolio' ? '' : <span style={{ color: c.themeColor }}>.</span>}
          </a>
          <div className="pp-nav-links">
            {sections.filter((k) => k !== 'hero').map((k) => (
              <a key={k} href={`#${k}`}>{SECTION_LABELS[k]?.split(' & ')[0] || k}</a>
            ))}
            {!hasHero && <a href="#hero">{SECTION_LABELS.hero}</a>}
          </div>
        </div>
      </nav>

      <Component m={m} sections={sections} c={c} />

      <footer className="pp-footer" style={{ color: c.mutedTextColor, borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)' }}>
        <div className="pp-footer-inner">
          <span>© {new Date().getFullYear()} {m.fullName}. All rights reserved.</span>
          <span>Built with <strong style={{ color: c.themeColor }}>PortfolioPilot</strong></span>
        </div>
      </footer>
    </div>
  );
}
