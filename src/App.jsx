import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, MapPin, Menu, X } from 'lucide-react';
import { content } from './content.js';
import { Photo, ProjectDialog, SkillsBand, SocialLinks, Timeline, Work } from './components/Portfolio.jsx';
import { chronological, contactLinks, sectionEnabled, visibleProjects } from './utils/content.js';
import { useActiveSection, useReveal, useScrolled, useScrollVariables } from './utils/motion.js';
import en from './locales/en.json';
import ar from './locales/ar.json';

const { profile, settings, theme } = content;
const preferenceKey = 'safhatech:portfolio:' + profile.id + ':language';
const projects = visibleProjects(content.projects);
const experience = chronological(content.experience);
const education = chronological(content.education);
const skills = [...content.skills].sort((a,b) => a.order - b.order);
const optional = ['certifications','achievements','languages','services'];
const themeStyle = Object.fromEntries(Object.entries(theme).map(([key,value]) => ['--'+key,value]));

function startingLanguage() {
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch { /* Language remains available in this tab. */ }
  return settings.defaultLanguage;
}

function CvLink({ label }) {
  return <a className="button outline" href={profile.cv.path} download={profile.cv.filename}>{label}<ArrowDown size={17} aria-hidden="true" /></a>;
}

export default function App() {
  const [lang,setLang] = useState(startingLanguage);
  const [menu,setMenu] = useState(false);
  const [project,setProject] = useState(null);
  const [compact,setCompact] = useState(() => matchMedia("(max-width: 629px)").matches);
  const menuButton = useRef(null);
  const scrolled = useScrolled();
  const t = lang === 'ar' ? ar : en;
  const work = sectionEnabled(settings,'work',projects);
  const about = sectionEnabled(settings,'about',profile.bio);
  const hasExperience = sectionEnabled(settings,'experience',experience);
  const hasEducation = sectionEnabled(settings,'education',education);
  const hasSkills = sectionEnabled(settings,'skills',skills);
  const links = contactLinks(profile.contact,t,lang);
  const contact = settings.sections.contact !== false && (links.length > 0 || settings.demo);
  const nav = [work && 'work',about && 'about',hasExperience && 'experience',!hasExperience && hasEducation && 'education',contact && 'contact'].filter(Boolean);
  const active = useActiveSection(nav);
  const secondary = settings.secondaryAction;
  const showSecondaryCv = secondary === 'cv' && profile.cv;
  const footer = settings.copyright || nav.length > 0;
  const [lead, ...bio] = profile.bio;

  useReveal([lang, compact]);
  useScrollVariables([lang]);

  useEffect(() => {
    const media = matchMedia("(max-width: 629px)");
    const update = event => setCompact(event.matches);
    media.addEventListener("change",update);
    return () => media.removeEventListener("change",update);
  },[]);

  // The full-screen mobile menu locks page scrolling while it is open.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menu);
    return () => document.documentElement.classList.remove('menu-open');
  },[menu]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = profile.metadata.title[lang];
    const setMeta = (selector,value) => { document.querySelector(selector).content = value; };
    setMeta('meta[name="description"]',profile.metadata.description[lang]);
    setMeta('meta[property="og:title"]',profile.metadata.title[lang]);
    setMeta('meta[property="og:description"]',profile.metadata.description[lang]);
    setMeta('meta[property="og:image"]',new URL(profile.metadata.image,location.origin).href);
    document.querySelector('link[rel="icon"]').href = profile.metadata.favicon;
    try { localStorage.setItem(preferenceKey,lang); } catch { /* Keep the selection in React state. */ }
  },[lang]);

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#main">{t.skip}</a>
    <header className={'topbar' + (scrolled ? ' is-scrolled' : '') + (menu ? ' is-menu' : '')} onKeyDown={event => {
      if (event.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus(); }
    }}>
      <div className="shell topbar-inner">
        <a className="monogram" href="#home" aria-label={profile.name[lang]} onClick={() => setMenu(false)}>{profile.initials}<span>.</span></a>
        <nav id="navigation" className={menu ? 'navigation is-open' : 'navigation'} aria-label={t.open}>
          {nav.map((id, index) => <a href={'#'+id} key={id} className={active === id ? 'is-active' : undefined}
            aria-current={active === id ? 'true' : undefined} style={{ '--i': index }} onClick={() => setMenu(false)}>
            <span className="nav-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{t[id]}</a>)}
          {profile.cv && <div className="mobile-cv" style={{ '--i': nav.length }}><CvLink label={t.download} /></div>}
        </nav>
        <div className="header-actions">
          <button className="language" type="button" aria-label={t.switch} onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} dir="ltr">
            <span className={lang==='en'?'active':''}>EN</span><i aria-hidden="true">/</i><span className={lang==='ar'?'active':''}>AR</span>
          </button>
          {profile.cv && <div className="desktop-cv"><CvLink label={t.download} /></div>}
          <button ref={menuButton} type="button" className="icon-button menu-button" aria-label={menu?t.close:t.open}
            aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu?<X />:<Menu />}</button>
        </div>
      </div>
    </header>
    <main id="main" tabIndex={-1} key={lang} className="page">
      <section className="hero" id="home" aria-label={profile.name[lang]}>
        <div className="shell hero-inner">
          <div className="hero-copy">
            {profile.location && <p className="hero-meta"><span className="pulse" aria-hidden="true" /><MapPin size={16} aria-hidden="true" />{profile.location[lang]}</p>}
            <h1>
              <span className="line"><span>{profile.headline[lang]}</span></span>
              <span className="line"><strong>{profile.headlineStrong[lang]} <em>{profile.headlineAccent[lang]}</em></strong></span>
            </h1>
            <p className="hero-intro">{profile.intro[lang]}</p>
            <div className="actions hero-actions">
              {work && <a className="button primary" href="#work">{t.explore}<ArrowRight className="direction" size={20} aria-hidden="true" /></a>}
              {showSecondaryCv && <span className="hero-secondary"><CvLink label={t.download} /></span>}
              {secondary === 'contact' && contact && <a className="button outline" href="#contact">{t.contact}</a>}
            </div>
          </div>
          {profile.portrait && <div className="portrait">
            <span className="portrait-block" aria-hidden="true" />
            <div className="portrait-frame"><Photo image={profile.portrait} lang={lang} priority /></div>          </div>}
        </div>
        {work && <a className="scroll-cue" href="#work" aria-label={t.explore}><span /></a>}
      </section>
      {hasSkills && <SkillsBand skills={skills} lang={lang} t={t} />}
      {work && <Work {...{projects,lang,t}} select={(item, index) => setProject({ item, index })} />}
      {(about || hasExperience || hasEducation) && <div className="background">
        <div className="shell">
          {about && <section id="about" className="about">
            <h2 className="eyebrow" data-reveal>{t.aboutTitle}</h2>
            <div className="about-grid">
              {profile.aboutPhoto && <div className="about-photo" data-reveal><Photo image={profile.aboutPhoto} lang={lang} /></div>}
              <div>
                <p className="statement" data-reveal>{lead[lang]}</p>
                {bio.map(value => <p className="about-more" key={value.en} data-reveal>{value[lang]}</p>)}
                {!!profile.interests?.length && <p className="interests" data-reveal>{profile.interests.map(value => value[lang]).join(' · ')}</p>}
              </div>
            </div>
          </section>}
          {(hasExperience || hasEducation) && <section id={hasExperience?'experience':'education'} className="experience" data-stage>
            <details className="responsive-details" key={compact} open={!compact}>
              <summary><h2>{hasExperience && hasEducation ? t.background : hasExperience ? t.experience : t.education}</h2></summary>
              <div className="timelines">
                {hasExperience && <Timeline items={experience} lang={lang} current={t.current} />}
                {hasEducation && <Timeline items={education} lang={lang} current={t.current} />}
              </div>
            </details>
          </section>}
        </div>
      </div>}
      {optional.map(key => sectionEnabled(settings,key,content[key]) && <section className="shell optional" id={key} key={key}>
        <h2 data-reveal>{t[key]}</h2><ul>{content[key].map((item, index) => <li key={item.id} data-reveal>
          <span className="optional-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <div><h3>{item.title[lang]}</h3>{item.description && <p>{item.description[lang]}</p>}</div></li>)}</ul>
      </section>)}
      {contact && <section className="contact" id="contact">
        <div className="shell contact-inner">
          <h2 data-reveal><span>{profile.contactHeading[lang]}</span> <em>{profile.contactAccent[lang]}</em></h2>
          <div className="contact-row" data-reveal>
            <div className="contact-copy">
              {!!links.length && <><p>{profile.contactIntro[lang]}</p><a className="button primary big" href={links[0].url}>{links[0].label}<ArrowRight className="direction" size={20} /></a></>}
              {!links.length && settings.demo && <p>{t.demoContact}</p>}
            </div>
            {!!links.length && <SocialLinks links={links} />}
          </div>
        </div>
      </section>}
    </main>
    {footer && <footer className="footer">
      <div className="shell footer-inner">
        <a className="monogram" href="#home" aria-label={profile.name[lang]}>{profile.initials}<span>.</span></a>
        {settings.copyright && <p>© {new Date().getFullYear()} {profile.name[lang]}</p>}
        <nav aria-label={profile.name[lang]}>{nav.map(id => <a key={id} href={'#'+id}>{t[id]}</a>)}</nav>
      </div>
    </footer>}
    {project && <ProjectDialog project={project.item} index={project.index} lang={lang} t={t} close={() => setProject(null)} />}
  </div>;
}
