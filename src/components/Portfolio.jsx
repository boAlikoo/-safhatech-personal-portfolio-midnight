import { useEffect, useRef } from 'react';
import { ArrowUpRight, ExternalLink, Github, Instagram, Linkedin, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { safeUrl } from '../utils/content.js';

// Two-digit position label ("01", "02"…) used to number projects.
const number = (index) => String(index + 1).padStart(2, '0');

export function Photo({ image, lang, priority = false }) {
  return <img src={image.src} alt={image.alt[lang]} width={image.width} height={image.height}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />;
}

// Skills shown as a moving lime band. The real, readable list is the <ul>; the moving copy is
// decorative (aria-hidden) and only animates when motion is allowed.
export function SkillsBand({ skills, lang, t }) {
  const words = skills.map(skill => skill.label[lang]);
  return <section id="skills" className="skills-band" aria-labelledby="skills-title">
    <h2 id="skills-title" className="skills-label">{t.skills}</h2>
    <ul className="skills-list">{skills.map(skill => <li key={skill.id}><bdi>{skill.label[lang]}{skill.category && ' · ' + skill.category[lang]}</bdi></li>)}</ul>
    <div className="marquee" aria-hidden="true">
      {[0, 1].map(copy => <div className="marquee-track" key={copy}>
        {words.map(word => <span key={word}><bdi>{word}</bdi><i>✦</i></span>)}
      </div>)}
    </div>
  </section>;
}

export function Work({ projects, lang, t, select }) {
  return <section id="work" className="work">
    <div className="shell">
      <header className="work-head" data-reveal>
        <h2>{t.selected}</h2>
        <span className="work-count" aria-hidden="true">({String(projects.length).padStart(2, '0')})</span>
      </header>
      <ol className="work-list">
        {projects.map((project, index) => <li className="project" key={project.id} data-reveal>
          <div className="project-photo"><Photo image={project.cover} lang={lang} /></div>
          <div className="project-text">
            <span className="project-number" aria-hidden="true">{number(index)}</span>
            <p className="project-category">{project.category[lang]}</p>
            <h3><button type="button" className="project-button" onClick={() => select(project, index)}>{project.title[lang]}</button></h3>
            <p className="project-summary">{project.summary[lang]}</p>
            {!!project.skills?.length && <ul className="project-skills">{project.skills.map(skill => <li key={skill.en}><bdi>{skill[lang]}</bdi></li>)}</ul>}
            <span className="project-more" aria-hidden="true">{t.details}<span className="more-icon"><ArrowUpRight size={18} /></span></span>
          </div>
        </li>)}
      </ol>
    </div>
  </section>;
}

export function ProjectDialog({ project, index, lang, t, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      trigger?.focus({ preventScroll:true });
    };
  }, []);
  return <dialog ref={ref} className="project-dialog" aria-labelledby="project-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="dialog-content">
      <header>
        <div>
          <p className="dialog-kicker"><span aria-hidden="true">{number(index)}</span> {project.category[lang]}</p>
          <h2 id="project-title">{project.title[lang]}</h2>
        </div>
        <button type="button" className="icon-button dialog-close" onClick={close} aria-label={t.close}><X aria-hidden="true" /></button>
      </header>
      <div className="dialog-cover"><Photo image={project.cover} lang={lang} /></div>
      <div className="dialog-body">
        <div>
          {project.demo && <p className="demo-label">{t.concept}</p>}
          <p className="dialog-description">{project.description[lang]}</p>
        </div>
        {!!project.skills?.length && <ul className="dialog-skills">{project.skills.map(skill => <li key={skill.en}><bdi>{skill[lang]}</bdi></li>)}</ul>}
      </div>
      {project.images?.map(image => <Photo key={image.src} image={image} lang={lang} />)}
      <div className="actions">{[[project.liveUrl,t.live],[project.githubUrl,t.source]].map(([url,label]) =>
        safeUrl(url) && <a key={label} className="button outline" href={url} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={17} /></a>)}</div>
    </div>
  </dialog>;
}

export function Timeline({ items, lang, current }) {
  return <ol className="timeline">
    {items.map(item => <li key={item.id} data-reveal>
      <span className="timeline-date"><bdi>{item.start} — {item.end ?? current}</bdi></span>
      <div>
        <h3>{item.position ? item.position[lang] : item.degree[lang] + ' · ' + item.field[lang]}</h3>
        <p className="organization">{(item.organization ?? item.institution)[lang]}{item.location && ' · ' + item.location[lang]}</p>
        {item.description && <p>{item.description[lang]}</p>}
        {!!item.responsibilities?.length && <ul>{item.responsibilities.map(value => <li key={value.en}>{value[lang]}</li>)}</ul>}
      </div>
    </li>)}
  </ol>;
}

const contactIcons = { email:Mail, phone:Phone, whatsapp:MessageCircle, linkedin:Linkedin, github:Github, instagram:Instagram, external:ExternalLink };
export function SocialLinks({ links }) {
  return <ul className="contact-links">{links.map(({ label,url,icon }) => {
    const Icon = contactIcons[icon];
    const external = url.startsWith('https:');
    return <li key={url}><a href={url} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      <Icon size={19} aria-hidden="true" /><bdi>{label}</bdi><ArrowUpRight className="link-arrow" size={16} aria-hidden="true" /></a></li>;
  })}</ul>;
}
