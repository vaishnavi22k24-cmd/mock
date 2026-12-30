import React from 'react';
import { SvgIcon, ProficiencyBar, extLinkProps, mailHref } from './helpers';

export default function DarkCodePortfolio({ m, sections, c }) {
  const block = (id, cmd, title, content) => (
    <section className="dc-section" id={id} key={id}>
      <div className="dc-cmd"><span className="dc-green">~$</span> <span>{cmd}</span></div>
      {title && <h2 className="dc-h2">{title}</h2>}
      {content}
    </section>
  );

  const map = {
    hero: (
      <section className="dc-hero" id="hero" key="hero">
        <div className="dc-terminal">
          <div className="dc-term-bar">
            <span className="dc-tdot" style={{ background: '#F87171' }} />
            <span className="dc-tdot" style={{ background: '#FBBF24' }} />
            <span className="dc-tdot" style={{ background: '#34D399' }} />
            <span className="dc-term-file">~/portfolio/{m.firstName.toLowerCase()}.js</span>
          </div>
          <div className="dc-term-body">
            <p className="dc-line"><span className="dc-purple">const</span> <span className="dc-cyan">developer</span> = {'{'}</p>
            <p className="dc-line pl">name: <span className="dc-green">"{m.fullName}"</span>,</p>
            <p className="dc-line pl">role: <span className="dc-green">"{m.role}"</span>,</p>
            <p className="dc-line pl">focus: <span className="dc-green">"{m.category}"</span>,</p>
            {m.location && <p className="dc-line pl">location: <span className="dc-green">"{m.location}"</span>,</p>}
            <p className="dc-line">{'}'};</p>
            <p className="dc-line dc-out">{'// '}{m.shortIntro}</p>
            <div className="dc-prompt-row">
              <span className="dc-green">➜</span> <span className="dc-cyan">~</span>
              <span className="dc-cursor" />
            </div>
            <div className="pp-btn-row" style={{ marginTop: 26 }}>
              <a className="dc-btn" href="#projects">./view-projects</a>
              {m.email && <a className="dc-btn-outline" href={mailHref(m.email)}>./contact.sh</a>}
            </div>
          </div>
        </div>
        <div className="dc-hero-links">
          {m.github && <a {...extLinkProps(m.github)}><SvgIcon name="github" size={18} /> github</a>}
          {m.linkedin && <a {...extLinkProps(m.linkedin)}><SvgIcon name="link" size={16} /> linkedin</a>}
          {m.email && <a href={mailHref(m.email)}><SvgIcon name="mail" size={16} /> {m.email}</a>}
        </div>
      </section>
    ),
    about: block('about', 'cat about.md', 'About Me', (
      <div className="dc-card dc-about">
        <div className="dc-bracket">/**</div>
        <p className="pp-body">{m.summary || m.shortIntro}</p>
        <div className="dc-bracket">*/</div>
      </div>
    )),
    skills: m.skills.length ? block('skills', 'ls -la ./skills', 'Tech Stack', (
      <div className="dc-skills">
        {m.skills.map((s, i) => (
          <div className="dc-skill" key={i}>
            <div className="dc-skill-head"><span>{s.name}</span><code>{s.proficiency}</code></div>
            <ProficiencyBar level={s.proficiency} color={c.themeColor} />
          </div>
        ))}
      </div>
    )) : null,
    projects: m.projects.length ? block('projects', 'git log --oneline --graph ./projects', 'Projects', (
      <div className="dc-grid">
        {m.projects.map((p, i) => (
          <article className="dc-proj" key={i}>
            <div className="dc-proj-tab"><SvgIcon name="code" size={14} /> <span>{(p.name || 'project').toLowerCase().replace(/\s+/g, '-')}.tsx</span></div>
            {p.image && <img src={p.image} alt={p.name} className="dc-proj-img" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            <div className="dc-proj-body">
              <h3>{p.name}</h3>
              <p className="pp-muted">{p.description}</p>
              <div className="pp-tags">{p.tech.map((t) => <span className="dc-tag" key={t}>{t}</span>)}</div>
              <div className="dc-proj-links">
                {p.github && <a {...extLinkProps(p.github)}><SvgIcon name="github" size={15} /> repo</a>}
                {p.demo && <a {...extLinkProps(p.demo)}>↗ live-demo</a>}
              </div>
            </div>
          </article>
        ))}
      </div>
    )) : null,
    experience: m.experience.length ? block('experience', './career.sh --log', 'Work Experience', (
      <div className="dc-exp">
        {m.experience.map((e, i) => (
          <div className="dc-exp-item" key={i}>
            <div className="dc-exp-marker" />
            <div className="dc-card">
              <code className="dc-cyan">{e.startDate} → {e.endDate || 'Present'} [{e.employmentType}]</code>
              <h3>{e.role}</h3>
              <p className="dc-purple">{e.company}</p>
              {e.description && <p className="pp-muted">{e.description}</p>}
              {e.responsibilities && <p className="pp-muted">{e.responsibilities}</p>}
            </div>
          </div>
        ))}
      </div>
    )) : null,
    education: m.education.length ? block('education', 'cat education.json', 'Education', (
      <div className="dc-grid">
        {m.education.map((ed, i) => (
          <div className="dc-card" key={i}>
            <code className="dc-cyan">{ed.startYear} – {ed.graduationYear}</code>
            <h3>{ed.degree}</h3>
            <p className="dc-purple">{ed.institution}{ed.department ? ` · ${ed.department}` : ''}</p>
            {ed.description && <p className="pp-muted">{ed.description}</p>}
          </div>
        ))}
      </div>
    )) : null,
    certifications: (m.certifications.length || m.achievements.length) ? block('certifications', 'openssl verify ./certs', 'Certifications & Achievements', (
      <div className="dc-grid">
        {m.certifications.map((cert, i) => (
          <div className="dc-card" key={`c${i}`}>
            <code className="dc-green">✓ VERIFIED</code>
            <h3>{cert.certificateName}</h3>
            <p className="pp-muted">{cert.issuingOrganization} · {cert.issueDate}</p>
            {cert.achievementDescription && <p className="pp-muted">{cert.achievementDescription}</p>}
            {cert.credentialUrl && <a className="dc-link" {...extLinkProps(cert.credentialUrl)}>verify-credential ↗</a>}
          </div>
        ))}
        {m.achievements.map((a, i) => (
          <div className="dc-card" key={`a${i}`}>
            <code className="dc-green">★ AWARD</code>
            <h3>{a.title}</h3>
            <p className="pp-muted">{a.description}</p>
          </div>
        ))}
      </div>
    )) : null,
    contact: block('contact', './connect --now', 'Let’s Connect', (
      <div className="dc-card dc-contact">
        <p className="pp-body">{m.contactMessage}</p>
        <div className="pp-btn-row">
          {m.email && <a className="dc-btn" href={mailHref(m.email)}>{m.email}</a>}
          {m.github && <a className="dc-btn-outline" {...extLinkProps(m.github)}>GitHub</a>}
          {m.linkedin && <a className="dc-btn-outline" {...extLinkProps(m.linkedin)}>LinkedIn</a>}
        </div>
      </div>
    )),
  };
  return sections.map((k) => map[k]).filter(Boolean);
}
