/**
 * Talonex Data Centre & AI Infrastructure Kenya
 * Vanilla JavaScript Functionality
 * - Accessible mobile navigation drawer
 * - Header scroll state observer
 * - Active page link highlighting
 * - Scroll-triggered reveal animations
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const navToggle = document.querySelector('.mobile-nav-toggle');
  const navMenu = document.querySelector('.nav-zone');

  if (navToggle && navMenu) {
    const closeMobileMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.classList.remove('open');
      navMenu.classList.remove('mobile-open');
      document.body.classList.remove('mobile-menu-active');
    };

    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      navToggle.classList.toggle('open');
      navMenu.classList.toggle('mobile-open');
      document.body.classList.toggle('mobile-menu-active', !isExpanded);
    });

    // Close menu on link click
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close menu on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('mobile-open')) {
        closeMobileMenu();
        navToggle.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navToggle.contains(e.target) && !navMenu.contains(e.target) && navMenu.classList.contains('mobile-open')) {
        closeMobileMenu();
      }
    });

    // Close menu on screen resize beyond mobile/tablet breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth > 991 && navMenu.classList.contains('mobile-open')) {
        closeMobileMenu();
      }
    }, { passive: true });
  }

  // 2. Header elevation on scroll
  const header = document.querySelector('.site-header');
  if (header) {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }



  // 4. Ensure clean URL in address bar if .html extension is present
  const rawPath = window.location.pathname;
  if (rawPath.endsWith('.html')) {
    let cleanPath = rawPath.replace(/\.html$/, '');
    if (cleanPath === '/index') cleanPath = '/';
    const newUrl = cleanPath + window.location.search + window.location.hash;
    window.history.replaceState(null, '', newUrl);
  }

  // 5. Highlight active nav link based on clean location pathname
  const normalizedPath = window.location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach((link) => {
    let href = link.getAttribute('href') || '';
    // Strip hash/query and trailing slashes for matching
    href = href.split('#')[0].split('?')[0].replace(/\.html$/, '').replace(/\/$/, '') || '/';
    if (href === normalizedPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // 6. Operational Excellence Accordion / Toggle
  const opAccordions = document.querySelectorAll('.op-accordion');
  opAccordions.forEach((accordion) => {
    const items = accordion.querySelectorAll('.op-accordion-item');
    items.forEach((item) => {
      const header = item.querySelector('.op-accordion-header');
      if (!header) return;

      header.addEventListener('click', () => {
        const isCurrentActive = item.classList.contains('active');

        // Close other items in this accordion
        items.forEach((otherItem) => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherHeader = otherItem.querySelector('.op-accordion-header');
            if (otherHeader) otherHeader.setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle clicked item
        if (isCurrentActive) {
          item.classList.remove('active');
          header.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('active');
          header.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });

  // 7. Scroll-Triggered Fade & Soft Lift
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealSelectors = [
      '.section-header',
      '.split-feature > div',
      '.cards-grid-2 > .card',
      '.cards-grid-3 > .card',
      '.cards-grid-4 > .card',
      '.arch-grid > *',
      '.stage-grid > .stage-card',
      '.structure-trio-card',
      '.metrics-strip',
      '.dev-table-wrapper',
      '.experience-card',
      '.contact-cards-container > div',
      '.contact-layout-grid > *',
      '.op-excellence-grid > div'
    ];

    const elementsToReveal = document.querySelectorAll(revealSelectors.join(', '));

    // Apply subtle rhythmic stagger delays (60ms) to adjacent siblings within multi-item grids
    const gridContainers = document.querySelectorAll(
      '.cards-grid-2, .cards-grid-3, .cards-grid-4, .arch-grid, .stage-grid, .structure-trio-row, .split-feature, .op-excellence-grid, .contact-cards-container, .contact-layout-grid'
    );
    gridContainers.forEach((container) => {
      Array.from(container.children).forEach((child, index) => {
        child.style.transitionDelay = `${index * 60}ms`;
      });
    });

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.08
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
          entry.target.addEventListener('transitionend', () => {
            entry.target.style.willChange = 'auto';
            entry.target.style.transitionDelay = '';
          }, { once: true });
        }
      });
    }, observerOptions);

    elementsToReveal.forEach((el) => {
      el.classList.add('reveal-on-scroll');
      const rect = el.getBoundingClientRect();
      // If already within the initial viewport upon load, reveal immediately without delay
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        requestAnimationFrame(() => {
          el.classList.add('is-revealed');
          el.style.willChange = 'auto';
        });
      } else {
        revealObserver.observe(el);
      }
    });
  }

  // 8. Intro Deep Dive Expand / Collapse Toggle
  const introExpandBtn = document.getElementById('intro-expand-btn');
  const introDrawer = document.getElementById('intro-expanded-content');

  if (introExpandBtn && introDrawer) {
    introExpandBtn.addEventListener('click', () => {
      const isExpanded = introExpandBtn.getAttribute('aria-expanded') === 'true';
      const newExpandedState = !isExpanded;
      
      introExpandBtn.setAttribute('aria-expanded', String(newExpandedState));
      introDrawer.classList.toggle('is-open', newExpandedState);
      introDrawer.setAttribute('aria-hidden', String(!newExpandedState));
      
      const btnText = introExpandBtn.querySelector('.btn-text');
      const chevron = introExpandBtn.querySelector('.expand-chevron');
      
      if (btnText) {
        btnText.textContent = newExpandedState ? 'Show less' : 'Learn more';
      }
      if (chevron) {
        chevron.style.transform = newExpandedState ? 'rotate(180deg)' : 'rotate(0deg)';
      }

      // Smooth scroll gently to keep the context visible if opening
      if (newExpandedState) {
        setTimeout(() => {
          introDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 120);
      }
    });
  }

  // 9. Who We Serve Tabbed Showcase Switcher (with Auto-Scroll & Pause on Hover)
  const tabWidget = document.querySelector('.audiences-tab-widget');
  const tabButtons = document.querySelectorAll('.audiences-tab-btn');
  const tabPanels = document.querySelectorAll('.audiences-panel');
  const tabDots = document.querySelectorAll('.tab-dot');

  if (tabButtons.length > 0 && tabPanels.length > 0) {
    let currentTabIndex = 0;
    let autoScrollTimer = null;
    let isHovered = false;
    let isFocusedInside = false;
    const AUTO_SCROLL_INTERVAL = 2000;

    const setActiveTab = (index) => {
      currentTabIndex = index;

      tabButtons.forEach((btn, i) => {
        const isActive = i === index;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });

      tabPanels.forEach((panel, i) => {
        const isActive = i === index;
        panel.classList.toggle('active', isActive);
        if (isActive) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      });

      tabDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });

      // Keep active tab visible inside horizontally scrollable mobile tab bar without affecting page scroll
      const tabBarEl = document.querySelector('.audiences-tab-bar');
      const activeTabBtn = tabButtons[index];
      if (tabBarEl && activeTabBtn && tabBarEl.scrollWidth > tabBarEl.clientWidth) {
        const targetScrollLeft =
          activeTabBtn.offsetLeft - tabBarEl.clientWidth / 2 + activeTabBtn.offsetWidth / 2;
        tabBarEl.scrollTo({ left: Math.max(0, targetScrollLeft), behavior: 'smooth' });
      }
    };

    const stopAutoScroll = () => {
      if (autoScrollTimer !== null) {
        window.clearInterval(autoScrollTimer);
        autoScrollTimer = null;
      }
    };

    const startAutoScroll = () => {
      if (prefersReducedMotion || isHovered || isFocusedInside || document.hidden) {
        return;
      }
      stopAutoScroll();
      autoScrollTimer = window.setInterval(() => {
        const nextIndex = (currentTabIndex + 1) % tabButtons.length;
        setActiveTab(nextIndex);
      }, AUTO_SCROLL_INTERVAL);
    };

    const pauseTemporarily = (ms = 8000) => {
      stopAutoScroll();
      if (tabWidget._resumeTimer) {
        window.clearTimeout(tabWidget._resumeTimer);
      }
      if (!isHovered && !isFocusedInside && !document.hidden) {
        tabWidget._resumeTimer = window.setTimeout(() => {
          startAutoScroll();
        }, ms);
      }
    };

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.getAttribute('data-index') || '0', 10);
        setActiveTab(index);
        pauseTemporarily();
      });
    });

    tabDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const index = parseInt(dot.getAttribute('data-index') || '0', 10);
        setActiveTab(index);
        pauseTemporarily();
      });
    });

    if (tabWidget) {
      tabWidget.addEventListener('mouseenter', () => {
        isHovered = true;
        stopAutoScroll();
      });

      tabWidget.addEventListener('mouseleave', () => {
        isHovered = false;
        startAutoScroll();
      });

      tabWidget.addEventListener('touchstart', () => {
        pauseTemporarily(10000);
      }, { passive: true });

      tabWidget.addEventListener('focusin', () => {
        isFocusedInside = true;
        stopAutoScroll();
      });

      tabWidget.addEventListener('focusout', (e) => {
        if (!tabWidget.contains(e.relatedTarget)) {
          isFocusedInside = false;
          startAutoScroll();
        }
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoScroll();
      } else {
        startAutoScroll();
      }
    });

    // Keyboard navigation (Arrow keys left/right)
    const tabBar = document.querySelector('.audiences-tab-bar');
    if (tabBar) {
      tabBar.addEventListener('keydown', (e) => {
        const activeBtn = document.querySelector('.audiences-tab-btn.active');
        if (!activeBtn) return;
        const currentIndex = parseInt(activeBtn.getAttribute('data-index') || '0', 10);

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const nextIndex = (currentIndex + 1) % tabButtons.length;
          setActiveTab(nextIndex);
          tabButtons[nextIndex].focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prevIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
          setActiveTab(prevIndex);
          tabButtons[prevIndex].focus();
        }
      });
    }

    // Begin automatic cycling on load
    startAutoScroll();
  }

  // 10. Interactive 3D Campus Simulation Fullscreen Toggle
  const campus3dWrapper = document.getElementById('campus-3d-wrapper');
  const campus3dFullscreenBtn = document.getElementById('toggle-3d-fullscreen');

  if (campus3dWrapper && campus3dFullscreenBtn) {
    const labelSpan = campus3dFullscreenBtn.querySelector('.btn-fullscreen-label');
    let isFallbackFullscreen = false;

    const getFullscreenElement = () =>
      document.fullscreenElement || document.webkitFullscreenElement || null;

    const syncFullscreenUi = () => {
      const isNativeFull = getFullscreenElement() === campus3dWrapper;
      const isFull = isNativeFull || isFallbackFullscreen;
      campus3dWrapper.classList.toggle('is-fullscreen', isFull);
      campus3dWrapper.classList.toggle('is-fullscreen-fallback', isFallbackFullscreen && !isNativeFull);
      campus3dFullscreenBtn.setAttribute('aria-pressed', String(isFull));
      if (labelSpan) {
        labelSpan.textContent = isFull ? 'Exit Fullscreen' : 'Fullscreen';
      }
      document.body.style.overflow = isFallbackFullscreen && !isNativeFull ? 'hidden' : '';
    };

    const enterFallbackFullscreen = () => {
      isFallbackFullscreen = true;
      syncFullscreenUi();
    };

    const exitFallbackFullscreen = () => {
      if (!isFallbackFullscreen) return;
      isFallbackFullscreen = false;
      syncFullscreenUi();
    };

    campus3dFullscreenBtn.addEventListener('click', () => {
      const isNativeFull = getFullscreenElement() === campus3dWrapper;
      if (isNativeFull) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        return;
      }

      if (isFallbackFullscreen) {
        exitFallbackFullscreen();
        return;
      }

      if (campus3dWrapper.requestFullscreen) {
        campus3dWrapper.requestFullscreen().catch(enterFallbackFullscreen);
      } else if (campus3dWrapper.webkitRequestFullscreen) {
        try {
          campus3dWrapper.webkitRequestFullscreen();
          setTimeout(() => {
            if (getFullscreenElement() !== campus3dWrapper) {
              enterFallbackFullscreen();
            }
          }, 150);
        } catch {
          enterFallbackFullscreen();
        }
      } else {
        enterFallbackFullscreen();
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (getFullscreenElement() === campus3dWrapper) {
        isFallbackFullscreen = false;
      }
      syncFullscreenUi();
    });
    document.addEventListener('webkitfullscreenchange', () => {
      if (getFullscreenElement() === campus3dWrapper) {
        isFallbackFullscreen = false;
      }
      syncFullscreenUi();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isFallbackFullscreen) {
        exitFallbackFullscreen();
      }
    });
  }

  // 11. Contact Form Validation, Character Counter & Submission
  const contactForm = document.getElementById('talonex-contact-form');
  if (contactForm) {
    const statusBanner = document.getElementById('contact-form-status');
    const submitBtn = document.getElementById('contact-submit-btn');
    const submitLabel = submitBtn ? submitBtn.querySelector('.btn-submit-label') : null;
    const defaultSubmitText = submitLabel ? submitLabel.textContent : 'Send Enquiry';
    const msgField = document.getElementById('contact-message');
    const charCountEl = document.getElementById('message-char-count');
    const charHintEl = document.getElementById('message-char-hint');

    const fields = {
      fullname: document.getElementById('contact-fullname'),
      organisation: document.getElementById('contact-organisation'),
      role: document.getElementById('contact-role'),
      country: document.getElementById('contact-country'),
      email: document.getElementById('contact-email'),
      interest: document.getElementById('contact-interest'),
      message: msgField
    };

    const showStatus = (type, text) => {
      if (!statusBanner) return;
      statusBanner.textContent = text;
      statusBanner.className = `form-status-banner is-${type}`;
      statusBanner.hidden = false;
    };

    const clearStatus = () => {
      if (!statusBanner) return;
      statusBanner.hidden = true;
      statusBanner.textContent = '';
      statusBanner.className = 'form-status-banner';
    };

    // Show status from redirect query params if form submitted without JS
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('submitted') === 'true') {
      showStatus('success', 'Thank you — your enquiry has been received. Our project team will respond directly.');
    } else if (urlParams.get('error')) {
      showStatus('error', 'Please ensure all required fields are completed accurately and try again.');
    }

    const syncSelectPlaceholderStyle = (selectEl) => {
      if (!selectEl) return;
      selectEl.classList.toggle('is-placeholder', !selectEl.value);
    };

    syncSelectPlaceholderStyle(fields.country);
    syncSelectPlaceholderStyle(fields.interest);

    const updateMessageCounter = () => {
      if (!msgField || !charCountEl) return;
      const len = msgField.value.length;
      const trimmedLen = msgField.value.trim().length;
      charCountEl.textContent = `${len.toLocaleString()} / 1,000`;

      if (charHintEl) {
        charHintEl.classList.remove('is-valid', 'is-warning');
        if (trimmedLen === 0) {
          charHintEl.textContent = 'Minimum 20 characters';
        } else if (trimmedLen < 20) {
          const remaining = 20 - trimmedLen;
          charHintEl.textContent = `${remaining} more character${remaining === 1 ? '' : 's'} required (min 20)`;
          charHintEl.classList.add('is-warning');
        } else {
          charHintEl.textContent = 'Minimum length met';
          charHintEl.classList.add('is-valid');
        }
      }
    };

    updateMessageCounter();

    const setFieldError = (key, message) => {
      const inputEl = fields[key];
      const errEl = document.getElementById(`error-${key}`);
      if (inputEl) {
        inputEl.classList.toggle('is-invalid', Boolean(message));
        inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (errEl) {
        errEl.textContent = message || '';
        errEl.classList.toggle('visible', Boolean(message));
      }
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const validateField = (key) => {
      const el = fields[key];
      if (!el) return true;
      const val = el.value.trim();

      if (key === 'fullname' && !val) {
        setFieldError(key, 'Please enter your full name.');
        return false;
      }
      if (key === 'organisation' && !val) {
        setFieldError(key, 'Please enter your company or organisation.');
        return false;
      }
      if (key === 'role' && !val) {
        setFieldError(key, 'Please enter your designation or role.');
        return false;
      }
      if (key === 'country' && !val) {
        setFieldError(key, 'Please select your country.');
        return false;
      }
      if (key === 'email') {
        if (!val) {
          setFieldError(key, 'Please enter your business email.');
          return false;
        }
        if (!emailRegex.test(val)) {
          setFieldError(key, 'Please enter a valid business email address.');
          return false;
        }
      }
      if (key === 'interest' && !val) {
        setFieldError(key, 'Please select your nature of interest.');
        return false;
      }
      if (key === 'message') {
        if (!val) {
          setFieldError(key, 'Please describe what you would like to explore with Talonex.');
          return false;
        }
        if (val.length < 20) {
          setFieldError(key, 'Message must be at least 20 characters.');
          return false;
        }
        if (el.value.length > 1000) {
          setFieldError(key, 'Message must not exceed 1,000 characters.');
          return false;
        }
      }

      setFieldError(key, '');
      return true;
    };

    Object.keys(fields).forEach((key) => {
      const el = fields[key];
      if (!el) return;

      const eventType = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(eventType, () => {
        if (el.tagName === 'SELECT') {
          syncSelectPlaceholderStyle(el);
        }
        if (key === 'message') {
          updateMessageCounter();
        }
        if (el.classList.contains('is-invalid')) {
          validateField(key);
        }
      });
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearStatus();

      const keys = Object.keys(fields);
      let firstInvalid = null;
      let isFormValid = true;

      keys.forEach((key) => {
        const valid = validateField(key);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalid && fields[key]) {
            firstInvalid = fields[key];
          }
        }
      });

      if (!isFormValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const honeyEl = document.getElementById('contact-honey');
      const fullnameVal = fields.fullname ? fields.fullname.value.trim() : '';
      const interestVal = fields.interest ? fields.interest.value.trim() : '';
      const payload = {
        fullname: fullnameVal,
        organisation: fields.organisation ? fields.organisation.value.trim() : '',
        role: fields.role ? fields.role.value.trim() : '',
        country: fields.country ? fields.country.value.trim() : '',
        email: fields.email ? fields.email.value.trim() : '',
        interest: interestVal,
        message: fields.message ? fields.message.value.trim() : '',
        _subject: `New Talonex Enquiry (${interestVal}) — ${fullnameVal}`,
        _gotcha: honeyEl ? honeyEl.value : ''
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('is-loading');
        if (submitLabel) submitLabel.textContent = 'Sending...';
      }

      try {
        const response = await fetch(
          contactForm.getAttribute('action') || 'https://formspree.io/f/maeoevyo',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify(payload)
          }
        );

        let data = {};
        try {
          data = await response.json();
        } catch {}

        if (response.ok && (data.ok === true || data.success === true)) {
          showStatus(
            'success',
            'Thank you — your enquiry has been sent to our project team. We will respond directly.'
          );
          contactForm.reset();
          syncSelectPlaceholderStyle(fields.country);
          syncSelectPlaceholderStyle(fields.interest);
          updateMessageCounter();
          keys.forEach((key) => setFieldError(key, ''));
          if (statusBanner) {
            statusBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else {
          const firstError = Array.isArray(data.errors) ? data.errors[0] : null;
          const errorMsg =
            (firstError && typeof firstError === 'object' ? firstError.message : firstError) ||
            data.error ||
            'Unable to send your enquiry right now. Please try again or email info@talonex.com.';
          showStatus('error', errorMsg);
        }
      } catch {
        showStatus(
          'error',
          'Network error while sending your enquiry. Please check your connection or email info@talonex.com.'
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
          if (submitLabel) submitLabel.textContent = defaultSubmitText;
        }
      }
    });
  }
});




