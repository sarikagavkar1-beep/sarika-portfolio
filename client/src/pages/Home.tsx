import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Github,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Moon,
  Palette,
  Send,
  Sun,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import {
  initialPortfolio,
  loadPortfolio,
  PortfolioData,
  PortfolioRecord,
  supabase,
  supabaseConfigured,
} from "../lib/portfolio";

const navItems = [
  ["About", "about"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Journey", "journey"],
  ["Contact", "contact"],
] as const;

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reduceMotion ? 0 : 0.72, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function usePortfolio() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(initialPortfolio);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    loadPortfolio()
      .then((result) => {
        if (!active) return;
        setPortfolio(result);
        setLoadError(false);
      })
      .catch(() => {
        if (!active) return;
        setPortfolio(initialPortfolio);
        setLoadError(true);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return { portfolio, loading, loadError };
}

function DisplayImage({
  src,
  title,
  onClick,
}: {
  src: string;
  title: string;
  onClick?: () => void;
}) {
  return (
    <button className="gallery-image" type="button" onClick={onClick} aria-label={`Open ${title}`}>
      <img src={src} alt={title} loading="lazy" />
      <span className="gallery-image-caption">{title}</span>
      <span className="gallery-image-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
    </button>
  );
}

function ProjectArtwork({ title }: { title: string }) {
  return (
    <div className="project-art" aria-label={`${title} project preview illustration`} role="img">
      <span className="art-sun" />
      <span className="art-field art-field-one" />
      <span className="art-field art-field-two" />
      <span className="art-stem art-stem-one" />
      <span className="art-stem art-stem-two" />
      <span className="art-tag">FIELD NOTES / 01</span>
      <span className="art-type">from<br />field to<br /><em>front door</em></span>
      <span className="art-small">FARM2HOME · MARKETPLACE</span>
    </div>
  );
}

export default function Home() {
  const { portfolio, loading, loadError } = usePortfolio();
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [lightbox, setLightbox] = useState<PortfolioRecord | null>(null);
  const [contact, setContact] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [contactStatus, setContactStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [contactError, setContactError] = useState("");

  const { profile } = portfolio;
  const groupedSkills = useMemo(() => {
    const groups = new Map<string, PortfolioRecord[]>();
    portfolio.skills.forEach((skill) => {
      const category = String(skill.data.category ?? "Other");
      groups.set(category, [...(groups.get(category) ?? []), skill]);
    });
    return [...groups.entries()];
  }, [portfolio.skills]);

  useEffect(() => {
    document.title = portfolio.settings.site_title || "Sarika Gavkar — Portfolio";
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.name = "description";
      document.head.appendChild(description);
    }
    description.content = portfolio.settings.site_description;
  }, [portfolio.settings.site_title, portfolio.settings.site_description]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setShowTop(window.scrollY > 680);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setContactError("");
    if (contact.website) return; // low-friction honeypot for obvious bots
    if (contact.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(contact.email.trim())) {
      setContactError("Please enter your name and a valid email address.");
      return;
    }
    if (contact.subject.trim().length < 2 || contact.message.trim().length < 10) {
      setContactError("Add a subject and a message of at least 10 characters.");
      return;
    }
    if (!supabase) {
      setContactError("The contact form will save messages after the Supabase project is connected. You can email Sarika directly for now.");
      return;
    }
    setContactStatus("sending");
    const { error } = await supabase.from("contact_messages").insert({
      name: contact.name.trim(),
      email: contact.email.trim(),
      subject: contact.subject.trim(),
      message: contact.message.trim(),
    });
    if (error) {
      setContactStatus("error");
      setContactError("That message could not be saved. Please try again or use the email link.");
      return;
    }
    setContactStatus("sent");
    setContact({ name: "", email: "", subject: "", message: "", website: "" });
  }

  const featured = portfolio.projects.find((project) => project.is_featured) ?? portfolio.projects[0];
  const projectExtras = portfolio.projects.filter((project) => project.id !== featured?.id);
  const education = portfolio.education[0];
  const showPersonalSections = portfolio.experience.length + portfolio.achievements.length > 0;
  const displayName = profile.full_name || "Sarika Gavkar";
  const headingLines = (profile.hero_heading || "Curious mind.\nThoughtful code.").split("\n");

  return (
    <div className="portfolio-shell">
      <div className="scroll-progress" style={{ transform: `scaleX(${scrollProgress})` }} aria-hidden="true" />
      {loadError && <div className="connection-note" role="status">Couldn’t reach Supabase, so this page is showing the supplied preview content.</div>}
      {!supabaseConfigured && <div className="preview-note"><span className="preview-note-dot" /> Preview content · connect Supabase to publish edits</div>}

      <header className="site-header">
        <a className="wordmark" href="#home" aria-label={`${displayName} home`} onClick={() => setMenuOpen(false)}>
          <span className="wordmark-mark">SG</span>
          <span className="wordmark-name">Sarika Gavkar<span>PORTFOLIO · 2026</span></span>
        </a>
        <button className="mobile-menu-button icon-button" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {navItems.map(([label, id], index) => (
            <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}><span className="nav-number">0{index + 1}</span>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-button theme-toggle" type="button" aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} onClick={toggleTheme}>
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <a className="header-connect" href="#contact">Let’s talk <ArrowUpRight size={15} /></a>
        </div>
      </header>

      <main>
        <section id="home" className="hero section-frame">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> {profile.availability || "Open to learning opportunities"}</div>
            <motion.h1
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.14 } } }}
            >
              {headingLines.map((line, index) => (
                <motion.span className={`hero-heading-line ${index === headingLines.length - 1 ? "hero-heading-accent" : ""}`} key={`${line}-${index}`} variants={{ hidden: { opacity: 0, y: 26 }, visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] } } }}>
                  {line}
                </motion.span>
              ))}
            </motion.h1>
            <p className="hero-subtitle">{profile.subtitle}</p>
            <p className="hero-intro">I’m Sarika — an Information Technology engineering student drawn to software, the web, and digital experiences that make everyday things a little easier.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">Explore my work <ArrowDownRight size={17} /></a>
              <a className="button button-secondary" href="#contact">Let’s connect <ArrowUpRight size={16} /></a>
            </div>
            {profile.resume_url && <a className="resume-link" href={profile.resume_url} target="_blank" rel="noreferrer">Download resume <ArrowDown size={15} /></a>}
            <div className="hero-bottom-note"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /></div>
          </div>
          <div className="hero-visual-wrap">
            <motion.div className="hero-portrait" initial={reduceMotion ? false : { opacity: 0, scale: 0.93, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: reduceMotion ? 0 : 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}>
              {profile.avatar_url ? <img className="profile-photo" src={profile.avatar_url} alt={`${displayName}, profile portrait`} /> : (
                <div className="monogram-portrait" aria-label="Profile image placeholder. Add a real photograph from the admin dashboard.">
                  <span className="portrait-orbit orbit-one" /><span className="portrait-orbit orbit-two" />
                  <span className="portrait-star portrait-star-one">✳</span><span className="portrait-star portrait-star-two">✳</span>
                  <span className="monogram">SG</span>
                  <span className="portrait-caption">A WORK IN<br />PROGRESS</span>
                  <span className="portrait-vertical">MUMBAI · INDIA</span>
                </div>
              )}
            </motion.div>
            <span className="hero-side-label">A LITTLE ABOUT ME / 01</span>
            <div className="hero-seal"><span>LEARNING<br />BY MAKING</span><Code2 size={18} /></div>
            <span className="hero-deco hero-deco-a" aria-hidden="true">✳</span>
            <span className="hero-deco hero-deco-b" aria-hidden="true">✳</span>
          </div>
        </section>

        <div className="ticker" aria-label="Building, learning, creating, improving">
          <div className="ticker-track"><span>BUILDING <i>✳</i> LEARNING <i>✳</i> CREATING <i>✳</i> IMPROVING <i>✳</i> </span><span aria-hidden="true">BUILDING <i>✳</i> LEARNING <i>✳</i> CREATING <i>✳</i> IMPROVING <i>✳</i> </span></div>
        </div>

        <section id="about" className="section about-section section-frame">
          <Reveal className="section-label"><span>01 / ABOUT ME</span><span className="label-rule" /></Reveal>
          <div className="about-grid">
            <Reveal className="about-heading-wrap">
              <p className="small-caps">A LITTLE CONTEXT</p>
              <h2 className="section-title">Curious by nature.<br /><em>Learning by doing.</em></h2>
              <div className="about-mark">“</div>
            </Reveal>
            <Reveal className="about-copy" delay={0.08}>
              <p className="about-bio">{profile.bio}</p>
              <div className="about-facts">
                <div className="fact-card"><GraduationCap size={18} /><span>STUDYING</span><strong>{education?.data.branch as string || "Information Technology"}</strong></div>
                <div className="fact-card"><Palette size={18} /><span>EXPLORING</span><strong>Web · UI/UX · Software</strong></div>
                <div className="fact-card"><Code2 size={18} /><span>CURRENTLY LEARNING</span><strong>{profile.current_learning || "Java · Problem solving"}</strong></div>
              </div>
            </Reveal>
          </div>
          <div className="about-footnote"><MapPin size={14} /> {profile.location} <span className="footnote-divider" /> Growing through curiosity, one project at a time.</div>
        </section>

        <section id="skills" className="section skills-section">
          <div className="stripe-band" aria-hidden="true" />
          <div className="section-frame skills-inner">
            <Reveal className="section-label"><span>02 / SKILLS</span><span className="label-rule" /></Reveal>
            <div className="skills-heading-row">
              <Reveal><p className="small-caps">TOOLS I’M GETTING TO KNOW</p><h2 className="section-title">A growing<br /><em>toolkit.</em></h2></Reveal>
              <Reveal delay={0.08} className="skills-side-note"><span className="side-note-star">✳</span><p>Skills in progress, built through practice. No percentages — just honest learning.</p></Reveal>
            </div>
            <div className="skills-groups">
              {groupedSkills.map(([category, skills], groupIndex) => (
                <Reveal key={category} className="skill-group" delay={groupIndex * 0.05}>
                  <div className="skill-group-head"><span>0{groupIndex + 1}</span><h3>{category}</h3><span className="skill-group-count">{String(skills.length).padStart(2, "0")}</span></div>
                  <div className="skill-chips">{skills.map((skill) => <span className={`skill-chip ${skill.data.currently_learning ? "is-learning" : ""}`} key={skill.id}>{skill.title}{skill.data.currently_learning ? <i>LEARNING</i> : null}</span>)}</div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="section projects-section section-frame">
          <Reveal className="section-label"><span>03 / SELECTED WORK</span><span className="label-rule" /></Reveal>
          <div className="projects-heading-row">
            <Reveal><p className="small-caps">THOUGHTS, MADE TANGIBLE</p><h2 className="section-title">Projects with<br /><em>a point of view.</em></h2></Reveal>
            <Reveal delay={0.1} className="project-index-note"><span>01</span><p>Learning by building, one useful idea at a time.</p></Reveal>
          </div>
          {featured && <Reveal className="featured-project">
            <a className="project-art-link" href={String(featured.data.live_url || "#projects")} target={featured.data.live_url ? "_blank" : undefined} rel="noreferrer" aria-label={`Open ${featured.title} project`}>
              {String(featured.data.thumbnail_url || "") ? <img src={String(featured.data.thumbnail_url)} alt={`${featured.title} project`} loading="lazy" /> : <ProjectArtwork title={featured.title} />}
              <span className="project-art-label">FEATURED PROJECT · 01</span>
              <span className="project-open"><ArrowUpRight size={19} /></span>
            </a>
            <div className="featured-project-details">
              <div className="project-category">{String(featured.data.category || "Student project")} <span>·</span> {String(featured.data.status || "Project")}</div>
              <h3>{featured.title}</h3>
              <p>{String(featured.data.description || "A project shaped by curiosity and practical problem-solving.")}</p>
              {Array.isArray(featured.data.technologies) && featured.data.technologies.length > 0 && <div className="project-tags">{(featured.data.technologies as string[]).map((tech) => <span key={tech}>{tech}</span>)}</div>}
              <div className="project-links">
                {Boolean(featured.data.live_url) && <a href={String(featured.data.live_url)} target="_blank" rel="noreferrer">View live project <ExternalLink size={15} /></a>}
                {Boolean(featured.data.github_url) && <a href={String(featured.data.github_url)} target="_blank" rel="noreferrer"><Github size={15} /> Source code</a>}
              </div>
            </div>
          </Reveal>}
          {projectExtras.length > 0 && <div className="project-extra-grid">{projectExtras.map((project, index) => <Reveal key={project.id} delay={index * 0.07}><article className="project-mini-card"><span className="small-caps">PROJECT / {String(index + 2).padStart(2, "0")}</span><h3>{project.title}</h3><p>{String(project.data.description || "")}</p>{Boolean(project.data.live_url) && <a href={String(project.data.live_url)} target="_blank" rel="noreferrer">Take a look <ArrowUpRight size={14} /></a>}</article></Reveal>)}</div>}
          {!featured && <p className="quiet-empty">New projects are taking shape. Check back soon.</p>}
        </section>

        <section id="journey" className="section journey-section">
          <div className="section-frame">
            <Reveal className="section-label"><span>04 / THE JOURNEY</span><span className="label-rule" /></Reveal>
            <div className="journey-grid">
              <Reveal><p className="small-caps">A FOUNDATION TO BUILD ON</p><h2 className="section-title">Learning<br /><em>in progress.</em></h2><p className="journey-intro">A student of technology, and of the many ways it can help people do more.</p></Reveal>
              <div className="journey-timeline">
                {portfolio.education.map((item, index) => <Reveal className="timeline-item" key={item.id} delay={index * 0.1}><span className="timeline-dot" /><span className="timeline-date">{String(item.data.duration || "EDUCATION")}</span><h3>{item.title}</h3><p>{String(item.data.branch || "")}</p><span className="timeline-place">{String(item.data.college || "")}</span>{Boolean(item.data.current_status) && <span className="timeline-status">{String(item.data.current_status)}</span>}</Reveal>)}
                {portfolio.certifications.length > 0 && <Reveal className="certifications-block" delay={0.08}><div className="certifications-head"><span className="small-caps">CERTIFICATES & COURSES</span><span className="cert-rule" /></div>{portfolio.certifications.map((certificate, index) => <div className="certificate-row" key={certificate.id}><span className="certificate-number">0{index + 1}</span><div><strong>{certificate.title}</strong><span>{String(certificate.data.issuer || "")}</span></div><time>{String(certificate.data.issued_at || "")}</time></div>)}</Reveal>}
              </div>
            </div>
          </div>
        </section>

        {showPersonalSections && <section className="section beyond-section section-frame">
          <Reveal className="section-label"><span>05 / BEYOND THE CLASSROOM</span><span className="label-rule" /></Reveal>
          <h2 className="section-title">Small steps.<br /><em>Real momentum.</em></h2>
          <div className="beyond-grid">{portfolio.experience.map((item) => <article key={item.id} className="beyond-card"><span>{String(item.data.kind || "EXPERIENCE")}</span><h3>{item.title}</h3><p>{String(item.data.description || "")}</p><small>{String(item.data.organization || "")} · {String(item.data.date || "")}</small></article>)}{portfolio.achievements.map((item) => <article key={item.id} className="beyond-card"><span>ACHIEVEMENT</span><h3>{item.title}</h3><p>{String(item.data.description || "")}</p><small>{String(item.data.organization || "")} · {String(item.data.date || "")}</small></article>)}</div>
        </section>}

        {portfolio.gallery_images.length > 0 && <section id="gallery" className="section gallery-section section-frame">
          <Reveal className="section-label"><span>06 / PERSONAL GALLERY</span><span className="label-rule" /></Reveal>
          <div className="gallery-heading"><h2 className="section-title">A few frames<br /><em>from the journey.</em></h2><p>Little moments, collected along the way.</p></div>
          <div className="gallery-grid">{portfolio.gallery_images.map((image, index) => <Reveal key={image.id} className={index % 3 === 0 ? "gallery-tall" : ""} delay={index * 0.04}><DisplayImage src={String(image.data.image_url || "")} title={image.title} onClick={() => setLightbox(image)} /></Reveal>)}</div>
        </section>}

        <section id="contact" className="section contact-section">
          <div className="section-frame contact-inner">
            <Reveal className="section-label"><span>07 / SAY HELLO</span><span className="label-rule" /></Reveal>
            <div className="contact-grid">
              <div className="contact-copy"><Reveal><p className="small-caps">GOOD IDEAS START WITH A CONVERSATION</p><h2 className="contact-title">Let’s make<br /><em>something meaningful.</em></h2><p className="contact-intro">Interested in a project, an opportunity, or just want to talk tech? I’d be happy to hear from you.</p></Reveal>
                <Reveal className="contact-details" delay={0.08}><a href={`mailto:${profile.email}`}><Mail size={17} />{profile.email}<ArrowUpRight size={14} /></a>{profile.phone_visible && <a href={`tel:${profile.phone}`}><span className="phone-dot" />{profile.phone}<ArrowUpRight size={14} /></a>}<span><MapPin size={17} />{profile.location}</span><div className="social-links">{profile.github_url && <a href={profile.github_url} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18} /></a>}{profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>}<a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={18} /></a></div></Reveal>
              </div>
              <Reveal className="contact-form-wrap" delay={0.12}>
                <div className="form-intro"><span>01 — 04</span><p>Write a note<br /><em>and I’ll get back to you.</em></p></div>
                {contactStatus === "sent" ? <div className="form-success" role="status"><span><Check size={24} /></span><h3>Message received.</h3><p>Thanks for getting in touch. Your note is safely in the inbox.</p><button className="text-button" type="button" onClick={() => setContactStatus("idle")}>Send another message <ArrowRight size={14} /></button></div> : <form className="contact-form" onSubmit={submitContact}>
                  <label>Your name<input autoComplete="name" required minLength={2} maxLength={100} value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} placeholder="Name" /></label>
                  <label>Email address<input autoComplete="email" required type="email" maxLength={254} value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} placeholder="you@example.com" /></label>
                  <label>Subject<input required minLength={2} maxLength={160} value={contact.subject} onChange={(event) => setContact({ ...contact, subject: event.target.value })} placeholder="What’s on your mind?" /></label>
                  <label>Message<textarea required minLength={10} maxLength={5000} rows={3} value={contact.message} onChange={(event) => setContact({ ...contact, message: event.target.value })} placeholder="A little more about it…" /></label>
                  <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={contact.website} onChange={(event) => setContact({ ...contact, website: event.target.value })} /></label>
                  {contactError && <p className="form-error" role="alert">{contactError}</p>}
                  <button className="button button-primary form-submit" type="submit" disabled={contactStatus === "sending"}>{contactStatus === "sending" ? "Sending…" : "Send message"}<Send size={15} /></button>
                </form>}
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer section-frame">
        <a className="footer-mark" href="#home">SG</a>
        <p>{portfolio.settings.footer_text}</p>
        <div className="footer-links"><a href="#about">About</a><a href="#projects">Work</a><a href="#contact">Contact</a><a href="/admin">Admin</a></div>
        <span className="footer-year">© {new Date().getFullYear()} {displayName}</span>
      </footer>

      <AnimatePresence>{lightbox && <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label={lightbox.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}><button className="lightbox-close icon-button" type="button" aria-label="Close image" onClick={() => setLightbox(null)}><X /></button><motion.img src={String(lightbox.data.image_url || "")} alt={lightbox.title} initial={{ scale: 0.96 }} animate={{ scale: 1 }} onClick={(event) => event.stopPropagation()} /><p>{lightbox.title}{lightbox.data.description ? ` — ${String(lightbox.data.description)}` : ""}</p></motion.div>}</AnimatePresence>
      <AnimatePresence>{showTop && <motion.button className="back-to-top icon-button" type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" })} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><ArrowUp size={17} /></motion.button>}</AnimatePresence>
      {loading && <span className="sr-only" role="status">Loading portfolio content</span>}
    </div>
  );
}
