/**
 * Rohan Kumar Portfolio — Main JavaScript
 * Handles navigation, scroll effects, reveal animations, and contact form
 */

(function () {
  'use strict';

  /* --- DOM References --- */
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

  /* --- Header scroll shadow --- */
  function handleHeaderScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  }

  /* --- Mobile navigation toggle --- */
  function initMobileNav() {
    if (!navToggle || !navLinks) return;

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (
        navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* --- Smooth scroll for anchor links (with header offset) --- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;

        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* --- Active nav link highlighting based on scroll position --- */
  function updateActiveNavLink() {
    const scrollPos = window.scrollY + (header ? header.offsetHeight + 40 : 100);

    let currentSection = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinkItems.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentSection}`);
    });
  }

  /* --- Intersection Observer for scroll-reveal animations --- */
  function initRevealAnimations() {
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

  /* --- Profile fallback if assets/images/profile.png fails to load --- */
  function initProfileFallback() {
    if (!profileImg || !profileFallback) return;

    profileImg.addEventListener('error', () => {
      profileImg.style.display = 'none';
      profileFallback.classList.add('visible');
    });
  }

  /* --- Contact form — Web3Forms (async, no page reload) --- */
  function initContactForm() {
    if (!contactForm || !submitBtn) return;

    const formStatus = document.getElementById('formStatus');
    const defaultBtnHTML = submitBtn.innerHTML;

    const showStatus = (message, type) => {
      if (!formStatus) return;
      formStatus.textContent = message;
      formStatus.className = `form-status ${type}`;
      formStatus.hidden = false;
    };

    const hideStatus = () => {
      if (!formStatus) return;
      formStatus.hidden = true;
      formStatus.textContent = '';
      formStatus.className = 'form-status';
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
        showStatus('Please fill in all fields.', 'error');
        return;
      }

      hideStatus();
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: new FormData(contactForm),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          contactForm.reset();
          showStatus('Thank you! Your message was sent successfully.', 'success');
          submitBtn.innerHTML = 'Message sent ✓';
          submitBtn.style.background = '#1e7e34';

          setTimeout(() => {
            resetButton();
            hideStatus();
          }, 4000);
        } else {
          throw new Error(data.message || 'Unable to send message.');
        }
      } catch {
        showStatus(
          'Something went wrong. Please try again or email shrivastavrohan12@gmail.com directly.',
          'error'
        );
        resetButton();
      }
    });
  }

  /* --- Throttled scroll handler for performance --- */
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        handleHeaderScroll();
        updateActiveNavLink();
        ticking = false;
      });
      ticking = true;
    }
  }

  /* --- Initialize everything on DOM ready --- */
  function init() {
    handleHeaderScroll();
    initMobileNav();
    initSmoothScroll();
    initRevealAnimations();
    initProfileFallback();
    initContactForm();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateActiveNavLink, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
