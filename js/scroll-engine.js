(() => {
  // 1. Staggered Scroll-Triggered Reveal Observer
  const revealEls = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = entry.target.getAttribute('data-delay') || '0';
        entry.target.style.transitionDelay = delay + 'ms';
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
        if (entry.target.classList.contains('pricing-card')) {
          const clearDelay = () => {
            entry.target.style.transitionDelay = '0ms';
          };
          setTimeout(clearDelay, Number(delay) + 850);
          entry.target.addEventListener('pointerenter', clearDelay, { once: true });
        }
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });

  revealEls.forEach((el) => observer.observe(el));

  // 1b + 1c + 2. Unified Frame-Locked Smooth Scroll, Section Gating, Horizontal Track & Scroll-Spy Engine
  const baseLayerEl = document.getElementById('base-layer');
  const servicesSec = document.getElementById('services');
  const servicesAccordion = document.querySelector('.services-accordion');
  const projectsRunway = document.getElementById('projects-runway');
  const projectsSec = document.getElementById('projects');
  const projectsTrack = document.getElementById('projects-track');
  const pricingEl = document.getElementById('pricing');
  const customizeEl = document.getElementById('customize');
  const contactEl = document.getElementById('contact');
  const mainEl = document.querySelector('main');
  const modalEl = document.getElementById('lightbox-modal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isInitialScrollLocked = !reducedMotion;
  if (reducedMotion) {
    document.documentElement.classList.remove('scroll-locked');
  }

  const projectsLeadBuffer = 120;
  const projectsTailBuffer = 140;
  const projectsScrollFactor = 1.6;
  let lastRenderedProjectsX = NaN;

  const sectionIds = ['home', 'quote', 'services', 'projects', 'pricing', 'customize', 'contact', 'reviews'];
  const darkSections = new Set(['home', 'projects', 'customize']);
  const navLinks = document.querySelectorAll('.nav-link');
  const navHighlighter = document.getElementById('nav-highlighter');
  const brandWordmark = document.getElementById('brand-wordmark');
  const brandLogo = document.getElementById('brand-logo');
  const menuBtn = document.getElementById('mobile-menu-btn');

  let currentActiveNav = 'home';
  let lastMatchedSection = '';

  const quoteSecEl = document.getElementById('quote');
  const quoteTextEl = document.getElementById('quote-text');
  const quotePlainText = quoteTextEl ? quoteTextEl.textContent.trim() : '';

  const splitQuoteIntoLines = () => {
    if (!quoteTextEl || !quotePlainText || reducedMotion) return;
    const words = quotePlainText.split(/\s+/);
    quoteTextEl.innerHTML = words.map((w) => `<span style="display:inline-block;">${w}</span>`).join(' ');
    const wordSpans = Array.from(quoteTextEl.children);
    const lines = [];
    let currentTop = null;
    let currentLine = [];
    for (let i = 0; i < wordSpans.length; i++) {
      const top = wordSpans[i].offsetTop;
      if (currentTop === null || Math.abs(top - currentTop) <= 4) {
        currentTop = currentTop === null ? top : currentTop;
        currentLine.push(words[i]);
      } else {
        lines.push(currentLine.join(' '));
        currentTop = top;
        currentLine = [words[i]];
      }
    }
    if (currentLine.length) lines.push(currentLine.join(' '));
    quoteTextEl.innerHTML = lines
      .map((line, idx) => `<span class="quote-line-mask"><span class="quote-line-inner" style="--l-idx: ${idx}">${line}</span></span>`)
      .join('');
  };

  splitQuoteIntoLines();

  const bounds = {
    quotePin: 0,
    servicesTop: 0,
    projectsTop: 0,
    projectsPinEnd: 0,
    projectSnapStops: [],
    maxTranslate: 0,
    pricingTop: 0,
    customizeTop: 0,
    contactTop: 0,
    maxScroll: 0,
    docHeight: 0,
    sections: [],
  };

  const getPageTop = (el) => (el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0);

  const recomputeBounds = () => {
    if (baseLayerEl) {
      baseLayerEl.style.top = (window.innerHeight - baseLayerEl.offsetHeight) + 'px';
      bounds.quotePin = Math.max(0, baseLayerEl.offsetHeight - window.innerHeight);
      bounds.servicesTop = baseLayerEl.offsetHeight;
    }
    if (projectsRunway && projectsTrack && !reducedMotion) {
      bounds.maxTranslate = Math.max(0, projectsTrack.scrollWidth - window.innerWidth);
      const runwayHeight = window.innerHeight + projectsLeadBuffer + bounds.maxTranslate * projectsScrollFactor + projectsTailBuffer;
      projectsRunway.style.height = runwayHeight + 'px';
      bounds.projectsTop = getPageTop(projectsRunway);
      bounds.projectsPinEnd = bounds.projectsTop + Math.max(0, runwayHeight - window.innerHeight);

      const allPanels = Array.from(projectsTrack.querySelectorAll('.projects-panel'));
      const stops = [bounds.projectsTop];
      for (let i = 1; i < allPanels.length - 1; i++) {
        const tx = Math.min(bounds.maxTranslate, allPanels[i].offsetLeft);
        stops.push(Math.round(bounds.projectsTop + projectsLeadBuffer + tx * projectsScrollFactor));
      }
      if (bounds.projectsPinEnd > bounds.projectsTop) {
        stops.push(bounds.projectsPinEnd);
      }
      bounds.projectSnapStops = stops;
    } else {
      bounds.maxTranslate = 0;
      bounds.projectsTop = getPageTop(projectsRunway || projectsSec);
      bounds.projectsPinEnd = bounds.projectsTop;
      bounds.projectSnapStops = [bounds.projectsTop];
    }
    bounds.pricingTop = getPageTop(pricingEl);
    bounds.customizeTop = getPageTop(customizeEl);
    bounds.contactTop = getPageTop(contactEl);
    bounds.docHeight = document.documentElement.scrollHeight;
    bounds.maxScroll = Math.max(0, bounds.docHeight - window.innerHeight);

    bounds.sections = [];
    for (let i = 0; i < sectionIds.length; i++) {
      const id = sectionIds[i];
      if (id === 'projects' && projectsRunway) {
        bounds.sections.push({ id, top: bounds.projectsTop, bottom: bounds.projectsTop + projectsRunway.offsetHeight });
        continue;
      }
      const sec = document.getElementById(id);
      if (!sec) continue;
      const top = getPageTop(sec);
      bounds.sections.push({ id, top, bottom: top + sec.offsetHeight });
    }
  };

  const renderProjectsAt = (y) => {
    if (!projectsRunway || !projectsTrack || reducedMotion) return;
    const scrolled = Math.max(0, y - bounds.projectsTop);
    const horizontalScrolled = Math.min(bounds.maxTranslate, Math.max(0, (scrolled - projectsLeadBuffer) / projectsScrollFactor));
    const x = -horizontalScrolled;
    if (Number.isNaN(lastRenderedProjectsX) || Math.abs(x - lastRenderedProjectsX) >= 0.05) {
      lastRenderedProjectsX = x;
      projectsTrack.style.transform = `translate3d(${x}px, 0, 0)`;
    }
  };

  const setActiveNav = (sectionId) => {
    let nextNav = currentActiveNav;
    if (['home', 'services', 'projects', 'pricing', 'customize', 'contact'].includes(sectionId)) {
      nextNav = sectionId;
    } else if (sectionId === 'reviews') {
      nextNav = 'contact';
    }
    if (sectionId === lastMatchedSection && nextNav === currentActiveNav) return;
    lastMatchedSection = sectionId;
    currentActiveNav = nextNav;

    const isDarkBg = darkSections.has(sectionId);
    if (headerEl) {
      headerEl.classList.toggle('is-mobile-dark', isDarkBg);
    }
    if (brandWordmark) {
      brandWordmark.classList.toggle('is-dark-ink', !isDarkBg);
    }
    if (brandLogo) {
      brandLogo.classList.toggle('is-dark-ink', !isDarkBg);
    }
    if (menuBtn) {
      menuBtn.classList.toggle('text-dark-on-surface', isDarkBg);
      menuBtn.classList.toggle('border-dark-outline', isDarkBg);
      menuBtn.classList.toggle('text-light-on-surface', !isDarkBg);
      menuBtn.classList.toggle('border-light-outline-variant', !isDarkBg);
    }
    document.querySelectorAll('.mobile-nav-link').forEach((mLink) => {
      mLink.classList.toggle('is-active', mLink.getAttribute('data-mobile-nav-link') === currentActiveNav);
    });

    let activeLink = null;
    navLinks.forEach((link) => {
      const isTarget = link.getAttribute('data-nav-link') === currentActiveNav;
      link.classList.remove(
        'bg-light-primary', 'text-light-on-primary', 'border-light-primary',
        'bg-dark-primary', 'text-dark-on-primary', 'border-dark-primary',
        'border-transparent', 'text-light-on-surface', 'text-dark-on-surface'
      );
      link.classList.add('border-transparent');
      if (isTarget) {
        activeLink = link;
        link.classList.add(isDarkBg ? 'text-dark-on-primary' : 'text-light-on-primary');
      } else {
        link.classList.add(isDarkBg ? 'text-dark-on-surface' : 'text-light-on-surface');
      }
    });

    if (navHighlighter && activeLink && activeLink.offsetWidth > 0) {
      navHighlighter.style.width = activeLink.offsetWidth + 'px';
      navHighlighter.style.height = activeLink.offsetHeight + 'px';
      navHighlighter.style.transform = `translate3d(${activeLink.offsetLeft}px, -50%, 0)`;
      navHighlighter.style.backgroundColor = isDarkBg ? '#F2EFE9' : '#111312';
      navHighlighter.style.opacity = '1';
    }
  };

  const updateHeaderScrollState = (y) => {
    if (!headerEl) return;
    headerEl.classList.toggle('is-mobile-scrolled', y > 12);
  };

  const updateNavFromY = (y) => {
    updateHeaderScrollState(y);
    if (y >= bounds.maxScroll - 4 && bounds.maxScroll > 0) {
      setActiveNav('contact');
      return;
    }
    const probe = y + 28;
    let matchedId = 'home';
    for (let i = bounds.sections.length - 1; i >= 0; i--) {
      const s = bounds.sections[i];
      if (probe >= s.top && probe < s.bottom) {
        matchedId = s.id;
        break;
      }
    }
    setActiveNav(matchedId);
  };

  const updateNavFromScroll = () => updateNavFromY(window.scrollY);

  if (servicesAccordion) {
    let lastMouseX = null;
    let lastMouseY = null;
    servicesAccordion.addEventListener('mousemove', (e) => {
      if (lastMouseX === null || e.clientX !== lastMouseX || e.clientY !== lastMouseY) {
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        servicesAccordion.classList.add('allow-hover');
      }
    }, { passive: true });

    const servicePillars = Array.from(servicesAccordion.querySelectorAll('.service-pillar'));
    servicePillars.forEach((pillar) => {
      pillar.addEventListener('click', (e) => {
        if (window.innerWidth >= 768) return;
        const arrowClicked = Boolean(e.target.closest('.service-meta .material-symbols-outlined'));
        const wasExpanded = pillar.classList.contains('is-expanded');
        if (wasExpanded && arrowClicked) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        servicePillars.forEach((p) => {
          if (p !== pillar) p.classList.remove('is-expanded');
        });
        pillar.classList.toggle('is-expanded', !wasExpanded);
      }, true);
    });
  }

  let isProgrammaticNavScroll = false;
  let servicesRevealDone = false;
  let isServicesRevealing = false;
  let servicesRevealTimer = null;
  let isQuoteWriting = false;
  let quoteWriteStarted = false;
  let navScrollTimer = null;
  let navSwitchTimer = null;

  const triggerServicesReveal = (withHold = true) => {
    if (!servicesSec || servicesRevealDone) return;
    servicesRevealDone = true;
    servicesSec.classList.add('services-revealed');
    clearTimeout(servicesRevealTimer);
    if (withHold && !reducedMotion) {
      isServicesRevealing = true;
      servicesRevealTimer = setTimeout(() => {
        isServicesRevealing = false;
      }, 950);
    } else {
      isServicesRevealing = false;
    }
  };

  const reverseServicesReveal = () => {
    if (!servicesSec || !servicesRevealDone) return;
    servicesRevealDone = false;
    isServicesRevealing = false;
    clearTimeout(servicesRevealTimer);
    servicesSec.classList.remove('services-revealed');
  };

  // Engine state (frame-rate independent smooth scroll)
  let targetY = window.scrollY;
  let renderY = window.scrollY;
  let engineRaf = 0;
  let lastEngineTime = 0;
  let lastEngineWriteAt = 0;

  const headerEl = document.querySelector('header');
  const boxSelector = '.pricing-card, #reviews article, #contact .bg-light-surface-container-low, .customize-pill';
  const navExitBoxes = reducedMotion
    ? []
    : Array.from(document.querySelectorAll(boxSelector));
  const navExitTargets = reducedMotion
    ? []
    : Array.from(document.querySelectorAll(
        'main h1, main h2, main h3, main p, main blockquote, main label, main .arrow-fill-btn, main .signature-role, main #signature-block img, main .service-meta, main #customize-status-badge'
      )).filter((el) => (
        !el.classList.contains('vertical-pillar-text') &&
        !el.closest('.service-hover-copy') &&
        !el.closest('#lightbox-modal') &&
        !el.closest('#projects-runway') &&
        !el.closest(boxSelector)
      ));
  const navExitedState = new Uint8Array(navExitTargets.length);
  const boxExitedState = new Uint8Array(navExitBoxes.length);
  for (let i = 0; i < navExitTargets.length; i++) navExitTargets[i].classList.add('nav-exit-target');
  for (let i = 0; i < navExitBoxes.length; i++) navExitBoxes[i].classList.add('nav-exit-target');
  const nextTargetStates = new Uint8Array(navExitTargets.length);
  const nextBoxStates = new Uint8Array(navExitBoxes.length);

  let navTextExitArmed = false;

  const updateNavTextExit = () => {
    if (reducedMotion || !navTextExitArmed) return;
    const isMobile = window.innerWidth < 768;
    const scrollY = window.scrollY;

    // Pass 1: Batched DOM reads ONLY (prevents forced synchronous reflow during scroll)
    const navBottom = headerEl ? Math.round(headerEl.getBoundingClientRect().bottom) : 64;
    const exitLine = isMobile ? navBottom - 16 : navBottom;

    for (let i = 0; i < navExitTargets.length; i++) {
      const el = navExitTargets[i];
      const wasExited = navExitedState[i] === 1;
      if (scrollY <= 2 || (isMobile && (el.tagName === 'H1' || el.tagName === 'H2' || el.classList.contains('service-meta')))) {
        nextTargetStates[i] = 0;
        continue;
      }
      const naturalTop = el.getBoundingClientRect().top + (wasExited ? 20 : 0);
      if (!wasExited && naturalTop <= exitLine) {
        nextTargetStates[i] = 1;
      } else if (wasExited && naturalTop > exitLine + 4) {
        nextTargetStates[i] = 0;
      } else {
        nextTargetStates[i] = wasExited ? 1 : 0;
      }
    }

    for (let i = 0; i < navExitBoxes.length; i++) {
      const wasExited = boxExitedState[i] === 1;
      if (scrollY <= 2) {
        nextBoxStates[i] = 0;
        continue;
      }
      const rect = navExitBoxes[i].getBoundingClientRect();
      const naturalTop = rect.top + (wasExited ? 20 : 0);
      const twoThirdsY = naturalTop + rect.height * (2 / 3);
      if (!wasExited && twoThirdsY <= navBottom) {
        nextBoxStates[i] = 1;
      } else if (wasExited && twoThirdsY > navBottom + 4) {
        nextBoxStates[i] = 0;
      } else {
        nextBoxStates[i] = wasExited ? 1 : 0;
      }
    }

    // Pass 2: Batched DOM writes ONLY for elements whose state changed
    for (let i = 0; i < navExitTargets.length; i++) {
      const next = nextTargetStates[i];
      if (next !== navExitedState[i]) {
        navExitedState[i] = next;
        navExitTargets[i].classList.toggle('is-nav-exited', next === 1);
      }
    }
    for (let i = 0; i < navExitBoxes.length; i++) {
      const next = nextBoxStates[i];
      if (next !== boxExitedState[i]) {
        boxExitedState[i] = next;
        navExitBoxes[i].classList.toggle('is-nav-exited', next === 1);
      }
    }
  };

  const tickEngine = (now) => {
    if (!lastEngineTime) lastEngineTime = now - 16;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastEngineTime) / 1000));
    lastEngineTime = now;

    const diff = targetY - renderY;
    if (reducedMotion || Math.abs(diff) < 0.35) {
      renderY = targetY;
      engineRaf = 0;
      lastEngineTime = 0;
    } else {
      const alpha = 1 - Math.exp(-12 * dt);
      renderY += diff * alpha;
      engineRaf = requestAnimationFrame(tickEngine);
    }

    lastEngineWriteAt = performance.now();
    window.scrollTo({ top: renderY, behavior: 'instant' });

    if (servicesAccordion && servicesAccordion.classList.contains('allow-hover')) {
      servicesAccordion.classList.remove('allow-hover');
    }
    renderProjectsAt(renderY);
    updateNavFromY(renderY);
    updateNavTextExit();
  };

  const ensureEngineRunning = () => {
    if (!engineRaf) {
      lastEngineTime = performance.now() - 16;
      engineRaf = requestAnimationFrame(tickEngine);
    }
  };

  const jumpEngineTo = (y, smooth = true) => {
    const clamped = Math.round(Math.max(0, Math.min(bounds.maxScroll, y)));
    targetY = clamped;
    if (!smooth || reducedMotion) {
      if (engineRaf) {
        cancelAnimationFrame(engineRaf);
        engineRaf = 0;
        lastEngineTime = 0;
      }
      renderY = clamped;
      lastEngineWriteAt = performance.now();
      window.scrollTo({ top: clamped, behavior: 'instant' });
      renderProjectsAt(clamped);
      updateNavFromY(clamped);
      navTextExitArmed = true;
      updateNavTextExit();
    } else {
      navTextExitArmed = true;
      ensureEngineRunning();
    }
  };

  recomputeBounds();
  renderProjectsAt(renderY);
  updateNavFromY(renderY);

  window.addEventListener('load', () => {
    recomputeBounds();
    lastRenderedProjectsX = NaN;
    renderProjectsAt(renderY);
    lastMatchedSection = '';
    updateNavFromY(renderY);
  }, { once: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!quoteWriteStarted) splitQuoteIntoLines();
      recomputeBounds();
      lastRenderedProjectsX = NaN;
      renderProjectsAt(renderY);
      lastMatchedSection = '';
      updateNavFromY(renderY);
    });
  }

  let lastWindowWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastWindowWidth) {
      lastWindowWidth = window.innerWidth;
      if (!quoteWriteStarted) splitQuoteIntoLines();
    }
    recomputeBounds();
    targetY = Math.min(targetY, bounds.maxScroll);
    renderY = Math.min(renderY, bounds.maxScroll);
    lastRenderedProjectsX = NaN;
    renderProjectsAt(renderY);
    lastMatchedSection = '';
    updateNavFromY(renderY);
    updateNavTextExit();
  }, { passive: true });

  let touchActive = false;
  window.addEventListener('touchstart', () => {
    touchActive = true;
    cancelProjectSnap();
  }, { passive: true });
  window.addEventListener('touchend', () => {
    touchActive = false;
    if (projectsRunway && renderY >= bounds.projectsTop - 2 && renderY <= bounds.projectsPinEnd + 2) {
      scheduleProjectSnapAssist();
    }
  }, { passive: true });

  window.addEventListener('scroll', () => {
    if (isInitialScrollLocked) {
      targetY = 0;
      renderY = 0;
      if (window.scrollY !== 0) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return;
    }
    const y = window.scrollY;
    if (isQuoteWriting && !isProgrammaticNavScroll && baseLayerEl && y > bounds.quotePin + 2) {
      targetY = bounds.quotePin;
      renderY = bounds.quotePin;
      window.scrollTo({ top: bounds.quotePin, behavior: 'instant' });
      return;
    }
    if (isServicesRevealing && !isProgrammaticNavScroll && servicesSec && y > bounds.servicesTop + 2) {
      targetY = bounds.servicesTop;
      renderY = bounds.servicesTop;
      window.scrollTo({ top: bounds.servicesTop, behavior: 'instant' });
      return;
    }
    if (y > 4) navTextExitArmed = true;
    if (engineRaf || projectSnapRaf || (performance.now() - lastEngineWriteAt < 80 && Math.abs(y - renderY) <= 4)) return;
    targetY = y;
    renderY = y;
    if (servicesAccordion && servicesAccordion.classList.contains('allow-hover')) {
      servicesAccordion.classList.remove('allow-hover');
    }
    if (servicesSec && !isProgrammaticNavScroll && !isQuoteWriting) {
      if (y >= bounds.servicesTop - 40) triggerServicesReveal();
      else if (y < bounds.quotePin - 10) reverseServicesReveal();
    }
    renderProjectsAt(y);
    updateNavFromY(y);
    updateNavTextExit();
    if (window.innerWidth < 768 && !touchActive && !isProgrammaticNavScroll && projectsRunway && y >= bounds.projectsTop - 2 && y <= bounds.projectsPinEnd + 2) {
      scheduleProjectSnapAssist();
    }
  }, { passive: true });

  // Prevent Services auto-snap/locks from hijacking explicit anchor/nav link clicks
  const resolveAnchorDestY = (targetId) => {
    if (targetId === 'home') return 0;
    if (targetId === 'projects' && projectsRunway) return bounds.projectsTop;
    const targetEl = document.getElementById(targetId);
    return targetEl ? getPageTop(targetEl) : null;
  };

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href').slice(1);
      if (!targetId) return;
      const isMenuLink = Boolean(anchor.closest('header')) || anchor.id === 'hero-start-btn';
      isProgrammaticNavScroll = true;
      isQuoteWriting = false;
      clearTimeout(navScrollTimer);
      navScrollTimer = setTimeout(() => {
        isProgrammaticNavScroll = false;
      }, isMenuLink ? 420 : 1200);

      if (targetId === 'home') {
        reverseServicesReveal();
      } else if (['services', 'projects', 'pricing', 'customize', 'contact', 'reviews'].includes(targetId)) {
        triggerServicesReveal(false);
      }

      if (isMenuLink) {
        e.preventDefault();
        recomputeBounds();
        const destY = resolveAnchorDestY(targetId);
        if (destY === null) return;
        if (reducedMotion || !mainEl) {
          jumpEngineTo(destY, false);
          return;
        }
        clearTimeout(navSwitchTimer);
        mainEl.classList.add('is-nav-switching');
        navSwitchTimer = setTimeout(() => {
          jumpEngineTo(destY, false);
          requestAnimationFrame(() => {
            mainEl.classList.remove('is-nav-switching');
          });
        }, 145);
        return;
      }

      e.preventDefault();
      recomputeBounds();
      const destY = resolveAnchorDestY(targetId);
      if (destY === null) return;
      jumpEngineTo(destY, true);
    });
  });

  // Quote reveal observer
  if (quoteSecEl) {
    if (reducedMotion) {
      quoteSecEl.classList.add('quote-writing');
    } else {
      const quoteWriteObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !quoteWriteStarted) {
            quoteWriteStarted = true;
            isQuoteWriting = true;
            quoteSecEl.classList.add('quote-writing');
            setTimeout(() => {
              quoteSecEl.classList.add('quote-entrance-done');
            }, 1850);
            // Hold 2 seconds after the second-page entrance finishes before allowing transition to Services
            setTimeout(() => {
              isQuoteWriting = false;
            }, 3850);
            quoteWriteObserver.unobserve(quoteSecEl);
          }
        });
      }, { threshold: 0.35 });
      quoteWriteObserver.observe(quoteSecEl);
    }
  }

  if (servicesSec) {
    const servicesObserver = new IntersectionObserver((entries) => {
      if (isProgrammaticNavScroll) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting && !isQuoteWriting) {
          triggerServicesReveal();
        } else if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight * 0.85) {
          reverseServicesReveal();
        }
      });
    }, { threshold: 0.12 });
    servicesObserver.observe(servicesSec);
  }

  // Unified smooth wheel + boundary gating (zero passive-vs-nonpassive flicker, zero momentum bleed)
  let lastWheelAt = 0;
  let inertiaUntil = 0;
  let inertiaCapAt = 0;

  const startInertiaGuard = (now, baseMs = 240, maxCapMs = 600) => {
    inertiaUntil = now + baseMs;
    inertiaCapAt = now + maxCapMs;
  };

  const normalizeWheelDelta = (e) => {
    if (e.deltaMode === 1) return e.deltaY * 32;
    if (e.deltaMode === 2) return e.deltaY * window.innerHeight;
    return e.deltaY;
  };

  // Gentle idle-end ease-in-out snap assist for Projects horizontal panels
  let projectSnapTimer = null;
  let projectSnapRaf = 0;

  const cancelProjectSnap = () => {
    if (projectSnapTimer) {
      clearTimeout(projectSnapTimer);
      projectSnapTimer = null;
    }
    if (projectSnapRaf) {
      cancelAnimationFrame(projectSnapRaf);
      projectSnapRaf = 0;
    }
  };

  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const snapProjectsEaseInTo = (destY, duration = 560) => {
    cancelProjectSnap();
    if (reducedMotion || Math.abs(destY - renderY) < 4) return;
    if (engineRaf) {
      cancelAnimationFrame(engineRaf);
      engineRaf = 0;
      lastEngineTime = 0;
    }
    const startY = renderY;
    const delta = destY - startY;
    const startTime = performance.now();

    const tickSnap = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = easeInOutCubic(t);
      const current = startY + delta * eased;
      targetY = current;
      renderY = current;
      lastEngineWriteAt = performance.now();
      window.scrollTo({ top: current, behavior: 'instant' });
      renderProjectsAt(current);
      updateNavFromY(current);
      updateNavTextExit();
      if (t < 1) {
        projectSnapRaf = requestAnimationFrame(tickSnap);
      } else {
        projectSnapRaf = 0;
        targetY = destY;
        renderY = destY;
      }
    };
    projectSnapRaf = requestAnimationFrame(tickSnap);
  };

  const scheduleProjectSnapAssist = () => {
    if (reducedMotion || !projectsRunway || isProgrammaticNavScroll) return;
    cancelProjectSnap();
    projectSnapTimer = setTimeout(() => {
      projectSnapTimer = null;
      if (engineRaf) {
        // Wait until smooth scroll engine settles before starting ease-in assist
        scheduleProjectSnapAssist();
        return;
      }
      const stops = bounds.projectSnapStops || [];
      if (!stops.length) return;
      if (renderY < bounds.projectsTop - 2 || renderY > bounds.projectsPinEnd + 2) return;

      let nearest = stops[0];
      let minDist = Math.abs(renderY - nearest);
      for (let i = 1; i < stops.length; i++) {
        const d = Math.abs(renderY - stops[i]);
        if (d < minDist) {
          minDist = d;
          nearest = stops[i];
        }
      }
      if (minDist > 6) {
        snapProjectsEaseInTo(nearest, 580);
      }
    }, 260);
  };

  window.addEventListener('touchmove', (e) => {
    if (isInitialScrollLocked) {
      e.preventDefault();
    }
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (!isInitialScrollLocked) return;
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' ', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
    }
  });

  window.addEventListener('wheel', (e) => {
    if (isInitialScrollLocked) {
      e.preventDefault();
      targetY = 0;
      renderY = 0;
      return;
    }
    if (modalEl && !modalEl.classList.contains('hidden')) return;
    const reviewModalCheck = document.getElementById('review-modal');
    if (reviewModalCheck && !reviewModalCheck.classList.contains('hidden')) return;
    if (isProgrammaticNavScroll) return;

    e.preventDefault();
    const step = normalizeWheelDelta(e);
    if (Math.abs(step) < 0.25) return;

    const now = performance.now();
    const dt = now - lastWheelAt;
    lastWheelAt = now;

    // Absorb continuous trackpad inertia tails (dt < 90ms) at section boundaries
    if (now < inertiaUntil) {
      if (dt < 90 && now < inertiaCapAt) {
        inertiaUntil = Math.min(inertiaCapAt, now + 100);
        return;
      }
      if (dt < 90) return;
      inertiaUntil = 0;
    }

    cancelProjectSnap();

    const down = step > 0;
    const up = step < 0;
    if (document.documentElement.scrollHeight !== bounds.docHeight) {
      recomputeBounds();
    }
    const y = targetY;
    const { quotePin, servicesTop, projectsTop, projectsPinEnd, pricingTop, customizeTop, contactTop, maxScroll } = bounds;

    // 1. Home -> Quote stop (allow free scroll up back to Home)
    if (baseLayerEl && down && y < quotePin - 2 && y + step >= quotePin - 2) {
      targetY = quotePin;
      startInertiaGuard(now, 240, 560);
      ensureEngineRunning();
      return;
    }

    // 2. Quote <-> Services boundary
    if (baseLayerEl && down && y >= quotePin - 4 && y < servicesTop - 4) {
      if (isQuoteWriting) {
        startInertiaGuard(now, 200, 440);
        return;
      }
      triggerServicesReveal();
      targetY = servicesTop;
      startInertiaGuard(now, 320, 640);
      ensureEngineRunning();
      return;
    }
    if (baseLayerEl && up && y > servicesTop + 6 && y + step <= servicesTop + 6) {
      triggerServicesReveal();
      targetY = servicesTop;
      startInertiaGuard(now, 240, 540);
      ensureEngineRunning();
      return;
    }
    if (baseLayerEl && up && y <= servicesTop + 6 && y > quotePin + 6) {
      reverseServicesReveal();
      targetY = quotePin;
      startInertiaGuard(now, 320, 640);
      ensureEngineRunning();
      return;
    }

    // 2.5 Services <-> Projects boundary
    if (servicesSec && projectsSec) {
      if (down && isServicesRevealing && y >= servicesTop - 4) {
        targetY = servicesTop;
        startInertiaGuard(now, 240, 540);
        ensureEngineRunning();
        return;
      }
      if (down && y >= servicesTop - 4 && y < projectsTop - 2 && y + step >= projectsTop - 10) {
        targetY = projectsTop;
        startInertiaGuard(now, 280, 580);
        ensureEngineRunning();
        return;
      }
      if (up && y > projectsTop + 6 && y + step <= projectsTop + 6) {
        targetY = projectsTop;
        startInertiaGuard(now, 240, 540);
        ensureEngineRunning();
        return;
      }
      if (up && y <= projectsTop + 6 && y > servicesTop + 2) {
        targetY = servicesTop;
        startInertiaGuard(now, 280, 580);
        ensureEngineRunning();
        return;
      }
    }

    // 3. Projects horizontal runway: free scroll with gentle ease-in snap assist at idle end
    if (projectsRunway && pricingEl && customizeEl) {
      if (up && y > projectsTop + 2 && y <= projectsTop + projectsLeadBuffer && y + step < projectsTop) {
        targetY = projectsTop;
        startInertiaGuard(now, 200, 460);
        ensureEngineRunning();
        return;
      }
      if (down && y >= projectsTop && y < projectsPinEnd - 1 && y + step >= projectsPinEnd - 1) {
        targetY = projectsPinEnd;
        startInertiaGuard(now, 260, 560);
        ensureEngineRunning();
        return;
      }
      if (down && y >= projectsPinEnd - 1 && y < pricingTop - 2) {
        startInertiaGuard(now, 420, 760);
        snapProjectsEaseInTo(pricingTop, 740);
        return;
      }
      if (up && y > pricingTop + 6 && y + step <= pricingTop + 6) {
        targetY = pricingTop;
        startInertiaGuard(now, 240, 540);
        ensureEngineRunning();
        return;
      }
      if (up && y <= pricingTop + 6 && y > projectsPinEnd + 2) {
        startInertiaGuard(now, 420, 760);
        snapProjectsEaseInTo(projectsPinEnd, 740);
        return;
      }
      if (down && y >= pricingTop - 4 && y < customizeTop - 2 && y + step >= customizeTop - 10) {
        targetY = customizeTop;
        startInertiaGuard(now, 280, 580);
        ensureEngineRunning();
        return;
      }
      if (up && y > customizeTop + 6 && y + step <= customizeTop + 6) {
        targetY = customizeTop;
        startInertiaGuard(now, 240, 540);
        ensureEngineRunning();
        return;
      }
      if (up && y <= customizeTop + 6 && y > pricingTop + 2) {
        targetY = pricingTop;
        startInertiaGuard(now, 280, 580);
        ensureEngineRunning();
        return;
      }
    }

    // 4. Customize -> Contact boundary
    if (customizeEl && contactEl) {
      if (down && y >= customizeTop - 4 && y < contactTop - 2 && y + step >= contactTop - 10) {
        targetY = contactTop;
        startInertiaGuard(now, 240, 540);
        ensureEngineRunning();
        return;
      }
    }

    // Default smooth wheel accumulation
    targetY = Math.max(0, Math.min(maxScroll, y + step));
    ensureEngineRunning();
    if (projectsRunway && targetY >= projectsTop && targetY <= projectsPinEnd) {
      scheduleProjectSnapAssist();
    }
  }, { passive: false });

  // 3. Mobile Navigation Drawer (smooth expand/collapse + auto-close on outside touch or scroll)
  const mobileMenu = document.getElementById('mobile-menu');
  const menuBtnIcon = menuBtn ? menuBtn.querySelector('.material-symbols-outlined') : null;

  const setMobileMenuOpen = (isOpen) => {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    if (headerEl) headerEl.classList.toggle('is-menu-open', isOpen);
    if (menuBtnIcon) menuBtnIcon.textContent = isOpen ? 'close' : 'menu';
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('is-open');
      setMobileMenuOpen(!isOpen);
    });
    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMobileMenu);
    });
    document.addEventListener('pointerdown', (e) => {
      if (!mobileMenu.classList.contains('is-open')) return;
      if (headerEl && headerEl.contains(e.target)) return;
      closeMobileMenu();
    }, { passive: true });
    window.addEventListener('wheel', () => {
      if (mobileMenu.classList.contains('is-open')) closeMobileMenu();
    }, { passive: true });
    window.addEventListener('touchmove', () => {
      if (mobileMenu.classList.contains('is-open')) closeMobileMenu();
    }, { passive: true });
    window.addEventListener('scroll', () => {
      if (mobileMenu.classList.contains('is-open')) closeMobileMenu();
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  const unlockInitialScroll = () => {
    if (!isInitialScrollLocked) return;
    isInitialScrollLocked = false;
    targetY = 0;
    renderY = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.classList.remove('scroll-locked');
    recomputeBounds();
    updateNavFromY(0);
    navTextExitArmed = true;
    updateNavTextExit();
  };

  window.ArchiVis = Object.assign(window.ArchiVis || {}, {
    recomputeBounds,
    unlockInitialScroll,
  });
})();
