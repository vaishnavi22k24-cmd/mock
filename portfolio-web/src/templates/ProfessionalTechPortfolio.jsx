import React from 'react';
import { SafeImg, SvgIcon, ProficiencyBar, extLinkProps, mailHref } from './helpers';

export default function ProfessionalTechPortfolio({ m, sections, c }) {
  const stats = [
    { label: 'Projects Completed', value: `${m.projects.length}+` },
    { label: 'Core Skills', value: m.skills.length },
    { label: 'Work Roles', value: m.experience.length },
    { label: 'Certifications', value: m.certifications.length },
  ];

  const map = {
    hero: (
      <section className="pt-hero" id="hero" key="hero">
        <div className="pt-hero-banner" style={{ background: `linear-gradient(120deg, ${c.themeColor}, ${c.secondaryColor})` }}>
          <div className="pt-hero-content">
            <SafeImg src={m.profileImage} alt={m.fullName} className="pt-avatar" />
            <div className="pt-hero-text">
              <span className="pt-badge">{m.category}</span>
              <h1>{m.fullName}</h1>
              <p className="pt-role">{m.role}</p>
              <p className="pt-sub">{m.shortIntro}</p>
              <div className="pp-btn-row">
                {m.email && <a className="pt-btn-white" href={mailHref(m.email)}>Contact Me</a>}
                {m.linkedin && <a className="pt-btn-glass" {...extLinkProps(m.linkedin)}>LinkedIn Profile</a>}
              </div>
            </div>
          </div>
        </div>
        <div className="pt-stats">
          {stats.map((s, i) => (
            <div className="pt-stat" key={i}>
              <strong style={{ color: c.themeColor }}>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>
    ),
    about: (
      <div className="pt-card" id="about" key="about">
        <h2 className="pt-h2">Professional Summary</h2>
        <div className="pt-rule" style={{ background: c.themeColor }} />
        <p className="pp-body">{m.summary || m.shortIntro}</p>
        <div className="pt-contact-list">
          {m.location && <div><SvgIcon name="pin" size={16} /> <span><strong>Location:</strong> {m.location}</span></div>}
          {m.email && <div><SvgIcon name="mail" size={16} /> <span><strong>Email:</strong> {m.email}</span></div>}
          {m.phone && <div><SvgIcon name="phone" size={16} /> <span><strong>Phone:</strong> {m.phone}</span></div>}
          {m.github && <div><SvgIcon name="github" size={16} /> <a {...extLinkProps(m.github)}>GitHub Profile</a></div>}
        </div>
      </div>
    ),
    skills: m.skills.length ? (
      <div className="pt-card" id="skills" key="skills">
        <h2 className="pt-h2">Technical Proficiency</h2>
        <div className="pt-rule" style={{ background: c.themeColor }} />
        <div className="pt-skill-matrix">
          {m.skills.map((s, i) => (
            <div className="pt-skill-item" key={i}>
              <div className="pt-skill-row"><strong>{s.name}</strong><span>{s.proficiency}</span></div>
              <ProficiencyBar level={s.proficiency} color={c.themeColor} />
              {s.category && <small className="pp-muted">{s.category}</small>}
            </div>
          ))}
        </div>
      </div>
    ) : null,
    projects: m.projects.length ? (
      <div className="pt-card" id="projects" key="projects">
        <h2 className="pt-h2">Key Projects</h2>
        <div className="pt-rule" style={{ background: c.themeColor }} />
        <div className="pt-projects">
          {m.projects.map((p, i) => (
            <article className="pt-proj" key={i} style={{ borderLeftColor: c.themeColor }}>
              <div className="pt-proj-top">
                <div>
                  {p.category && <span className="pt-mini-tag">{p.category}</span>}
                  <h3>{p.name}</h3>
                </div>
                <div className="pt-proj-btns">
                  {p.github && <a {...extLinkProps(p.github)} className="pt-link">Source Code</a>}
                  {p.demo && <a {...extLinkProps(p.demo)} className="pt-link solid" style={{ background: c.themeColor }}>View Live</a>}
                </div>
              </div>
              {p.image && <img src={p.image} alt={p.name} className="pt-proj-img" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
              <p className="pp-muted">{p.description}</p>
              <div className="pt-tech-row"><strong>Stack:</strong> {p.tech.join(' • ')}</div>
            </article>
          ))}
        </div>
      </div>
    ) : null,
    experience: m.experience.length ? (
      <div className="pt-card" id="experience" key="experience">
        <h2 className="pt-h2">Professional Experience</h2>
        <div className="pt-rule" style={{ background: c.themeColor }} />
        {m.experience.map((e, i) => (
          <div className="pt-exp-row" key={i}>
            <div className="pt-exp-date">{e.startDate}<br />— {e.endDate || 'Present'}</div>
            <div className="pt-exp-body">
              <h3>{e.role}</h3>
              <div className="pt-company">{e.company} {e.employmentType ? `· ${e.employmentType}` : ''}</div>
              {e.description && <p className="pp-muted">{e.description}</p>}
              {e.responsibilities && <p className="pp-muted">{e.responsibilities}</p>}
            </div>
          </div>
        ))}
      </div>
    ) : null,
    education: m.education.length ? (
      <div className="pt-card" id="education" key="education">
        <h2 className="pt-h2">Education</h2>
        <div className="pt-rule" style={{ background: c.themeColor }} />
        {m.education.map((ed, i) => (
          <div className="pt-exp-row" key={i}>
            <div className="pt-exp-date">{ed.startYear}<br />— {ed.graduationYear}</div>
            <div className="pt-exp-body">
              <h3>{ed.degree}</h3>
              <div className="pt-company">{ed.institution}{ed.department ? ` · ${ed.department}` : ''}</div>
              {ed.description && <p className="pp-muted">{ed.description}</p>}
            </div>
          </div>
        ))}
      </div>
    ) : null,
    certifications: (m.certifications.length || m.achievements.length) ? (
      <div className="pt-card" id="certifications" key="certifications">
        <h2 className="pt-h2">Certifications & Achievements</h2>
        <div className="pt-rule" style={{ background: c.themeColor }} />
        <div className="pt-cert-grid">
          {m.certifications.map((cert, i) => (
            <div className="pt-cert" key={`c${i}`}>
              <strong>{cert.certificateName}</strong>
              <span>{cert.issuingOrganization} · {cert.issueDate}</span>
              {cert.achievementDescription && <p className="pp-muted">{cert.achievementDescription}</p>}
              {cert.credentialUrl && <a {...extLinkProps(cert.credentialUrl)} className="pt-link">Verify</a>}
            </div>
          ))}
          {m.achievements.map((a, i) => (
            <div className="pt-cert" key={`a${i}`}>
              <strong>{a.title}</strong>
              <span>{a.date}</span>
              <p className="pp-muted">{a.description}</p>
            </div>
          ))}
        </div>
      </div>
    ) : null,
    contact: (
      <div className="pt-card pt-contact" id="contact" key="contact">
        <h2 className="pt-h2">Get In Touch</h2>
        <div className="pt-rule" style={{ background: c.themeColor }} />
        <p className="pp-body">{m.contactMessage}</p>
        <div className="pp-btn-row">
          {m.email && <a className="pp-btn pp-btn-primary" style={{ background: c.themeColor }} href={mailHref(m.email)}>Email Me</a>}
          {m.linkedin && <a className="pp-btn pp-btn-outline" {...extLinkProps(m.linkedin)}>Connect on LinkedIn</a>}
        </div>
      </div>
    ),
  };

  return (
    <div className="pt-layout">
      <main className="pt-main">
        {sections.map((k) => map[k]).filter(Boolean)}
      </main>
    </div>
  );
}
