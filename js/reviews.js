(() => {
  // 5b. Client Reviews Selection & Modal Popup
  const reviewsGrid = document.getElementById('reviews-grid');
  const reviewPrevBtn = document.getElementById('review-prev-btn');
  const reviewNextBtn = document.getElementById('review-next-btn');
  const openReviewModalBtn = document.getElementById('open-review-modal');
  const reviewModal = document.getElementById('review-modal');
  const reviewModalClose = document.getElementById('review-modal-close');
  const reviewCancelBtn = document.getElementById('review-cancel-btn');
  const reviewForm = document.getElementById('review-form');
  const reviewEmailInput = document.getElementById('review-email-input');
  const reviewWorkInput = document.getElementById('review-work-input');
  const reviewDescInput = document.getElementById('review-desc-input');
  const reviewPreviewImg = document.getElementById('review-preview-img');
  const reviewPreviewInitials = document.getElementById('review-preview-initials');
  const reviewPreviewName = document.getElementById('review-preview-name');
  const starPickerBtns = Array.from(document.querySelectorAll('#review-star-picker [data-star-val]'));

  let activeReviewIdx = 0;
  const getReviewCards = () => Array.from(document.querySelectorAll('#reviews-grid [data-review-card]'));

  const setActiveReview = (idx) => {
    const cards = getReviewCards();
    if (!cards.length) return;
    activeReviewIdx = ((idx % cards.length) + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.classList.toggle('is-highlighted', i === activeReviewIdx);
    });
  };

  const bindReviewCardClick = (card) => {
    card.addEventListener('click', () => {
      const cards = getReviewCards();
      const idx = cards.indexOf(card);
      if (idx !== -1) setActiveReview(idx);
    });
  };
  getReviewCards().forEach(bindReviewCardClick);

  if (reviewPrevBtn) reviewPrevBtn.addEventListener('click', () => setActiveReview(activeReviewIdx - 1));
  if (reviewNextBtn) reviewNextBtn.addEventListener('click', () => setActiveReview(activeReviewIdx + 1));

  const deriveNameFromEmail = (email) => {
    const local = (email || '').split('@')[0] || '';
    const parts = local.replace(/[0-9]+/g, ' ').split(/[._\-+\s]+/).filter(Boolean);
    if (!parts.length) return 'Studio Client';
    return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join(' ');
  };

  const getInitials = (name) => {
    const words = (name || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return 'SC';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  const sha256Hex = async (str) => {
    if (!window.crypto || !window.crypto.subtle) return '';
    const buf = new TextEncoder().encode(str.trim().toLowerCase());
    const hash = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  let selectedStars = 5;
  const paintStarPicker = (count) => {
    starPickerBtns.forEach((btn) => {
      const val = Number(btn.getAttribute('data-star-val'));
      btn.classList.toggle('is-filled', val <= count);
    });
  };
  starPickerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedStars = Number(btn.getAttribute('data-star-val')) || 5;
      paintStarPicker(selectedStars);
    });
  });

  const gravatarProfileCache = new Map();
  let gravatarLookupTimer = null;

  const fetchGravatarProfile = async (emailVal, hex) => {
    const key = emailVal.toLowerCase();
    if (gravatarProfileCache.has(key)) return gravatarProfileCache.get(key);
    try {
      const res = await fetch(`https://www.gravatar.com/${hex}.json`, { mode: 'cors' });
      if (!res.ok) {
        gravatarProfileCache.set(key, null);
        return null;
      }
      const data = await res.json();
      const entry = data && Array.isArray(data.entry) ? data.entry[0] : null;
      const profile = entry
        ? {
            displayName: (entry.displayName || (entry.name && entry.name.formatted) || '').trim(),
            avatarUrl: entry.thumbnailUrl ? `${entry.thumbnailUrl}?s=128` : '',
          }
        : null;
      gravatarProfileCache.set(key, profile);
      return profile;
    } catch {
      gravatarProfileCache.set(key, null);
      return null;
    }
  };

  const syncReviewAuthorPreview = async () => {
    if (!reviewEmailInput || !reviewPreviewName || !reviewPreviewInitials || !reviewPreviewImg) return;
    const emailVal = reviewEmailInput.value.trim();
    const derivedName = emailVal ? deriveNameFromEmail(emailVal) : 'Name from email';
    const initials = emailVal ? getInitials(derivedName) : 'AV';
    reviewPreviewName.textContent = derivedName;
    reviewPreviewInitials.textContent = initials;
    clearTimeout(gravatarLookupTimer);
    if (emailVal && emailVal.includes('@')) {
      const hex = await sha256Hex(emailVal);
      if (hex) {
        reviewPreviewImg.onload = () => reviewPreviewImg.classList.remove('hidden');
        reviewPreviewImg.onerror = () => reviewPreviewImg.classList.add('hidden');
        reviewPreviewImg.src = `https://www.gravatar.com/avatar/${hex}?s=128&d=initials&name=${encodeURIComponent(derivedName)}`;
        gravatarLookupTimer = setTimeout(async () => {
          const profile = await fetchGravatarProfile(emailVal, hex);
          if (!profile || reviewEmailInput.value.trim() !== emailVal) return;
          if (profile.displayName) {
            reviewPreviewName.textContent = profile.displayName;
            reviewPreviewInitials.textContent = getInitials(profile.displayName);
          }
          if (profile.avatarUrl) {
            reviewPreviewImg.src = profile.avatarUrl;
          }
        }, 280);
        return;
      }
    }
    reviewPreviewImg.classList.add('hidden');
    reviewPreviewImg.removeAttribute('src');
  };
  if (reviewEmailInput) {
    reviewEmailInput.addEventListener('input', syncReviewAuthorPreview);
  }

  const openReviewModal = () => {
    if (!reviewModal) return;
    reviewModal.classList.remove('hidden');
    if (reviewEmailInput) reviewEmailInput.focus();
  };
  const closeReviewModal = () => {
    if (!reviewModal) return;
    reviewModal.classList.add('hidden');
  };
  if (openReviewModalBtn) openReviewModalBtn.addEventListener('click', openReviewModal);
  if (reviewModalClose) reviewModalClose.addEventListener('click', closeReviewModal);
  if (reviewCancelBtn) reviewCancelBtn.addEventListener('click', closeReviewModal);
  if (reviewModal) {
    reviewModal.addEventListener('click', (e) => {
      if (e.target === reviewModal) closeReviewModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && reviewModal && !reviewModal.classList.contains('hidden')) {
      closeReviewModal();
    }
  });

  if (reviewForm && reviewsGrid) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailVal = reviewEmailInput ? reviewEmailInput.value.trim() : '';
      const workVal = reviewWorkInput ? reviewWorkInput.value.trim() : '';
      const descVal = reviewDescInput ? reviewDescInput.value.trim() : '';
      if (!emailVal || !workVal || !descVal) return;

      const hex = await sha256Hex(emailVal);
      const profile = hex ? await fetchGravatarProfile(emailVal, hex) : null;
      const authorName = (profile && profile.displayName) || deriveNameFromEmail(emailVal);
      const initials = getInitials(authorName);
      const avatarUrl = (profile && profile.avatarUrl) || (hex ? `https://www.gravatar.com/avatar/${hex}?s=128&d=initials&name=${encodeURIComponent(authorName)}` : '');
      const nextNum = String(getReviewCards().length + 1).padStart(3, '0');
      const starPath = '<path d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.46l-5.87 3.08 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"/>';
      let starsHtml = '';
      for (let s = 1; s <= 5; s++) {
        const fillColor = s <= selectedStars ? 'currentColor' : '#D6D0C5';
        starsHtml += `<svg viewBox="0 0 24 24" aria-hidden="true" style="color:${fillColor}">${starPath}</svg>`;
      }

      const card = document.createElement('article');
      card.className = 'review-card animate-in';
      card.setAttribute('data-review-card', String(getReviewCards().length));
      card.innerHTML = `
        <div class="flex items-center justify-between gap-gutter-sm">
          <div class="review-stars" aria-label="${selectedStars} out of 5 stars">${starsHtml}</div>
          <span class="font-label text-label-sm text-light-outline tabular-nums">(${nextNum})</span>
        </div>
        <div class="mt-auto pt-gutter-lg">
          <p class="review-quote font-body text-body-md text-light-on-surface text-pretty mb-gutter-lg"></p>
          <div class="flex items-center gap-gutter-sm">
            <div class="review-avatar-wrap">
              <span class="review-avatar" aria-hidden="true"></span>
              ${avatarUrl ? `<img src="${avatarUrl}" alt="${authorName}" onerror="this.remove()">` : ''}
            </div>
            <div class="min-w-0">
              <p class="font-body text-body-md font-semibold text-light-on-surface"></p>
              <p class="font-body text-body-sm text-light-on-surface-variant"></p>
            </div>
          </div>
        </div>
      `;
      card.querySelector('.review-quote').textContent = `“${descVal}”`;
      card.querySelector('.review-avatar').textContent = initials;
      card.querySelector('.font-semibold').textContent = authorName;
      card.querySelector('.text-light-on-surface-variant').textContent = workVal;

      reviewsGrid.appendChild(card);
      bindReviewCardClick(card);
      setActiveReview(getReviewCards().length - 1);
      if (window.ArchiVis && window.ArchiVis.recomputeBounds) window.ArchiVis.recomputeBounds();

      reviewForm.reset();
      selectedStars = 5;
      paintStarPicker(5);
      syncReviewAuthorPreview();
      closeReviewModal();
    });
  }
})();
