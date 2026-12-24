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

  const loadImageUrl = (url) => new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = url;
  });

  const loadAssetsSequentially = async () => {
    const seqImgs = Array.from(document.querySelectorAll('img[data-src]'));
    seqImgs.sort((a, b) => Number(a.getAttribute('data-seq-order') || 99) - Number(b.getAttribute('data-seq-order') || 99));

    const groups = new Map();
    seqImgs.forEach((img) => {
      const order = Number(img.getAttribute('data-seq-order') || 99);
      if (!groups.has(order)) groups.set(order, []);
      groups.get(order).push(img);
    });

    const sortedOrders = Array.from(groups.keys()).sort((a, b) => a - b);
    for (const order of sortedOrders) {
      const batch = groups.get(order);
      await Promise.all(batch.map((el) => new Promise((resolve) => {
        const targetSrc = el.getAttribute('data-src');
        if (!targetSrc) {
          resolve();
          return;
        }
        el.onload = () => {
          if (typeof el.decode === 'function') {
            el.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
        };
        el.onerror = () => resolve();
        el.src = targetSrc;
        el.removeAttribute('data-src');
      })));
    }

    // Sequentially preload Customize lighting variants last
    await loadImageUrl('./images/customize_sunset.jpg');
    await loadImageUrl('./images/customize_night.jpg');
  };

  const startHeroEntrance = () => {
    requestAnimationFrame(() => {
      document.body.classList.remove('hero-pending');
    });
    loadAssetsSequentially();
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
  const heroBgImg = document.getElementById('hero-bg-image');
  if (pageLoader) {
    const loaderSlides = Array.from(pageLoader.querySelectorAll('.loader-slide'));
    const loopCount = Math.max(1, loaderSlides.length - 1); // Loop low-res slides only, excluding final hero slide
    let dismissed = false;

    if (prefersReducedMotion || loaderSlides.length <= 1) {
      pageLoader.classList.add('is-fading', 'hidden');
      startHeroEntrance();
    } else {
      let slideIdx = 0;
      let stepsCompleted = 0;
      const stepMs = 175;
      let minCycleDone = false;
      let heroLoaded = Boolean(heroBgImg && heroBgImg.complete && heroBgImg.naturalWidth > 0);
      let pageLoaded = document.readyState === 'complete';

      const tryDismissToHero = () => {
        if (dismissed || !minCycleDone || !heroLoaded || !pageLoaded) return;
        dismissed = true;
        clearInterval(cycleTimer);

        // Switch from looping low-res slides to the final hero slide, then expand full-bleed
        const heroSlideIdx = loaderSlides.length - 1;
        loaderSlides.forEach((s, i) => s.classList.toggle('is-active', i === heroSlideIdx));
        setTimeout(() => {
          pageLoader.classList.add('is-expanding');
          setTimeout(() => {
            pageLoader.classList.add('hidden');
            startHeroEntrance();
          }, 780);
        }, 120);
      };

      const cycleTimer = setInterval(() => {
        stepsCompleted += 1;
        if (stepsCompleted >= loopCount) {
          minCycleDone = true;
        }
        if (minCycleDone && heroLoaded && pageLoaded) {
          tryDismissToHero();
          return;
        }
        // Loop continuously over low-res slides (0 .. loopCount - 1), excluding hero slide
        slideIdx = (slideIdx + 1) % loopCount;
        loaderSlides.forEach((s, i) => s.classList.toggle('is-active', i === slideIdx));
      }, stepMs);

      if (heroBgImg && !heroLoaded) {
        heroBgImg.addEventListener('load', () => {
          heroLoaded = true;
          tryDismissToHero();
        }, { once: true });
        heroBgImg.addEventListener('error', () => {
          heroLoaded = true;
          tryDismissToHero();
        }, { once: true });
      }

      if (!pageLoaded) {
        window.addEventListener('load', () => {
          pageLoaded = true;
          tryDismissToHero();
        }, { once: true });
      }

      // Safety ceiling so a stalled network never locks the preloader indefinitely
      setTimeout(() => {
        heroLoaded = true;
        pageLoaded = true;
        minCycleDone = true;
        tryDismissToHero();
      }, 6000);
    }
  } else {
    startHeroEntrance();
  }
})();
