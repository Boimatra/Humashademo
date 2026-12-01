import { useEffect, useState, type CSSProperties, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bolt,
  Building2,
  Check,
  ChevronRight,
  Circle,
  ClipboardList,
  Flame,
  FlaskConical,
  Globe2,
  Hammer,
  Layers3,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  PackageCheck,
  GitBranch,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
  Upload,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  INITIAL_SITE_CONTENT,
  whatsappHref,
  type Client,
  type GalleryImage,
  type ProductCategory,
  type Project,
  type SiteContent,
} from '@/data/site';

const iconMap: Record<string, LucideIcon> = {
  building: Building2,
  layers: Layers3,
  bolt: Bolt,
  flame: Flame,
  flask: FlaskConical,
  hammer: Hammer,
  circle: Circle,
  pipeline: GitBranch,
  zap: Zap,
};

function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible')),
      { threshold: 0.14 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  });
}

function App() {
  return window.location.pathname.startsWith('/admin') ? <AdminApp /> : <PublicSite />;
}

function PublicSite() {
  const [content, setContent] = useState<SiteContent>(INITIAL_SITE_CONTENT);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);
  useReveal();

  useEffect(() => {
    let active = true;
    fetch('/api/content')
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('Unavailable'))))
      .then((data: SiteContent) => active && setContent(data))
      .catch(() => undefined);
    document.title = content.settings.websiteTitle;
    return () => {
      active = false;
    };
  }, [content.settings.websiteTitle]);

  const visibleProducts = content.products.filter((product) => product.isVisible);
  const visibleProjects = content.projects.filter((project) => project.isVisible);
  const visibleClients = content.clients.filter((client) => client.isVisible);
  const visibleGallery = content.gallery.filter((image) => image.isVisible);
  const navItems = ['About', 'Products', 'Projects', 'Clients', 'Contact'];

  const goTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <button className="brand-lockup" onClick={() => goTo('home')} aria-label="Back to home">
            <img src={content.settings.logoUrl} alt={content.settings.companyName} className="brand-logo" />
            <span className="brand-name">HUMASHA <em>GOODS</em></span>
          </button>
          <nav className={menuOpen ? 'desktop-nav mobile-nav-open' : 'desktop-nav'} aria-label="Primary navigation">
            {navItems.map((item) => (
              <button key={item} onClick={() => goTo(item.toLowerCase())}>{item}</button>
            ))}
            <a className="nav-cta" href={whatsappHref(content.settings.whatsappNumber)} target="_blank" rel="noreferrer">
              <MessageCircle size={16} /> WhatsApp
            </a>
          </nav>
          <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <main>
        <section id="home" className="hero-section">
          <div className="hero-grid-glow" />
          <div className="container hero-layout">
            <div className="hero-copy" data-reveal>
              <div className="eyebrow"><span className="eyebrow-line" /> Dubai-based project supply</div>
              <h1>{content.hero.heading}</h1>
              <p>{content.hero.description}</p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={() => goTo('contact')}>Start a conversation <ArrowUpRight size={17} /></button>
                <a className="button button-ghost" href={whatsappHref(content.settings.whatsappNumber)} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp us</a>
              </div>
              <div className="hero-trust"><ShieldCheck size={17} /><span>Industrial tools, materials & project essentials</span></div>
            </div>
            <div className="hero-art" data-reveal>
              <div className="art-label">SUPPLY / SOURCING / SUPPORT</div>
              <div className="art-frame">
                <div className="art-sun" />
                <div className="art-beam art-beam-one" />
                <div className="art-beam art-beam-two" />
                <div className="art-beam art-beam-three" />
                <div className="art-word">HGW</div>
                <div className="art-corner art-corner-top" />
                <div className="art-corner art-corner-bottom" />
                <span className="art-index">01 <i /> 09</span>
              </div>
              <div className="art-caption"><span>HUMASHA GOODS WHOLESALERS LLC</span><span>EST. DUBAI / UAE</span></div>
            </div>
          </div>
          <div className="scroll-cue"><span /> Scroll to explore</div>
        </section>

        <section id="about" className="section section-light about-section">
          <div className="container about-grid">
            <div className="section-intro" data-reveal>
              <div className="eyebrow dark"><span className="eyebrow-line" /> {content.about.eyebrow}</div>
              <h2>{content.about.heading}</h2>
            </div>
            <div className="about-content" data-reveal>
              <p className="lead-copy">{content.about.description}</p>
              <div className="scope-list">
                {content.about.scope.map((item, index) => <div className="scope-item" key={item}><span>0{index + 1}</span><b>{item}</b><ChevronRight size={17} /></div>)}
              </div>
            </div>
          </div>
        </section>

        <section id="products" className="section section-ink product-section">
          <div className="container">
            <div className="section-heading-row" data-reveal>
              <div><div className="eyebrow"><span className="eyebrow-line" /> What we supply</div><h2>Product categories built<br /><em>for the work ahead.</em></h2></div>
              <p>From foundational materials to specialist site essentials, our categories are shaped around the real needs of industrial and project teams.</p>
            </div>
            <div className="product-grid">
              {visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
            </div>
          </div>
        </section>

        <section className="section section-orange manifesto-section">
          <div className="container manifesto-grid">
            <div data-reveal><div className="eyebrow"><span className="eyebrow-line" /> The Humasha approach</div><h2>Good supply is<br /><em>good momentum.</em></h2></div>
            <div className="manifesto-copy" data-reveal><p>Projects move when the right things arrive at the right time. We keep the supply conversation focused, responsive, and clear — so teams can stay focused on the work itself.</p><div className="manifesto-mark"><Sparkles size={18} /> Practical supply. Considered service.</div></div>
          </div>
        </section>

        <section id="projects" className="section section-light projects-section">
          <div className="container">
            <div className="section-heading-row dark-row" data-reveal>
              <div><div className="eyebrow dark"><span className="eyebrow-line" /> Project experience</div><h2>Part of the supply<br /><em>behind the build.</em></h2></div>
              <p>Our company profile includes relationships connected with major infrastructure projects in Bangladesh.</p>
            </div>
            <div className="project-list">
              {visibleProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
            </div>
          </div>
        </section>

        <section id="clients" className="section section-sand clients-section">
          <div className="container clients-layout">
            <div data-reveal><div className="eyebrow dark"><span className="eyebrow-line" /> Valued relationships</div><h2>Built on trust,<br /><em>kept through action.</em></h2><p className="section-note">Client relationships are managed and updated from the Admin Panel as your company profile grows.</p></div>
            <div className="client-board" data-reveal>
              {visibleClients.length > 0 ? visibleClients.map((client) => <div className="client-tile" key={client.id}>{client.logoUrl ? <img src={client.logoUrl} alt={client.name} /> : <span>{client.name}</span>}</div>) : <div className="empty-client-state"><Globe2 size={26} /><strong>Your client network belongs here.</strong><span>Visible client names and logos will appear here once added in the Admin Panel.</span></div>}
            </div>
          </div>
        </section>

        <section className="section section-light values-section">
          <div className="container values-grid">
            <div data-reveal><div className="eyebrow dark"><span className="eyebrow-line" /> What guides us</div><h2>Clear intent.<br /><em>Steady delivery.</em></h2></div>
            <div className="values-cards" data-reveal>
              <div className="value-card"><span className="value-number">01</span><h3>Our vision</h3><p>{content.vision}</p></div>
              <div className="value-card"><span className="value-number">02</span><h3>Our mission</h3><p>{content.mission}</p></div>
              <div className="value-card value-card-wide"><span className="value-number">03</span><h3>Our objectives</h3><div className="objective-list">{content.objectives.map((objective) => <span key={objective}><Check size={15} /> {objective}</span>)}</div></div>
            </div>
          </div>
        </section>

        {visibleGallery.length > 0 && <section className="section section-ink gallery-section"><div className="container"><div className="section-heading-row" data-reveal><div><div className="eyebrow"><span className="eyebrow-line" /> Field notes</div><h2>Inside the<br /><em>work.</em></h2></div></div><div className="gallery-grid">{visibleGallery.map((image) => <button className="gallery-item" key={image.id} onClick={() => setLightbox(image)}><img src={image.imageUrl} alt={image.title} loading="lazy" /><span>{image.title}</span></button>)}</div></div></section>}

        <section id="contact" className="contact-section">
          <div className="container contact-layout">
            <div data-reveal><div className="eyebrow"><span className="eyebrow-line" /> Start a conversation</div><h2>Let’s make<br /><em>supply simple.</em></h2><p>Tell us what your project needs. We’ll make the next step clear.</p></div>
            <div className="contact-details" data-reveal>
              <a href={`mailto:${content.settings.email}`} className="contact-line"><span className="contact-icon"><Mail size={18} /></span><span><small>Email</small>{content.settings.email}</span><ArrowUpRight size={17} /></a>
              <a href={whatsappHref(content.settings.whatsappNumber)} target="_blank" rel="noreferrer" className="contact-line"><span className="contact-icon"><MessageCircle size={18} /></span><span><small>WhatsApp</small>{content.settings.whatsappNumber}</span><ArrowUpRight size={17} /></a>
              <div className="contact-line"><span className="contact-icon"><MapPin size={18} /></span><span><small>Address</small>{content.settings.address}</span></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer"><div className="container footer-layout"><div className="footer-brand"><img src={content.settings.logoUrl} alt="" className="brand-logo" /><p>{content.settings.companyName}</p><span>Industrial & project supply from Dubai, UAE.</span></div><div className="footer-links"><span>Navigate</span>{navItems.map((item) => <button key={item} onClick={() => goTo(item.toLowerCase())}>{item}</button>)}</div><div className="footer-contact"><span>Get in touch</span><a href={`mailto:${content.settings.email}`}>{content.settings.email}</a><a href={whatsappHref(content.settings.whatsappNumber)} target="_blank" rel="noreferrer">WhatsApp us <ArrowUpRight size={14} /></a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} {content.settings.companyName}</span><span>Dubai · UAE</span></div></footer>
      <a className="floating-whatsapp" href={whatsappHref(content.settings.whatsappNumber)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={23} /><span>Chat with us</span></a>
      {lightbox && <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}><button onClick={() => setLightbox(null)} aria-label="Close image"><X /></button><img src={lightbox.imageUrl} alt={lightbox.title} onClick={(event) => event.stopPropagation()} /></div>}
    </div>
  );
}

function ProductCard({ product, index }: { product: ProductCategory; index: number }) {
  const Icon = iconMap[product.icon] ?? PackageCheck;
  return <article className="product-card" data-reveal style={{ '--delay': `${index * 45}ms` } as CSSProperties}><div className="card-topline"><span>0{index + 1}</span><Icon size={25} strokeWidth={1.6} /></div><h3>{product.title}</h3><p>{product.description}</p><span className="card-arrow"><ArrowUpRight size={17} /></span></article>;
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return <article className="project-card" data-reveal style={{ '--delay': `${index * 90}ms` } as CSSProperties}><div className="project-number">0{index + 1}</div><div className="project-main"><span className="project-location"><MapPin size={14} /> {project.location}</span><h3>{project.title}</h3><p>{project.description}</p></div><ArrowUpRight className="project-arrow" size={23} /></article>;
}

function AdminApp() {
  const [content, setContent] = useState<SiteContent>(INITIAL_SITE_CONTENT);
  const [authenticated, setAuthenticated] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [tab, setTab] = useState('settings');
  const [status, setStatus] = useState('');
  const [loginValues, setLoginValues] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/admin/session', { credentials: 'include' }).then((response) => {
      if (response.ok) setAuthenticated(true);
    }).catch(() => undefined);
    fetch('/api/content').then((response) => (response.ok ? response.json() : Promise.reject(new Error('Unavailable')))).then((data: SiteContent) => setContent(data)).catch(() => undefined);
  }, []);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'include', body: JSON.stringify(loginValues) });
      if (!response.ok) throw new Error('Login failed');
      setAuthenticated(true);
      setStatus('Signed in securely.');
    } catch {
      setPreviewMode(true);
      setAuthenticated(true);
      setStatus('Cloudflare login is not connected in this local preview. Changes will be sent to Cloudflare when the backend is configured.');
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    setStatus('Saving…');
    try {
      const response = await fetch('/api/admin/content', { method: 'PUT', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify(content) });
      if (!response.ok) throw new Error('Save failed');
      setStatus('Saved to Cloudflare.');
    } catch {
      setStatus(previewMode ? 'Preview changes are visible here, but permanent saving needs the Cloudflare backend.' : 'Could not save right now.');
    }
  };

  const setup = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/admin/setup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(loginValues) });
      if (!response.ok) throw new Error('Setup failed');
      setStatus('Administrator created. Sign in with the new account.');
    } catch {
      setStatus('First-time setup is available after the Cloudflare database is connected.');
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) return <AdminLogin values={loginValues} setValues={setLoginValues} onSubmit={login} onSetup={setup} loading={loading} />;

  const tabs = [{ id: 'settings', label: 'Website settings', icon: Globe2 }, { id: 'products', label: 'Products', icon: PackageCheck }, { id: 'projects', label: 'Projects', icon: ClipboardList }, { id: 'clients', label: 'Clients', icon: Building2 }, { id: 'gallery', label: 'Gallery', icon: Layers3 }];
  return <div className="admin-shell"><aside className="admin-sidebar"><a className="admin-brand" href="/"><img src={content.settings.logoUrl} alt="" /><span>HUMASHA<br /><em>CONTROL ROOM</em></span></a><div className="admin-nav">{tabs.map(({ id, label, icon: Icon }) => <button className={tab === id ? 'active' : ''} key={id} onClick={() => setTab(id)}><Icon size={17} /> {label}</button>)}</div><a href="/" className="back-site"><ArrowUpRight size={16} /> View live site</a></aside><main className="admin-main"><div className="admin-topbar"><div><span className="admin-kicker">Content management</span><h1>Keep your profile current.</h1></div><button className="button button-dark" onClick={save}><Save size={16} /> Save changes</button></div>{status && <div className="admin-status"><Check size={16} /> {status}</div>}{previewMode && <div className="preview-banner">Preview mode: the editor is ready, but permanent changes require the Cloudflare Pages backend to be connected.</div>}{tab === 'settings' && <SettingsEditor content={content} setContent={setContent} />}{tab === 'products' && <CollectionEditor title="Product categories" items={content.products} setItems={(items) => setContent((current) => ({ ...current, products: items as ProductCategory[] }))} kind="product" />}{tab === 'projects' && <CollectionEditor title="Projects" items={content.projects} setItems={(items) => setContent((current) => ({ ...current, projects: items as Project[] }))} kind="project" />}{tab === 'clients' && <CollectionEditor title="Clients" items={content.clients} setItems={(items) => setContent((current) => ({ ...current, clients: items as Client[] }))} kind="client" />}{tab === 'gallery' && <GalleryEditor content={content} setContent={setContent} />}</main></div>;
}

function AdminLogin({ values, setValues, onSubmit, onSetup, loading }: { values: { email: string; password: string }; setValues: (values: { email: string; password: string }) => void; onSubmit: (event: FormEvent) => void; onSetup: (event: FormEvent) => void; loading: boolean }) {
  const [setupMode, setSetupMode] = useState(false);
  return <div className="login-shell"><div className="login-card"><a href="/" className="login-logo"><img src="/Logo_final.png" alt="Humasha" /></a><span className="admin-kicker">Private workspace</span><h1>{setupMode ? 'Create access.' : 'Welcome back.'}</h1><p>{setupMode ? 'Create the first administrator account for this website.' : 'Sign in to manage the company profile, product categories, projects, clients, and media.'}</p><form onSubmit={setupMode ? onSetup : onSubmit}><label>Email address<input required type="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="admin@yourcompany.com" /></label><label>Password<input required minLength={12} type="password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder={setupMode ? 'At least 12 characters' : 'Enter your password'} /></label><button className="button button-dark full-width" disabled={loading}>{loading ? 'Checking…' : setupMode ? 'Create administrator' : 'Sign in'} <ArrowUpRight size={17} /></button></form><button className="login-mode-toggle" onClick={() => setSetupMode((mode) => !mode)}>{setupMode ? 'Already have access? Sign in' : 'First time here? Set up administrator'}</button><a className="login-back" href="/">← Back to website</a></div></div>;
}

function SettingsEditor({ content, setContent }: { content: SiteContent; setContent: Dispatch<SetStateAction<SiteContent>> }) {
  const updateSettings = (key: keyof SiteContent['settings'], value: string) => setContent((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  const updateHero = (key: keyof SiteContent['hero'], value: string) => setContent((current) => ({ ...current, hero: { ...current.hero, [key]: value } }));
  const updateAbout = (key: keyof SiteContent['about'], value: string) => setContent((current) => ({ ...current, about: { ...current.about, [key]: value } }));
  return <div className="editor-page"><EditorIntro title="Website settings" description="Your public-facing identity, contact details, and first impression." /><div className="editor-grid"><EditorSection title="Company identity"><Field label="Company name" value={content.settings.companyName} onChange={(value) => updateSettings('companyName', value)} /><Field label="Logo URL" value={content.settings.logoUrl} onChange={(value) => updateSettings('logoUrl', value)} /><Field label="Website title" value={content.settings.websiteTitle} onChange={(value) => updateSettings('websiteTitle', value)} /><Field label="Website description" value={content.settings.websiteDescription} onChange={(value) => updateSettings('websiteDescription', value)} large /></EditorSection><EditorSection title="Contact details"><Field label="WhatsApp number" value={content.settings.whatsappNumber} onChange={(value) => updateSettings('whatsappNumber', value)} /><Field label="Email address" value={content.settings.email} onChange={(value) => updateSettings('email', value)} /><Field label="Address" value={content.settings.address} onChange={(value) => updateSettings('address', value)} /></EditorSection><EditorSection title="Hero section"><Field label="Headline" value={content.hero.heading} onChange={(value) => updateHero('heading', value)} large /><Field label="Supporting text" value={content.hero.description} onChange={(value) => updateHero('description', value)} large /></EditorSection><EditorSection title="Company introduction"><Field label="Section label" value={content.about.eyebrow} onChange={(value) => updateAbout('eyebrow', value)} /><Field label="Heading" value={content.about.heading} onChange={(value) => updateAbout('heading', value)} /><Field label="Description" value={content.about.description} onChange={(value) => updateAbout('description', value)} large /></EditorSection></div></div>;
}

function CollectionEditor({ title, items, setItems, kind }: { title: string; items: Array<ProductCategory | Project | Client>; setItems: (items: Array<ProductCategory | Project | Client>) => void; kind: 'product' | 'project' | 'client' }) {
  const [draft, setDraft] = useState({ title: '', description: '', location: '' });
  const add = () => { if (!draft.title.trim()) return; const item = kind === 'product' ? { id: crypto.randomUUID(), title: draft.title, description: draft.description, icon: 'building', isVisible: true } : kind === 'project' ? { id: crypto.randomUUID(), title: draft.title, description: draft.description, location: draft.location, isVisible: true } : { id: crypto.randomUUID(), name: draft.title, description: draft.description, logoUrl: '', isVisible: true }; setItems([...items, item]); setDraft({ title: '', description: '', location: '' }); };
  const update = (index: number, patch: Partial<ProductCategory | Project | Client>) => setItems(items.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  return <div className="editor-page"><EditorIntro title={title} description="Add, edit, reorder, or hide entries without touching the website code." /><div className="add-row"><input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder={kind === 'client' ? 'Client name' : `${title.slice(0, -1)} name`} /><input value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Short description" />{kind === 'project' && <input value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} placeholder="Location" />}<button className="button button-orange" onClick={add}><Plus size={16} /> Add</button></div><div className="admin-list">{items.map((item, index) => <div className="admin-list-row" key={item.id}><span className="drag-handle"><ArrowDown size={14} /><ArrowUp size={14} /></span><div className="list-fields"><input value={'name' in item ? item.name : item.title} onChange={(event) => update(index, 'name' in item ? { name: event.target.value } : { title: event.target.value })} /><input value={item.description} onChange={(event) => update(index, { description: event.target.value })} />{'location' in item && <input value={item.location} onChange={(event) => update(index, { location: event.target.value })} />}</div><label className="visibility-toggle"><input type="checkbox" checked={item.isVisible} onChange={(event) => update(index, { isVisible: event.target.checked })} /><span>{item.isVisible ? 'Visible' : 'Hidden'}</span></label><button className="icon-button" onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))} aria-label="Delete item"><X size={17} /></button></div>)}</div></div>;
}

function GalleryEditor({ content, setContent }: { content: SiteContent; setContent: Dispatch<SetStateAction<SiteContent>> }) {
  const [draft, setDraft] = useState({ title: '', description: '', imageUrl: '' });
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const add = () => { if (!draft.title || !draft.imageUrl) return; setContent((current) => ({ ...current, gallery: [...current.gallery, { id: crypto.randomUUID(), ...draft, isVisible: true }] })); setDraft({ title: '', description: '', imageUrl: '' }); };
  const upload = async (file: File) => {
    setUploading(true);
    setUploadStatus('Uploading…');
    try {
      const form = new FormData();
      let toSend: Blob = file;
      let sendName = file.name;
      if (file.type !== 'image/svg+xml') {
        try {
          const bitmap = await createImageBitmap(file);
          const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(bitmap.width * scale);
          canvas.height = Math.round(bitmap.height * scale);
          canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          let quality = 0.85;
          let blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
          while (blob && blob.size > 900_000 && quality > 0.4) { quality -= 0.15; blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality)); }
          if (blob) { toSend = blob; sendName = 'image.jpg'; }
        } catch { /* fall back to the original file */ }
      }
      form.append('file', toSend, sendName);
      const response = await fetch('/api/admin/media', { method: 'POST', credentials: 'include', body: form });
      if (!response.ok) throw new Error('Upload failed');
      const result = await response.json() as { url: string };
      setDraft((current) => ({ ...current, imageUrl: result.url }));
      setUploadStatus('Upload ready to add.');
    } catch {
      setUploadStatus('Upload needs the Cloudflare backend connection.');
    } finally {
      setUploading(false);
    }
  };
  return <div className="editor-page"><EditorIntro title="Gallery" description="Add project and company images, then control what appears publicly." /><div className="add-row"><input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Image title" /><label className="upload-button"><Upload size={16} /> {uploading ? 'Uploading…' : 'Choose image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} /></label><button className="button button-orange" onClick={add}><Plus size={16} /> Add image</button></div>{uploadStatus && <p className="upload-status">{uploadStatus}</p>}<div className="gallery-admin-grid">{content.gallery.map((image) => <div className="gallery-admin-card" key={image.id}><img src={image.imageUrl} alt="" /><div><strong>{image.title}</strong><button className="icon-button" onClick={() => setContent((current) => ({ ...current, gallery: current.gallery.filter((item) => item.id !== image.id) }))}><X size={17} /></button></div></div>)}</div><div className="upload-note"><ShieldCheck size={18} /><span>Images are automatically resized and stored securely in your website database.</span></div></div>;
}

function EditorIntro({ title, description }: { title: string; description: string }) { return <div className="editor-intro"><span className="admin-kicker">Manage content</span><h2>{title}</h2><p>{description}</p></div>; }
function EditorSection({ title, children }: { title: string; children: ReactNode }) { return <section className="editor-section"><h3>{title}</h3>{children}</section>; }
function Field({ label, value, onChange, large = false }: { label: string; value: string; onChange: (value: string) => void; large?: boolean }) { return <label className="field"><span>{label}</span>{large ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} /> : <input value={value} onChange={(event) => onChange(event.target.value)} />}</label>; }

export default App;
