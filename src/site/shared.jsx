import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react';

export const EMAIL = 'hello@chipinntech.com';
// Phones open their mail app. Many computers have none set up, so a mail link
// there would do nothing; open a new Gmail message instead.
function openEmail(event, link) {
  if (event.defaultPrevented || window.matchMedia('(pointer: coarse)').matches) return;
  event.preventDefault();
  const { pathname, searchParams } = new URL(link);
  const message = new URLSearchParams({ view: 'cm', fs: '1', to: pathname, su: searchParams.get('subject') || '' });
  window.open(`https://mail.google.com/mail/?${message}`, '_blank', 'noopener');
}

export const mailto = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

export const LINKS = {
  unity: 'https://www.unitymeters.com',
  base16: 'https://www.base16schools.com',
  base12: 'https://www.base12studios.com',
};

const MENU = [
  { label: 'Mission', to: '/mission' },
  { label: 'Energy', to: '/energy' },
  { label: 'Software', to: '/software' },
  { label: 'Company', to: '/company' },
];

export function navigate(to) {
  window.history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
  const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
  if (!target) window.scrollTo({ top: 0, behavior: 'instant' });
}

// Internal paths change page without a reload; anything else is a normal link.
export function Link({ to, onClick, children, ...rest }) {
  if (!to.startsWith('/')) {
    const external = to.startsWith('http');
    const press = (event) => {
      onClick?.(event);
      if (to.startsWith('mailto:')) openEmail(event, to);
    };
    return (
      <a href={to} onClick={press} {...(external && { target: '_blank', rel: 'noopener' })} {...rest}>
        {children}
      </a>
    );
  }
  const go = (event) => {
    onClick?.(event);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={go} {...rest}>{children}</a>;
}

export function Button({ to, children, quiet = false }) {
  const Icon = to.startsWith('http') ? ArrowUpRight : ArrowRight;
  return (
    <Link to={to} className={`btn-site${quiet ? ' is-quiet' : ''}`}>
      {children}
      <Icon size={17} aria-hidden="true" />
    </Link>
  );
}

// Fades its content up the first time it is scrolled into view.
export function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    // A fast scroll can deliver several updates at once, so check them all.
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        element.classList.add('is-in');
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${className}`} {...rest}>{children}</Tag>;
}

// Full-screen image with the text low on one side.
export function Panel({ image, phoneImage, alt, side = 'left', stack = false, children }) {
  return (
    <section className={`panel is-${side}${stack ? ' is-stack' : ''}`}>
      <picture>
        {phoneImage && <source media="(max-width: 767px)" srcSet={`/assets/${phoneImage}.webp`} />}
        <img src={`/assets/${image}.webp`} alt={alt} loading="lazy" />
      </picture>
      <Reveal className="panel-text">{children}</Reveal>
    </section>
  );
}

export function PageIntro({ label, title, children }) {
  return (
    <section className="intro wrap">
      <p className="label">{label}</p>
      <h1>{title}</h1>
      {children && <p className="lead">{children}</p>}
    </section>
  );
}

export function Header({ path }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const items = MENU.map(({ label, to }) => (
    <Link key={to} to={to} aria-current={path === to ? 'page' : undefined} onClick={() => setOpen(false)}>
      {label}
    </Link>
  ));

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="site-header-row">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <img src="/assets/chipinn-logo-on-dark.png" alt="ChipInn Technologies, home" />
        </Link>
        <nav className="menu" aria-label="Main">{items}</nav>
        <Link to={LINKS.unity} className="btn-site is-small header-cta">Get a Unity Meter</Link>
        <button
          type="button"
          className="menu-button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>
      {open && (
        <nav className="drawer" aria-label="Main">
          {items}
          <Button to={LINKS.unity}>Get a Unity Meter</Button>
        </nav>
      )}
    </header>
  );
}

const FOOTER = [
  { title: 'Energy', links: [['Unity Meters', '/energy'], ['Research', '/energy#research']] },
  { title: 'Software', links: [['Base16', '/software#base16'], ['Base 12', '/software#base12'], ['Base 8', '/software#base8']] },
  { title: 'ChipInn', links: [['Mission', '/mission'], ['Company', '/company'], ['Careers', mailto('Careers')], ['Press', mailto('Press')]] },
  { title: 'Talk to us', links: [[EMAIL, `mailto:${EMAIL}`], ['+233 50 256 0760', 'tel:+233502560760']] },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          {FOOTER.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              {links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
            </div>
          ))}
        </div>
        <div className="footer-end">
          <img src="/assets/chipinn-logo-on-dark.png" alt="" />
          <p>© {new Date().getFullYear()} ChipInn Technologies Ltd. Accra, Ghana.</p>
        </div>
      </div>
    </footer>
  );
}
