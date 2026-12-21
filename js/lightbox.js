(() => {
  // 4. Interactive Lightbox Modal for Exterior & Interior Cards
  const modal = document.getElementById('lightbox-modal');
  const modalImg = document.getElementById('lightbox-img');
  const modalTitle = document.getElementById('lightbox-title');
  const modalCategory = document.getElementById('lightbox-category');
  const modalMeta = document.getElementById('lightbox-meta');
  const modalNotes = document.getElementById('lightbox-notes');
  const closeBtn = document.getElementById('lightbox-close');
  const inquireBtn = document.getElementById('lightbox-inquire');

  const closeModal = () => {
    modal.classList.add('hidden');
  };

  const openProjectLightbox = (slideEl) => {
    if (!modal || !slideEl) return;
    modalImg.src = slideEl.getAttribute('data-image') || slideEl.src;
    modalImg.alt = slideEl.getAttribute('data-title') || '';
    modalTitle.textContent = slideEl.getAttribute('data-title') || '';
    modalCategory.textContent = slideEl.getAttribute('data-category') || '';
    modalMeta.textContent = `${slideEl.getAttribute('data-location') || ''} — ${slideEl.getAttribute('data-year') || ''}`;
    modalNotes.textContent = slideEl.getAttribute('data-notes') || '';
    modal.classList.remove('hidden');
  };

  document.querySelectorAll('[data-lightbox-trigger]').forEach((panel) => {
    panel.addEventListener('click', () => {
      openProjectLightbox(panel);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (inquireBtn) inquireBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });

  // 9. ArrowFillButton compact-layout touch press state (Hyperiux Vault behavior)
  const arrowFillButtons = document.querySelectorAll('.arrow-fill-btn');
  if (arrowFillButtons.length) {
    const compactQuery = window.matchMedia('(max-width: 1279px)');
    const ANIM_MS = 450;
    let isCompact = compactQuery.matches;

    const onCompactChange = (e) => {
      isCompact = e.matches;
      if (!isCompact) {
        arrowFillButtons.forEach((btn) => btn.setAttribute('data-pressed', 'false'));
      }
    };
    compactQuery.addEventListener('change', onCompactChange);

    arrowFillButtons.forEach((btn) => {
      let releaseTimer = null;
      const scheduleRelease = () => {
        if (releaseTimer) clearTimeout(releaseTimer);
        releaseTimer = setTimeout(() => {
          btn.setAttribute('data-pressed', 'false');
          releaseTimer = null;
        }, ANIM_MS);
      };

      btn.addEventListener('pointerdown', (e) => {
        if (!isCompact || e.pointerType === 'mouse') return;
        if (releaseTimer) {
          clearTimeout(releaseTimer);
          releaseTimer = null;
        }
        btn.setAttribute('data-pressed', 'true');
      });
      btn.addEventListener('pointerup', (e) => {
        if (!isCompact || e.pointerType === 'mouse') return;
        scheduleRelease();
      });
      btn.addEventListener('pointercancel', (e) => {
        if (!isCompact || e.pointerType === 'mouse') return;
        scheduleRelease();
      });
    });
  }
})();
