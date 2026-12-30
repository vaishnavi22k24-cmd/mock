import React from 'react';
import { SafeImg, extLinkProps, mailHref } from './helpers';

export default function VisualShowcasePortfolio({ m, sections, c }) {
  const map = {
    hero: (
      <section className="vs-hero" id="hero" key="hero">
        <div className="vs-hero-top">
          <SafeImg src={m.profileImage} alt={m.fullName} className="vs-avatar" />
          <div>
            <span className="vs-pill" style={{ background: `${c.themeColor}15`, color: c.themeColor }}>{m.category}</span>
            <h1>{m.fullName}</h1>
            <p className="vs-role">{m.role}{m.location ? ` · ${m.location}` : ''}</p>
          </div>
        </div>
        <p className="vs-lead">{m.shortIntro}</p>
        <div className="vs-links-bar">
          {m.email && <a href={mailHref(m.email)}>Email ↗</a>}
          {m.linkedin && <a {...extLinkProps(m.linkedin)}>LinkedIn ↗</a>}
          {m.socialLinks.map(([n, u]) => <a key={n} {...extLinkProps(u)}>{n} ↗</a>)}
        </div>
      </section>
    ),
    about: (
      <section className="vs-section" id="about" key="about">
        <div className="vs-grid-about">
          <h2 className="vs-h2">About</h2>
          <p className="pp-body">{m.summary || m.shortIntro}</p>
        </div>
      </section>
    ),
    projects: m.projects.length ? (
      <section className="vs-gallery-section" id="projects" key="projects">
        <div className="vs-gallery-head">
          <h2 className="vs-h2">Portfolio Gallery</h2>
          <span className="pp-muted">{m.projects.length} projects</span>
        </div>
        <div className="vs-masonry">
          {m.projects.map((p, i) => (
            <article className={`vs-tile ${i % 5 === 0 ? 'vs-tall' : ''}`} key={i}>
              <SafeImg src={p.image} alt={p.name} className="vs-tile-img" />
              <div className="vs-tile-caption">
                <div className="vs-tile-head">
                  <h3>{p.name}</h3>
                  {p.category && <span className="vs-cat" style={{ color: c.themeColor }}>{p.category}</span>}
                </div>
                <p className="pp-muted">{p.description}</p>
                <div className="pp-tags">{p.tech.map((t) => <span className="vs-tag" key={t}>{t}</span>)}</div>
                <div className="vs-links">
                  {p.demo && <a {...extLinkProps(p.demo)} style={{ color: c.themeColor }}>Open Project ↗</a>}
                  {p.github && <a {...extLinkProps(p.github)} style={{ color: c.themeColor }}>Code</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    ) : null,
    skills: m.skills.length ? (
      <section className="vs-section" id="skills" key="skills">
        <div className="vs-grid-about">
          <h2 className="vs-h2">Skills & Tools</h2>
          <div className="vs-cloud">
            {m.skills.map((s, i) => (
              <span className="vs-skill-chip" key={i}>{s.name} <small>{s.proficiency}</small></span>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    experience: m.experience.length ? (
      <section className="vs-section" id="experience" key="experience">
        <div className="vs-grid-about">
          <h2 className="vs-h2">Experience</h2>
          <div className="vs-rows">
            {m.experience.map((e, i) => (
              <div className="vs-row" key={i}>
                <span className="vs-date">{e.startDate} – {e.endDate || 'Present'}</span>
                <div><strong>{e.role}</strong> · {e.company}<p className="pp-muted">{e.description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    education: m.education.length ? (
      <section className="vs-section" id="education" key="education">
        <div className="vs-grid-about">
          <h2 className="vs-h2">Education</h2>
          <div className="vs-rows">
            {m.education.map((ed, i) => (
              <div className="vs-row" key={i}>
                <span className="vs-date">{ed.startYear} – {ed.graduationYear}</span>
                <div><strong>{ed.degree}</strong> · {ed.institution}<p className="pp-muted">{ed.description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    certifications: (m.certifications.length || m.achievements.length) ? (
      <section className="vs-section" id="certifications" key="certifications">
        <div className="vs-grid-about">
          <h2 className="vs-h2">Awards</h2>
          <div className="vs-rows">
            {m.certifications.map((cert, i) => (
              <div className="vs-row" key={`c${i}`}>
                <span className="vs-date">{cert.issueDate}</span>
                <div><strong>{cert.certificateName}</strong> · {cert.issuingOrganization}<p className="pp-muted">{cert.achievementDescription}</p></div>
              </div>
            ))}
            {m.achievements.map((a, i) => (
              <div className="vs-row" key={`a${i}`}>
                <span className="vs-date">{a.date}</span>
                <div><strong>{a.title}</strong><p className="pp-muted">{a.description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    contact: (
      <section className="vs-contact" id="contact" key="contact" style={{ borderTop: `4px solid ${c.themeColor}` }}>
        <h2 className="vs-h2">Let’s work together</h2>
        <p className="pp-body">{m.contactMessage}</p>
        <div className="pp-btn-row">
          {m.email && <a className="vs-btn" style={{ background: c.themeColor }} href={mailHref(m.email)}>{m.email}</a>}
          {m.linkedin && <a className="vs-btn-outline" {...extLinkProps(m.linkedin)}>LinkedIn</a>}
        </div>
      </section>
    ),
  };
  return sections.map((k) => map[k]).filter(Boolean);
}
