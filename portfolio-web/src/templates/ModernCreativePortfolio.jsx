import React from 'react';
import { SafeImg, extLinkProps, mailHref } from './helpers';

export default function ModernCreativePortfolio({ m, sections, c }) {
  const map = {
    hero: (
      <section className="mc-hero" id="hero" key="hero">
        <div className="mc-hero-left" style={{ background: c.themeColor }}>
          <SafeImg src={m.profileImage} alt={m.fullName} className="mc-portrait" />
          <div className="mc-hero-badge">{m.location || m.category}</div>
        </div>
        <div className="mc-hero-right">
          <span className="mc-tag" style={{ color: c.themeColor }}>{m.category} — Portfolio</span>
          <h1>{m.fullName}</h1>
          <p className="mc-role">{m.role}</p>
          <p className="pp-lead">{m.shortIntro}</p>
          <div className="pp-btn-row">
            <a className="mc-btn-dark" href="#projects">My Work</a>
            {m.email && <a className="mc-btn-outline" href={mailHref(m.email)}>Hire Me</a>}
          </div>
        </div>
      </section>
    ),
    about: (
      <section className="mc-section mc-about" id="about" key="about">
        <div className="mc-giant-label">01</div>
        <div>
          <h2 className="mc-h2">About Me</h2>
          <p className="mc-body-lg">{m.summary || m.shortIntro}</p>
          <div className="mc-meta-bar">
            {m.email && <span>{m.email}</span>}
            {m.phone && <span>{m.phone}</span>}
            {m.location && <span>{m.location}</span>}
          </div>
        </div>
      </section>
    ),
    skills: m.skills.length ? (
      <section className="mc-section" id="skills" key="skills">
        <div className="mc-giant-label">02</div>
        <div style={{ flex: 1 }}>
          <h2 className="mc-h2">What I’m Great At</h2>
          <div className="mc-skill-rows">
            {m.skills.map((s, i) => (
              <div className="mc-skill-row" key={i}>
                <strong>{s.name}</strong>
                <span className="mc-skill-bar"><i style={{ width: `${s.proficiency === 'Expert' ? 100 : s.proficiency === 'Advanced' ? 85 : s.proficiency === 'Intermediate' ? 65 : 40}%`, background: c.themeColor }} /></span>
                <em>{s.proficiency}</em>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    projects: m.projects.length ? (
      <section className="mc-section" id="projects" key="projects" style={{ display: 'block' }}>
        <span className="mc-tag" style={{ color: c.themeColor }}>Selected Portfolio</span>
        <h2 className="mc-h2">Featured Projects</h2>
        <div className="mc-bento">
          {m.projects.map((p, i) => (
            <article className={`mc-bento-item ${i % 3 === 0 ? 'mc-wide' : ''}`} key={i}>
              <SafeImg src={p.image} alt={p.name} className="mc-bento-img" />
              <div className="mc-bento-body">
                {p.category && <span className="pp-chip-soft" style={{ color: c.themeColor }}>{p.category}</span>}
                <h3>{p.name}</h3>
                <p className="pp-muted">{p.description}</p>
                <div className="pp-tags">{p.tech.map((t) => <span className="mc-chip" key={t}>{t}</span>)}</div>
                <div className="mc-links">
                  {p.demo && <a {...extLinkProps(p.demo)} style={{ color: c.themeColor }}>Live Project ↗</a>}
                  {p.github && <a {...extLinkProps(p.github)} style={{ color: c.themeColor }}>Code ↗</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    ) : null,
    experience: m.experience.length ? (
      <section className="mc-section mc-about" id="experience" key="experience">
        <div className="mc-giant-label">03</div>
        <div className="mc-stack">
          <h2 className="mc-h2">Experience</h2>
          {m.experience.map((e, i) => (
            <div className="mc-exp-card" key={i}>
              <h3>{e.role}</h3>
              <p className="mc-co" style={{ color: c.themeColor }}>{e.company} · {e.startDate} – {e.endDate || 'Present'}</p>
              {e.description && <p className="pp-muted">{e.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
    education: m.education.length ? (
      <section className="mc-section mc-about" id="education" key="education">
        <div className="mc-giant-label">04</div>
        <div className="mc-stack">
          <h2 className="mc-h2">Education</h2>
          {m.education.map((ed, i) => (
            <div className="mc-exp-card" key={i}>
              <h3>{ed.degree}</h3>
              <p className="mc-co" style={{ color: c.themeColor }}>{ed.institution} · {ed.startYear} – {ed.graduationYear}</p>
              {ed.description && <p className="pp-muted">{ed.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
    certifications: (m.certifications.length || m.achievements.length) ? (
      <section className="mc-section mc-about" id="certifications" key="certifications">
        <div className="mc-giant-label">05</div>
        <div className="mc-stack">
          <h2 className="mc-h2">Honors & Certificates</h2>
          {m.certifications.map((cert, i) => (
            <div className="mc-exp-card" key={`c${i}`}>
              <h3>{cert.certificateName}</h3>
              <p className="mc-co">{cert.issuingOrganization} · {cert.issueDate}</p>
            </div>
          ))}
          {m.achievements.map((a, i) => (
            <div className="mc-exp-card" key={`a${i}`}>
              <h3>{a.title}</h3>
              <p className="mc-co">{a.description}</p>
            </div>
          ))}
        </div>
      </section>
    ) : null,
    contact: (
      <section className="mc-contact" id="contact" key="contact" style={{ background: `linear-gradient(120deg, ${c.themeColor}, ${c.secondaryColor})` }}>
        <h2>Ready to start your next project?</h2>
        <p>{m.contactMessage}</p>
        <div className="pp-btn-row pp-center">
          {m.email && <a className="mc-btn-light" href={mailHref(m.email)}>{m.email}</a>}
          {m.linkedin && <a className="mc-btn-glass" {...extLinkProps(m.linkedin)}>LinkedIn</a>}
          {m.socialLinks.map(([name, url]) => <a key={name} className="mc-btn-glass" {...extLinkProps(url)} style={{ textTransform: 'capitalize' }}>{name}</a>)}
        </div>
      </section>
    ),
  };
  return sections.map((k) => map[k]).filter(Boolean);
}
