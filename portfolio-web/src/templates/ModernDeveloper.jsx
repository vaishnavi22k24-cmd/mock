import React from 'react';
import { SafeImg, SvgIcon, ProficiencyBar, extLinkProps, mailHref } from './helpers';

export default function ModernDeveloper({ m, sections, c }) {
  const map = {
    hero: (
      <section className="md-hero" id="hero" key="hero">
        <div className="md-hero-inner">
          <div className="md-hero-text">
            <span className="md-eyebrow">{m.category || 'Professional Portfolio'}</span>
            <h1>{m.fullName}</h1>
            <h2 className="md-role" style={{ color: c.themeColor }}>{m.role}</h2>
            <p className="pp-lead">{m.shortIntro}</p>
            <div className="pp-btn-row">
              <a className="pp-btn pp-btn-primary" href="#contact">Let’s Talk <SvgIcon name="arrow" size={16} /></a>
              {m.projects.length > 0 && <a className="pp-btn pp-btn-outline" href="#projects">View My Work</a>}
            </div>
            <div className="pp-social-row">
              {m.github && <a {...extLinkProps(m.github)} aria-label="GitHub"><SvgIcon name="github" /></a>}
              {m.linkedin && <a {...extLinkProps(m.linkedin)} aria-label="LinkedIn"><SvgIcon name="link" /></a>}
              {m.website && <a {...extLinkProps(m.website)} aria-label="Website"><SvgIcon name="globe" /></a>}
              {m.email && <a href={mailHref(m.email)} aria-label="Email"><SvgIcon name="mail" /></a>}
            </div>
          </div>
          <div className="md-hero-visual">
            <div className="md-avatar-ring" style={{ background: `linear-gradient(135deg, ${c.themeColor}, ${c.secondaryColor})` }}>
              <SafeImg src={m.profileImage} alt={m.fullName} className="md-avatar" />
            </div>
            <div className="md-code-badge">
              <span className="md-dot" style={{ background: c.themeColor }} />
              <code>{`const role = "${m.role.split(' ')[0]}";`}</code>
            </div>
          </div>
        </div>
      </section>
    ),
    about: (
      <section className="md-section" id="about" key="about">
        <div className="md-card md-about-card">
          <div>
            <span className="md-section-kicker">About Me</span>
            <h2 className="pp-h2">Turning ideas into reality</h2>
          </div>
          <div>
            <p className="pp-body">{m.summary || m.shortIntro}</p>
            <div className="md-about-meta">
              {m.location && <span><SvgIcon name="pin" size={15} /> {m.location}</span>}
              {m.email && <span><SvgIcon name="mail" size={15} /> {m.email}</span>}
              {m.phone && <span><SvgIcon name="phone" size={15} /> {m.phone}</span>}
            </div>
          </div>
        </div>
      </section>
    ),
    skills: m.skills.length ? (
      <section className="md-section" id="skills" key="skills">
        <div className="pp-sec-head">
          <span className="md-section-kicker">What I Do</span>
          <h2 className="pp-h2">Skills & Expertise</h2>
        </div>
        <div className="md-skills-grid">
          {m.skills.map((s, i) => (
            <div className="md-skill-card" key={i}>
              <div className="md-skill-top">
                <strong>{s.name}</strong>
                <span className="pp-chip" style={{ background: `${c.themeColor}18`, color: c.themeColor }}>{s.proficiency}</span>
              </div>
              {s.category && <small className="pp-muted">{s.category}</small>}
              <ProficiencyBar level={s.proficiency} color={c.themeColor} />
            </div>
          ))}
        </div>
      </section>
    ) : null,
    projects: m.projects.length ? (
      <section className="md-section" id="projects" key="projects">
        <div className="pp-sec-head">
          <span className="md-section-kicker">Featured Work</span>
          <h2 className="pp-h2">Projects</h2>
        </div>
        <div className="md-projects-grid">
          {m.projects.map((p, i) => (
            <article className="md-project-card" key={i}>
              <SafeImg src={p.image} alt={p.name} className="md-project-img" />
              <div className="md-project-body">
                {p.category && <span className="pp-chip-soft" style={{ color: c.themeColor }}>{p.category}</span>}
                <h3>{p.name}</h3>
                <p className="pp-muted">{p.description}</p>
                <div className="pp-tags">
                  {p.tech.map((t) => <span className="pp-tag" key={t}>{t}</span>)}
                </div>
                <div className="md-project-links">
                  {p.github && <a {...extLinkProps(p.github)}><SvgIcon name="github" size={16} /> Code</a>}
                  {p.demo && <a {...extLinkProps(p.demo)} style={{ color: c.themeColor }}><SvgIcon name="ext" size={15} /> Live Demo</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    ) : null,
    experience: m.experience.length ? (
      <section className="md-section" id="experience" key="experience">
        <div className="pp-sec-head">
          <span className="md-section-kicker">Career</span>
          <h2 className="pp-h2">Experience</h2>
        </div>
        <div className="md-timeline">
          {m.experience.map((e, i) => (
            <div className="md-timeline-item" key={i}>
              <div className="md-tl-dot" style={{ background: c.themeColor }} />
              <div className="md-card">
                <div className="md-tl-head">
                  <h3>{e.role}</h3>
                  <span className="pp-chip-soft">{e.startDate} {e.endDate ? `— ${e.endDate}` : ''}</span>
                </div>
                <div className="md-tl-sub" style={{ color: c.themeColor }}>{e.company} {e.employmentType ? `· ${e.employmentType}` : ''}</div>
                {e.description && <p className="pp-muted">{e.description}</p>}
                {e.responsibilities && <p className="pp-muted">{e.responsibilities}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
    ) : null,
    education: m.education.length ? (
      <section className="md-section" id="education" key="education">
        <div className="pp-sec-head">
          <span className="md-section-kicker">Background</span>
          <h2 className="pp-h2">Education</h2>
        </div>
        <div className="md-edu-grid">
          {m.education.map((ed, i) => (
            <div className="md-card" key={i}>
              <h3>{ed.degree}{ed.department ? ` in ${ed.department}` : ''}</h3>
              <p className="md-tl-sub" style={{ color: c.themeColor }}>{ed.institution}</p>
              <small className="pp-muted">{ed.startYear} {ed.graduationYear ? `— ${ed.graduationYear}` : ''}</small>
              {ed.description && <p className="pp-muted">{ed.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
    certifications: (m.certifications.length || m.achievements.length) ? (
      <section className="md-section" id="certifications" key="certifications">
        <div className="pp-sec-head">
          <span className="md-section-kicker">Credentials</span>
          <h2 className="pp-h2">Certifications & Achievements</h2>
        </div>
        <div className="md-cert-grid">
          {m.certifications.map((cert, i) => (
            <div className="md-card md-cert-card" key={`c${i}`}>
              <div className="md-cert-icon" style={{ background: `${c.themeColor}18`, color: c.themeColor }}><SvgIcon name="award" /></div>
              <div>
                <h4>{cert.certificateName}</h4>
                <p className="pp-muted">{cert.issuingOrganization} {cert.issueDate ? `· ${cert.issueDate}` : ''}</p>
                {cert.achievementDescription && <p className="pp-muted">{cert.achievementDescription}</p>}
                {cert.credentialUrl && <a {...extLinkProps(cert.credentialUrl)} style={{ color: c.themeColor }} className="pp-inline-link">View Credential</a>}
              </div>
            </div>
          ))}
          {m.achievements.map((a, i) => (
            <div className="md-card md-cert-card" key={`a${i}`}>
              <div className="md-cert-icon" style={{ background: `${c.themeColor}18`, color: c.themeColor }}><SvgIcon name="award" /></div>
              <div>
                <h4>{a.title}</h4>
                <p className="pp-muted">{a.date}</p>
                <p className="pp-muted">{a.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    ) : null,
    contact: (
      <section className="md-section" id="contact" key="contact">
        <div className="md-contact-box" style={{ background: `linear-gradient(135deg, ${c.themeColor}, ${c.secondaryColor})` }}>
          <h2>Let’s build something amazing together</h2>
          <p>{m.contactMessage}</p>
          <div className="pp-btn-row pp-center">
            {m.email && <a className="pp-btn pp-btn-white" href={mailHref(m.email)}>{m.email}</a>}
            {m.linkedin && <a className="pp-btn pp-btn-glass" {...extLinkProps(m.linkedin)}>LinkedIn</a>}
            {m.github && <a className="pp-btn pp-btn-glass" {...extLinkProps(m.github)}>GitHub</a>}
          </div>
        </div>
      </section>
    ),
  };
  return sections.map((k) => map[k]).filter(Boolean);
}
