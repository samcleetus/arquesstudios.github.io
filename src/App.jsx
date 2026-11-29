import { useEffect } from 'react';
import { initNavIndicator } from './modules/navIndicator.js';
import { initScrollReveal } from './modules/scrollReveal.js';
import { initParallax } from './modules/parallax.js';
import { initMobileNav } from './modules/mobileNav.js';
import ProductGrid from './components/ProductGrid.jsx';

function WeaponDivider() {
  const arrow = 'M0,-10 L4,-4 L2,-4 L2,10 L-2,10 L-2,-4 L-4,-4 Z';
  const fill = 'rgba(255,171,43,0.72)';

  return (
    <div className="weapon-divider" aria-hidden="true" role="presentation">
      <svg width="100%" height="40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <pattern id="wp" x="0" y="0" width="120" height="40" patternUnits="userSpaceOnUse">
            <line x1="0" y1="20" x2="120" y2="20" stroke="rgba(255,171,43,0.18)" strokeWidth="1" />
            <path d={arrow} transform="translate(60,20)" fill={fill} />
          </pattern>
        </defs>
        <rect width="100%" height="40" fill="url(#wp)" />
      </svg>
    </div>
  );
}

function initScrollTop() {
  const btn = document.getElementById('scroll-top');
  if (!btn) return undefined;

  let ticking = false;
  let isVisible = false;

  const updateVisibility = () => {
    const nextVisible = window.scrollY > 400;
    if (nextVisible !== isVisible) {
      btn.classList.toggle('visible', nextVisible);
      isVisible = nextVisible;
    }
    ticking = false;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateVisibility);
  };
  const onClick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  window.addEventListener('scroll', onScroll, { passive: true });
  btn.addEventListener('click', onClick);
  updateVisibility();

  return () => {
    window.removeEventListener('scroll', onScroll);
    btn.removeEventListener('click', onClick);
  };
}

function MailIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function App() {
  useEffect(() => {
    const cleanupFns = [
      initNavIndicator(),
      initScrollReveal(),
      initParallax(),
      initMobileNav(),
      initScrollTop(),
    ].filter((cleanupFn) => typeof cleanupFn === 'function');

    return () => {
      cleanupFns.forEach((cleanupFn) => cleanupFn());
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#site-content">
        Skip to content
      </a>
      <header className="site-header" data-defense="outer">
        <a className="logo" href="#home">
          <img
            src="/images/ArquesStudios.webp"
            width="64"
            height="64"
            alt=""
            decoding="async"
            fetchPriority="high"
          />
          <div className="logo-text">
            <h1>Arques Studios</h1>
          </div>
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-label="Open navigation menu"
          aria-expanded="false"
          aria-controls="primary-nav"
        >
          <span className="hamburger-bar" />
          <span className="hamburger-bar" />
          <span className="hamburger-bar" />
        </button>
        <nav id="primary-nav" className="primary-nav" data-nav="" aria-label="Primary">
          <a href="#games">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <span className="nav-indicator" aria-hidden="true" />
        </nav>
      </header>

      <div id="site-content">
        <main id="home" className="hero" aria-labelledby="hero-heading">
          <div className="hero__background" aria-hidden="true" data-parallax="0.25" />
          <div className="hero-left" data-animate="">
            <h2 id="hero-heading">Worlds built to last.</h2>
            <p>
              A solo studio making games, tools, and The Flower Shop — virtual bouquets you send by
              text.
            </p>
            <div className="hero-actions">
              <a
                className="button button--primary"
                href="https://arques-studios.itch.io/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Play our games
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a className="button button--secondary" href="#games">
                See the work
              </a>
            </div>
          </div>
        </main>

        <WeaponDivider />

        <ProductGrid />

        <section id="about" className="about" aria-labelledby="about-heading" data-defense="inner">
          <div className="about-text" data-animate="">
            <h2 id="about-heading">About</h2>
            <p>
              I&apos;m Sam Cleetus. Arques Studios is my solo studio. I make games, small tools, and
              The Flower Shop — a virtual bouquet you build, write a card for, and send by text or
              link.
            </p>
            <p>
              The name comes from the Château d&apos;Arques, a place built to last. That is the
              standard I want the work to meet. The Flower Shop is live now. Sending is free. No app
              to install.
            </p>
            <a href="#contact" className="button button--primary">
              Get in touch
            </a>
          </div>
          <div className="about-img" data-animate="">
            <img
              src="/images/about-sam.webp"
              width="768"
              height="760"
              alt="Sam Cleetus standing next to a panda statue at a zoo, giving a thumbs up"
              loading="lazy"
              decoding="async"
            />
          </div>
        </section>

        <section id="contact" className="contact" aria-labelledby="contact-heading">
          <div className="contact-card" data-animate="">
            <h2 id="contact-heading">Get in touch</h2>
            <p>Have a question? Email me, or find the studio on Instagram.</p>
            <div className="contact-links">
              <a
                href="mailto:support@arquesstudios.com"
                className="contact-link"
                aria-label="Email Arques Studios"
              >
                <MailIcon />
                support@arquesstudios.com
              </a>
              <a
                href="https://www.instagram.com/arquesstudios"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
                aria-label="Arques Studios on Instagram"
              >
                <InstagramIcon />
                @arquesstudios
              </a>
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <div className="footer-inner">
            <div className="footer-brand">
              <img
                src="/images/ArquesStudios.webp"
                width="36"
                height="36"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span>Arques Studios</span>
            </div>
            <nav className="footer-nav" aria-label="Footer">
              <a href="#games">Work</a>
              <a href="#about">About</a>
              <a href="#contact">Contact</a>
              <a href="/press.html">Press</a>
              <a href="/publications.html">Design notes</a>
              <a href="/privacy.html">Privacy</a>
              <a href="/terms.html">Terms</a>
            </nav>
            <nav className="footer-nav" aria-label="Elsewhere">
              <a href="https://arques-studios.itch.io/" target="_blank" rel="noopener noreferrer">
                itch.io
              </a>
              <a
                href="https://apps.apple.com/us/app/ascata/id6751079885"
                target="_blank"
                rel="noopener noreferrer"
              >
                App Store
              </a>
              <a
                href="https://www.instagram.com/arquesstudios"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
              <a href="mailto:support@arquesstudios.com">Email</a>
            </nav>
          </div>
          <p className="footer-copy">&copy; 2026 Arques Studios. All rights reserved.</p>
        </footer>

        <button type="button" className="scroll-top" id="scroll-top" aria-label="Scroll to top">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>
      </div>
    </>
  );
}

export default App;
