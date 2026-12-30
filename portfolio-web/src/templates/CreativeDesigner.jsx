import React from 'react';
import { SafeImg, SvgIcon, extLinkProps, mailHref } from './helpers';

const ACCENTS = ['#F97316', '#EC4899', '#8B5CF6', '#06B6D4', '#10B981'];

export default function CreativeDesigner({ m, sections, c }) {
  const map = {
    hero: (
      <section className="cd-hero" id="hero" key="hero">
        <div className="cd-hello-pill" style={{ background: `${c.themeColor}1A`, color: c.themeColor }}>✦ Hello, I’m {m.firstName}</div>
        <h1 className="cd-serif-xl">{m.role}</h1>
        <p className="cd-hero-sub">{m.shortIntro}</p>
        <div className="cd-portrait-wrap">
          <SafeImg src={m.profileImage} alt={m.fullName} className="cd-portrait" />
          <div className="cd-sticker" style={{ background: c.themeColor }}>Open for Projects ✦</div>
        </div>
        <div className="pp-btn-row pp-center" style={{ justifyContent: 'center' }}>
          <a className="cd-btn-solid" style={{ background: c.themeColor }} href="#projects">See My Work ↓</a>
          {m.email && <a className="cd-btn-text" href={mailHref(m.email)}>Say Hello ↗</a>}
        </div>
      </section>
    ),
    about: (
      <section className="cd-about-wrap" id="about" key="about">
        <div className="cd-card" style={{ background: c.cardColor }}>
          <h2 className="cd-serif-h">A little about me</h2>
          <p className="pp-body">{m.summary || m.shortIntro}</p>
          <div className="cd-meta-pills">
            {m.location && <span>📍 {m.location}</span>}
            {m.email && <span>✉ {m.email}</span>}
          </div>
          <div className="pp-social-row" style={{ justifyContent: 'flex-start', marginTop: 18 }}>
            {m.linkedin && <a {...extLinkProps(m.linkedin)}>LinkedIn</a>}
            {m.website && <a {...extLinkProps(m.website)}>Dribbble / Web</a>}
            {m.socialLinks.map(([name, url]) => <a key={name} {...extLinkProps(url)}>{name}</a>)}
          </div>
        </div>
      </section>
    ),
    skills: m.skills.length ? (
      <section className="cd-section" id="skills" key="skills">
        <h2 className="cd-serif-h cd-center">Creative Superpowers</h2>
        <p className="pp-muted cd-center">Tools & disciplines I use to bring ideas to life</p>
        <div className="cd-skills-cloud">
          {m.skills.map((s, i) => {
            const col = ACCENTS[i % ACCENTS.length];
            return (
              <div className="cd-skill-bubble" key={i} style={{ borderColor: col, background: `${col}14` }}>
                <strong style={{ color: col }}>{s.name}</strong>
                <span>{s.proficiency}</span>
              </div>
            );
          })}
        </div>
      </section>
    ) : null,
    projects: m.projects.length ? (
      <section className="cd-section" id="projects" key="projects">
        <h2 className="cd-serif-h">Selected Works</h2>
        <div className="cd-masonry">
          {m.projects.map((p, i) => {
            const col = ACCENTS[i % ACCENTS.length];
            return (
              <article className="cd-work-card" key={i}>
                <div className="cd-work-media" style={{ background: `${col}22` }}>
                  <SafeImg src={p.image} alt={p.name} className="cd-work-img" />
                  {p.category && <span className="cd-cat-pill" style={{ background: col }}>{p.category}</span>}
                </div>
                <div className="cd-work-info">
                  <h3>{p.name}</h3>
                  <p className="pp-muted">{p.description}</p>
                  <div className="pp-tags">{p.tech.map((t) => <span className="cd-soft-tag" key={t}>{t}</span>)}</div>
                  <div className="cd-work-links">
                    {p.demo && <a {...extLinkProps(p.demo)} style={{ color: col }}>View Case Study ↗</a>}
                    {p.github && <a {...extLinkProps(p.github)} style={{ color: col }}>Repository</a>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    ) : null,
    experience: m.experience.length ? (
      <section className="cd-section" id="experience" key="experience">
        <h2 className="cd-serif-h">My Journey</h2>
        <div className="cd-exp-cards">
          {m.experience.map((e, i) => (
            <div className="cd-exp-card" key={i} style={{ borderTop: `5px solid ${ACCENTS[i % ACCENTS.length]}` }}>
              <span className="pp-chip-soft">{e.startDate} – {e.endDate || 'Present'}</span>
              <h3>{e.role}</h3>
              <p className="cd-company" style={{ color: ACCENTS[i % ACCENTS.length] }}>{e.company} · {e.employmentType}</p>
              {e.description && <p className="pp-muted">{e.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
    education: m.education.length ? (
      <section className="cd-section" id="education" key="education">
        <h2 className="cd-serif-h">Education</h2>
        <div className="cd-exp-cards">
          {m.education.map((ed, i) => (
            <div className="cd-exp-card" key={i}>
              <span className="pp-chip-soft">{ed.startYear} – {ed.graduationYear}</span>
              <h3>{ed.degree}</h3>
              <p className="cd-company">{ed.institution}{ed.department ? ` · ${ed.department}` : ''}</p>
              {ed.description && <p className="pp-muted">{ed.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
    certifications: (m.certifications.length || m.achievements.length) ? (
      <section className="cd-section" id="certifications" key="certifications">
        <h2 className="cd-serif-h">Recognition & Certificates</h2>
        <div className="cd-cert-row">
          {m.certifications.map((cert, i) => (
            <div className="cd-cert-pillcard" key={`c${i}`}>
              <SvgIcon name="award" size={26} style={{ color: c.themeColor }} />
              <h4>{cert.certificateName}</h4>
              <p className="pp-muted">{cert.issuingOrganization} {cert.issueDate && `· ${cert.issueDate}`}</p>
              {cert.credentialUrl && <a {...extLinkProps(cert.credentialUrl)} className="pp-inline-link" style={{ color: c.themeColor }}>Certificate ↗</a>}
            </div>
          ))}
          {m.achievements.map((a, i) => (
            <div className="cd-cert-pillcard" key={`a${i}`}>
              <SvgIcon name="award" size={26} style={{ color: c.themeColor }} />
              <h4>{a.title}</h4>
              <p className="pp-muted">{a.description}</p>
            </div>
          ))}
        </div>
      </section>
    ) : null,
    contact: (
      <section className="cd-big-cta" id="contact" key="contact" style={{ background: c.themeColor }}>
        <p className="cd-cta-kicker">Have a project in mind?</p>
        <h2 className="cd-cta-title">Let’s make magic together ✦</h2>
        <p className="cd-cta-sub">{m.contactMessage}</p>
        {m.email && <a className="cd-cta-btn" href={mailHref(m.email)}>{m.email}</a>}
      </section>
    ),
  };
  return sections.map((k) => map[k]).filter(Boolean);
}
