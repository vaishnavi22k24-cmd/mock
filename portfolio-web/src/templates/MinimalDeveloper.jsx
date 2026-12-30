import React from 'react';
import { SafeImg, extLinkProps, mailHref } from './helpers';

const NUM = ['01', '02', '03', '04', '05', '06', '07', '08'];

export default function MinimalDeveloper({ m, sections }) {
  const label = (idx, text) => (
    <div className="min-sec-label"><span>{NUM[idx] || '••'}</span> {text}</div>
  );
  const map = {
    hero: (
      <section className="min-hero" id="hero" key="hero">
        <p className="min-mono">{m.location ? `${m.location} — ` : ''}{m.category}</p>
        <h1 className="min-huge">{m.fullName}</h1>
        <p className="min-role">{m.role}</p>
        <p className="min-intro">{m.shortIntro}</p>
        <div className="min-links-inline">
          {m.email && <a href={mailHref(m.email)}>Email ↗</a>}
          {m.github && <a {...extLinkProps(m.github)}>GitHub ↗</a>}
          {m.linkedin && <a {...extLinkProps(m.linkedin)}>LinkedIn ↗</a>}
          {m.website && <a {...extLinkProps(m.website)}>Website ↗</a>}
        </div>
      </section>
    ),
    about: (
      <section className="min-section" id="about" key="about">
        {label(1, 'About')}
        <div className="min-about-grid">
          <p className="min-about-text">{m.summary || m.shortIntro}</p>
          {m.profileImage && <SafeImg src={m.profileImage} alt={m.fullName} className="min-avatar" />}
        </div>
        {(m.email || m.phone) && (
          <p className="min-mono min-meta">{[m.email, m.phone].filter(Boolean).join('   /   ')}</p>
        )}
      </section>
    ),
    skills: m.skills.length ? (
      <section className="min-section" id="skills" key="skills">
        {label(2, 'Skills')}
        <ul className="min-skill-list">
          {m.skills.map((s, i) => (
            <li key={i}><span>{s.name}</span><small>{s.category ? `${s.category} · ` : ''}{s.proficiency}</small></li>
          ))}
        </ul>
      </section>
    ) : null,
    projects: m.projects.length ? (
      <section className="min-section" id="projects" key="projects">
        {label(3, 'Selected Projects')}
        <div className="min-projects">
          {m.projects.map((p, i) => (
            <article className="min-project-row" key={i}>
              <div className="min-proj-num">{String(i + 1).padStart(2, '0')}</div>
              <div className="min-proj-main">
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <p className="min-mono min-tech">{p.tech.join(' · ')}</p>
              </div>
              <div className="min-proj-actions">
                {p.demo && <a {...extLinkProps(p.demo)}>Demo ↗</a>}
                {p.github && <a {...extLinkProps(p.github)}>Code ↗</a>}
              </div>
            </article>
          ))}
        </div>
      </section>
    ) : null,
    experience: m.experience.length ? (
      <section className="min-section" id="experience" key="experience">
        {label(4, 'Experience')}
        <div className="min-list">
          {m.experience.map((e, i) => (
            <div className="min-row" key={i}>
              <div className="min-row-left"><strong>{e.role}</strong><span>{e.company}</span></div>
              <div className="min-row-right"><small>{e.startDate} — {e.endDate || 'Present'}</small>{e.description && <p>{e.description}</p>}</div>
            </div>
          ))}
        </div>
      </section>
    ) : null,
    education: m.education.length ? (
      <section className="min-section" id="education" key="education">
        {label(5, 'Education')}
        <div className="min-list">
          {m.education.map((ed, i) => (
            <div className="min-row" key={i}>
              <div className="min-row-left"><strong>{ed.degree}</strong><span>{ed.institution}</span></div>
              <div className="min-row-right"><small>{ed.startYear} — {ed.graduationYear}</small>{ed.description && <p>{ed.description}</p>}</div>
            </div>
          ))}
        </div>
      </section>
    ) : null,
    certifications: (m.certifications.length || m.achievements.length) ? (
      <section className="min-section" id="certifications" key="certifications">
        {label(6, 'Certifications & Achievements')}
        <div className="min-list">
          {[...m.certifications.map((c) => ({ t: c.certificateName, s: c.issuingOrganization, d: c.issueDate, u: c.credentialUrl })), ...m.achievements.map((a) => ({ t: a.title, s: a.description, d: a.date }))].map((item, i) => (
            <div className="min-row" key={i}>
              <div className="min-row-left"><strong>{item.t}</strong><span>{item.s}</span></div>
              <div className="min-row-right"><small>{item.d}</small>{item.u && <a href={item.u} target="_blank" rel="noreferrer">Verify ↗</a>}</div>
            </div>
          ))}
        </div>
      </section>
    ) : null,
    contact: (
      <section className="min-section min-contact" id="contact" key="contact">
        {label(7, 'Contact')}
        <h2 className="min-contact-h">Let’s work together.</h2>
        <p>{m.contactMessage}</p>
        {m.email && <a className="min-big-mail" href={mailHref(m.email)}>{m.email} ↗</a>}
      </section>
    ),
  };
  return sections.map((k) => map[k]).filter(Boolean);
}
