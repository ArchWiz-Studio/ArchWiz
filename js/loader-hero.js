(() => {
  // 8. Sky Loading Screen Dismissal & Post-Loader Hero Entrance
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const counterEls = document.querySelectorAll('[data-count-target]');
  if (!prefersReducedMotion) {
    counterEls.forEach((el) => {
      const suffix = el.getAttribute('data-count-suffix') || '';
      el.textContent = '0' + suffix;
    });
  }

  const heroStartBtn = document.getElementById('hero-start-btn');
  if (prefersReducedMotion && heroStartBtn) {
    heroStartBtn.classList.remove('is-sphere-hidden');
  }

  const animateHeroStartBtn = () => {
    if (!heroStartBtn || prefersReducedMotion) return;
    // Measure natural full pill width before collapsing back to green sphere
    heroStartBtn.classList.remove('is-sphere-hidden', 'is-sphere-pop');
    const fullWidth = Math.ceil(heroStartBtn.getBoundingClientRect().width);
    heroStartBtn.classList.add('is-sphere-hidden');
    void heroStartBtn.offsetWidth;

    // 1. Pop in as a 36px green sphere after subtitle appears
    setTimeout(() => {
      heroStartBtn.classList.remove('is-sphere-hidden');
      heroStartBtn.classList.add('is-sphere-pop');

      // 2. Expand from green sphere to default pill size
      setTimeout(() => {
        heroStartBtn.style.width = '36px';
        void heroStartBtn.offsetWidth;
        heroStartBtn.classList.remove('is-sphere-pop');
        heroStartBtn.classList.add('is-pill-expanding');
        heroStartBtn.style.width = fullWidth + 'px';

        setTimeout(() => {
          heroStartBtn.style.width = '';
          heroStartBtn.classList.remove('is-pill-expanding');
        }, 600);
      }, 260);
    }, 820);
  };

  const startHeroEntrance = () => {
    requestAnimationFrame(() => {
      document.body.classList.remove('hero-pending');
    });
    if (prefersReducedMotion) {
      if (window.ArchiVis && window.ArchiVis.unlockInitialScroll) window.ArchiVis.unlockInitialScroll();
      return;
    }

    setTimeout(() => {
      if (window.ArchiVis && window.ArchiVis.unlockInitialScroll) window.ArchiVis.unlockInitialScroll();
    }, 1900);

    animateHeroStartBtn();

    counterEls.forEach((el) => {
      const target = parseInt(el.getAttribute('data-count-target'), 10) || 0;
      const suffix = el.getAttribute('data-count-suffix') || '';
      const delay = Math.round((parseInt(el.getAttribute('data-count-delay'), 10) || 850) * 0.6);
      const duration = 1350;

      setTimeout(() => {
        const animStart = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - animStart) / duration);
          const eased = 1 - Math.pow(1 - progress, 4);
          const current = Math.round(target * eased);
          el.textContent = current + suffix;
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = target + suffix;
          }
        };
        requestAnimationFrame(tick);
      }, delay);
    });
  };

  const pageLoader = document.getElementById('page-loader');
  if (pageLoader) {
    const loaderSlides = Array.from(pageLoader.querySelectorAll('.loader-slide'));
    let dismissed = false;

    if (prefersReducedMotion || loaderSlides.length <= 1) {
      pageLoader.classList.add('is-fading', 'hidden');
      startHeroEntrance();
    } else {
      let slideIdx = 0;
      const stepMs = 175;
      let cycleFinished = false;
      let pageLoaded = document.readyState === 'complete';

      const runExpandDismiss = () => {
        if (dismissed || !cycleFinished || !pageLoaded) return;
        dismissed = true;
        // 1. Enlarge last image seamlessly to fill hero viewport with zero black gradient
        pageLoader.classList.add('is-expanding');
        // 2. Once expanded full-bleed, hand off seamlessly to #home and trigger scrim + menu + typography + green sphere
        setTimeout(() => {
          pageLoader.classList.add('hidden');
          startHeroEntrance();
        }, 780);
      };

      const cycleTimer = setInterval(() => {
        slideIdx += 1;
        if (slideIdx >= loaderSlides.length - 1) {
          slideIdx = loaderSlides.length - 1;
          loaderSlides.forEach((s, i) => s.classList.toggle('is-active', i === slideIdx));
          clearInterval(cycleTimer);
          cycleFinished = true;
          setTimeout(runExpandDismiss, 140);
          return;
        }
        loaderSlides.forEach((s, i) => s.classList.toggle('is-active', i === slideIdx));
      }, stepMs);

      if (!pageLoaded) {
        window.addEventListener('load', () => {
          pageLoaded = true;
          runExpandDismiss();
        }, { once: true });
        setTimeout(() => {
          pageLoaded = true;
          cycleFinished = true;
          clearInterval(cycleTimer);
          loaderSlides.forEach((s, i) => s.classList.toggle('is-active', i === loaderSlides.length - 1));
          runExpandDismiss();
        }, 3200);
      }
    }
  } else {
    startHeroEntrance();
  }
})();
