import React from 'react';
import { SafeImg, ProficiencyBar, extLinkProps, mailHref } from './helpers';

export default function MinimalUIUXDesigner({ m, sections, c }) {
  const map = {
    hero: (
      <section className="ux-hero" id="hero" key="hero">
        <div className="ux-avail"><span className="ux-pulse" style={{ background: c.themeColor }} /> Available for freelance & full-time roles</div>
        <SafeImg src={m.profileImage} alt={m.fullName} className="ux-portrait" />
        <h1 className="ux-h1">{m.fullName}</h1>
        <p className="ux-subtitle">{m.role}</p>
        <p className="ux-intro">{m.shortIntro}</p>
        <div className="pp-btn-row pp-center" style={{ justifyContent: 'center' }}>
          <a className="ux-btn" style={{ background: c.themeColor }} href="#projects">Explore Case Studies</a>
          {m.email && <a className="ux-btn-ghost" href={mailHref(m.email)}>Get in Touch</a>}
        </div>
      </section>
    ),
    about: (
      <section className="ux-section" id="about" key="about">
        <div className="ux-about-grid">
          <div><span className="ux-kicker">01 — About</span></div>
          <div>
            <h2 className="ux-h2">{m.summary ? m.summary.split('.')[0] + '.' : 'Designing with empathy and clarity.'}</h2>
            <p className="pp-body" style={{ marginTop: 14 }}>{m.summary || m.shortIntro}</p>
            <p className="ux-location">Based in {m.location || 'Remote'} · {m.email}</p>
          </div>
        </div>
      </section>
    ),
    skills: m.skills.length ? (
      <section className="ux-section" id="skills" key="skills">
        <div className="ux-about-grid">
          <div><span className="ux-kicker">02 — Expertise</span></div>
          <div className="ux-skills-grid">
            {m.skills.map((s, i) => (
              <div className="ux-skill" key={i}>
                <div className="ux-skill-head"><strong>{s.name}</strong><span>{s.proficiency}</span></div>
                <ProficiencyBar level={s.proficiency} color={c.themeColor} />
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    projects: m.projects.length ? (
      <section className="ux-section" id="projects" key="projects">
        <div className="ux-section-head">
          <span className="ux-kicker">03 — Selected Work</span>
          <h2 className="ux-h2">Case Studies</h2>
        </div>
        <div className="ux-cases">
          {m.projects.map((p, i) => (
            <article className={`ux-case ${i % 2 ? 'ux-reverse' : ''}`} key={i}>
              <SafeImg src={p.image} alt={p.name} className="ux-case-img" />
              <div className="ux-case-body">
                <span className="ux-case-num" style={{ color: c.themeColor }}>{String(i + 1).padStart(2, '0')} {p.category ? `/ ${p.category}` : ''}</span>
                <h3>{p.name}</h3>
                <p className="pp-muted">{p.description}</p>
                <div className="pp-tags">{p.tech.map((t) => <span className="ux-chip" key={t}>{t}</span>)}</div>
                <div className="pp-btn-row">
                  {p.demo && <a {...extLinkProps(p.demo)} className="ux-link" style={{ color: c.themeColor }}>Read Case Study →</a>}
                  {p.github && <a {...extLinkProps(p.github)} className="ux-link" style={{ color: c.themeColor }}>Prototype / Code</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    ) : null,
    experience: m.experience.length ? (
      <section className="ux-section" id="experience" key="experience">
        <div className="ux-about-grid">
          <div><span className="ux-kicker">04 — Experience</span></div>
          <div className="ux-timeline">
            {m.experience.map((e, i) => (
              <div className="ux-tl-item" key={i}>
                <div className="ux-tl-date">{e.startDate} — {e.endDate || 'Present'}</div>
                <div>
                  <h3>{e.role}</h3>
                  <p className="ux-co">{e.company} {e.employmentType ? `· ${e.employmentType}` : ''}</p>
                  {e.description && <p className="pp-muted">{e.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    education: m.education.length ? (
      <section className="ux-section" id="education" key="education">
        <div className="ux-about-grid">
          <div><span className="ux-kicker">05 — Education</span></div>
          <div className="ux-timeline">
            {m.education.map((ed, i) => (
              <div className="ux-tl-item" key={i}>
                <div className="ux-tl-date">{ed.startYear} — {ed.graduationYear}</div>
                <div>
                  <h3>{ed.degree}</h3>
                  <p className="ux-co">{ed.institution}</p>
                  {ed.description && <p className="pp-muted">{ed.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    certifications: (m.certifications.length || m.achievements.length) ? (
      <section className="ux-section" id="certifications" key="certifications">
        <div className="ux-about-grid">
          <div><span className="ux-kicker">06 — Credentials</span></div>
          <div className="ux-certs">
            {m.certifications.map((cert, i) => (
              <div className="ux-cert-item" key={`c${i}`}>
                <div><strong>{cert.certificateName}</strong><p className="pp-muted">{cert.issuingOrganization} · {cert.issueDate}</p></div>
                {cert.credentialUrl && <a {...extLinkProps(cert.credentialUrl)} style={{ color: c.themeColor }}>View ↗</a>}
              </div>
            ))}
            {m.achievements.map((a, i) => (
              <div className="ux-cert-item" key={`a${i}`}>
                <div><strong>{a.title}</strong><p className="pp-muted">{a.description}</p></div>
                <span className="pp-muted">{a.date}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    contact: (
      <section className="ux-footer-contact" id="contact" key="contact">
        <span className="ux-kicker">07 — Contact</span>
        <h2 className="ux-footer-h">Let’s design something meaningful.</h2>
        <p>{m.contactMessage}</p>
        <div className="pp-btn-row pp-center" style={{ justifyContent: 'center' }}>
          {m.email && <a className="ux-btn" style={{ background: c.themeColor }} href={mailHref(m.email)}>{m.email}</a>}
          {m.linkedin && <a className="ux-btn-ghost" {...extLinkProps(m.linkedin)}>LinkedIn</a>}
          {m.socialLinks.map(([name, url]) => <a key={name} className="ux-btn-ghost" {...extLinkProps(url)} style={{ textTransform: 'capitalize' }}>{name}</a>)}
        </div>
      </section>
    ),
  };
  return sections.map((k) => map[k]).filter(Boolean);
}
