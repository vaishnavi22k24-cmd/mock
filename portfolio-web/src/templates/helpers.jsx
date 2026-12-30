import React, { useState } from 'react';

export function getModel(portfolio = {}) {
  const pi = portfolio.personalInformation || {};
  const ci = portfolio.contactInformation || {};
  const fullName = pi.fullName || portfolio.authorName || 'Portfolio Owner';
  const role = portfolio.professionalTitle || pi.professionalTitle || portfolio.category || 'Professional';
  const summary = portfolio.summary || pi.professionalSummary || pi.shortIntroduction || '';
  const shortIntro = pi.shortIntroduction || summary;
  const email = ci.professionalEmail || pi.email || '';
  const profileImage = portfolio.customization?.profileImage || pi.profileImage || '';
  const firstName = fullName.split(' ')[0] || fullName;

  const cleanEntries = (obj) =>
    Object.fromEntries(Object.entries(obj || {}).filter(([, v]) => Boolean(v && String(v).trim())));
  const socials = { ...cleanEntries(ci.socialLinks), ...cleanEntries(portfolio.customization?.socialLinks) };
  const socialLinks = Object.entries(socials).filter(([, v]) => Boolean(v && String(v).trim()));

  const navLinks = { linkedin: ci.linkedin || pi.linkedin, github: ci.github || pi.github, website: pi.website, ...socials };

  return {
    ...portfolio,
    fullName,
    firstName,
    initials: fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join(''),
    role,
    summary,
    shortIntro,
    email,
    location: pi.location || '',
    phone: pi.phone || '',
    profileImage,
    linkedin: navLinks.linkedin || '',
    github: navLinks.github || '',
    website: pi.website || '',
    socialLinks,
    skills: Array.isArray(portfolio.skills) ? portfolio.skills : [],
    education: Array.isArray(portfolio.education) ? portfolio.education : [],
    experience: (Array.isArray(portfolio.experience) ? portfolio.experience : []).map((e) => ({
      ...e,
      company: e.company || e.companyName || '',
      role: e.role || e.jobRole || '',
    })),
    projects: (Array.isArray(portfolio.projects) ? portfolio.projects : []).map((p) => ({
      ...p,
      name: p.projectName || p.name || '',
      description: p.projectDescription || p.description || '',
      image: p.projectImage || p.image || '',
      tech: Array.isArray(p.technologiesUsed)
        ? p.technologiesUsed
        : typeof p.technologiesUsed === 'string'
        ? p.technologiesUsed.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      category: p.projectCategory || '',
      github: p.githubUrl || '',
      demo: p.liveDemoUrl || '',
    })),
    certifications: Array.isArray(portfolio.certifications) ? portfolio.certifications : [],
    achievements: Array.isArray(portfolio.achievements) ? portfolio.achievements : [],
    contactMessage: ci.contactMessage || 'Feel free to reach out for collaborations, opportunities, or just a friendly hello.',
  };
}

export function SafeImg({ src, alt, className, style }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`${className || ''} pp-img-fallback`} style={style} aria-label={alt}>
        <span>{(alt || 'P').slice(0, 1).toUpperCase()}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} style={style} loading="lazy" onError={() => setFailed(true)} />;
}

export function ProficiencyBar({ level, color }) {
  const map = { Beginner: 35, Intermediate: 60, Advanced: 82, Expert: 96 };
  const pct = map[level] || 65;
  return (
    <div className="pp-progress-track" aria-label={`${level || 'Intermediate'} proficiency`}>
      <div className="pp-progress-fill" style={{ width: `${pct}%`, background: color || 'var(--t-primary)' }} />
    </div>
  );
}

export function extLinkProps(url) {
  return { href: url, target: '_blank', rel: 'noopener noreferrer' };
}

export function mailHref(email) {
  return email ? `mailto:${email}` : '#contact';
}

const PATHS = {
  mail: 'M3 5h18a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V6a1 1 0 011-1zm.5 2l8.5 6 8.5-6',
  globe: 'M12 2a10 10 0 100 20 10 10 0 000-20zm-9 10h18M12 2c3 3 3 17 0 20-3-3-3-17 0-20z',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 1114 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  phone: 'M5 3h4l2 5-3 2c1.2 3 3 4.8 6 6l2-3 5 2v4c0 1-1 2-2 2C9 21 3 15 3 5c0-1 1-2 2-2z',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  ext: 'M14 4h6v6M20 4l-9 9M18 13v6a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h6',
  code: 'M8 6l-6 6 6 6M16 6l6 6-6 6',
  award: 'M12 2l2.6 5.6L20 8.3l-4 4 1 6-5-2.8L7 18.3l1-6-4-4 5.4-.7L12 2z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 13l4 4L19 7',
};

export function SvgIcon({ name, size = 18, className = '', style }) {
  if (name === 'github') {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={style} aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.11.79-.25.79-.55v-2.15c-3.2.7-3.88-1.38-3.88-1.38-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 015.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
    );
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden="true">
      <path d={PATHS[name] || PATHS.link} />
    </svg>
  );
}
