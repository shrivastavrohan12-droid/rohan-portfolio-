/**
 * Portfolio — navigation, scroll effects, reveal animations, contact form
 */
(function () {
  'use strict';

  /* --- Elements we use across the site --- */
  const header = document.querySelector('.site-header');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navLinkItems = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const revealElements = document.querySelectorAll('.reveal');
  const profileImg = document.getElementById('profileImg');
  const profileFallback = document.getElementById('profileFallback');
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');

  const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
  const CONTACT_EMAIL = 'shrivastavrohan12@gmail.com';

  /* --- Sticky header shadow on scroll --- */
  function updateHeader() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
  }

  /* --- Highlight nav link for the section in view --- */
  function updateActiveNav() {
    const offset = (header?.offsetHeight ?? 72) + 40;
    const scrollPos = window.scrollY + offset;
    let activeId = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      if (scrollPos >= top && scrollPos < top + section.offsetHeight) {
        activeId = section.id;
      }
    });

    navLinkItems.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });
  }

  /* --- Mobile menu open / close --- */
  function initMobileNav() {
    if (!navToggle || !navLinks) return;

    const closeMenu = () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* --- Smooth scroll (accounts for fixed header height) --- */
  function initSmoothScroll() {
    const headerHeight = header?.offsetHeight ?? 0;

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        
        e.preventDefault();

        // Fix: Back to top should go exactly to the top (0)
        if (id === '#top' || id === '#hero') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        const target = document.querySelector(id);
        if (!target) return;

        let top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        
        // Fix: If navigating to projects, focus on the grid so the cards are fully visible
        if (id === '#projects') {
           const grid = target.querySelector('.projects-grid');
           if (grid) {
             top = grid.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
           }
        }

        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* --- Fade-in sections when they enter the viewport --- */
  function initReveal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealElements.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  /* --- Show initials if profile image fails to load --- */
  function initProfileImage() {
    if (!profileImg || !profileFallback) return;
    profileImg.addEventListener('error', () => {
      profileImg.style.display = 'none';
      profileFallback.classList.add('visible');
    });
  }

  /* --- Contact form (Web3Forms + botcheck spam protection) --- */
  function initContactForm() {
    if (!contactForm || !submitBtn) return;

    const defaultBtnHTML = submitBtn.innerHTML;

    const setStatus = (message, type) => {
      if (!formStatus) return;
      formStatus.textContent = message;
      formStatus.className = `form-status ${type}`;
      formStatus.hidden = !message;
    };

    const resetButton = () => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = defaultBtnHTML;
      submitBtn.style.background = '';
    };

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const message = document.getElementById('message');

      if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
        setStatus('Please fill in all fields.', 'error');
        return;
      }

      setStatus('', '');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      try {
        const response = await fetch(WEB3FORMS_URL, {
          method: 'POST',
          body: new FormData(contactForm),
        });
        const data = await response.json();

        if (response.ok && data.success) {
          contactForm.reset();
          setStatus('Thank you! Your message was sent successfully.', 'success');
          submitBtn.innerHTML = 'Message sent ✓';
          submitBtn.style.background = '#1e7e34';
          setTimeout(() => {
            resetButton();
            setStatus('', '');
          }, 4000);
        } else {
          throw new Error(data.message || 'Send failed');
        }
      } catch {
        setStatus(`Something went wrong. Please try again or email ${CONTACT_EMAIL} directly.`, 'error');
        resetButton();
      }
    });
  }

  /* --- Run scroll updates efficiently (one requestAnimationFrame per scroll) --- */
  let scrollScheduled = false;
  function onScroll() {
    if (scrollScheduled) return;
    scrollScheduled = true;
    requestAnimationFrame(() => {
      updateHeader();
      updateActiveNav();
      scrollScheduled = false;
    });
  }

  /* --- Apply centralized configuration --- */
  function applyConfig() {
    if (typeof CONFIG === 'undefined') return;

    const safeSetHref = (id, url) => {
      const el = document.getElementById(id);
      if (el && url) el.href = url;
    };

    safeSetHref('resumeLink', CONFIG.resume.path);
    safeSetHref('linkedinContact', CONFIG.social.linkedin);
    
    // Currency Converter
    safeSetHref('projCurrencyRepo', 'https://github.com/shrivastavrohan12-droid/Currency-Converter');
    safeSetHref('projCurrencyDemo', 'https://currency-converter-k4eq.onrender.com');

    // Weather Dashboard
    safeSetHref('projWeatherRepo', 'https://github.com/shrivastavrohan12-droid/Weather-Dashboard');
    safeSetHref('projWeatherDemo', 'https://weather-dashboard-uq1x.onrender.com');

    // Personal Portfolio
    safeSetHref('projPortfolioRepo', CONFIG.portfolio.repository);

    // Certifications
    safeSetHref('certPython1', CONFIG.certifications.pythonEssentials1);
    safeSetHref('certPython2', CONFIG.certifications.pythonEssentials2);
  }

  function init() {
    applyConfig();
    updateHeader();
    initMobileNav();
    initSmoothScroll();
    initReveal();
    initProfileImage();
    initContactForm();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateActiveNav, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
