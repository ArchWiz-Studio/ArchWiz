(() => {
  // 6. Interactive Customize Section (Lighting, Paint, Furniture)
  const customizeImg = document.getElementById('customize-image');
  const customizeTint = document.getElementById('customize-tint');
  const customizeStatus = document.getElementById('customize-status');
  const lightBtns = document.querySelectorAll('.light-opt-btn');
  const paintBtns = document.querySelectorAll('.paint-opt-btn');
  const furnBtns = document.querySelectorAll('.furn-opt-btn');

  if (customizeImg && customizeTint && customizeStatus) {
    const custState = {
      light: 'day',
      lightLabel: 'Day',
      paintLabel: 'Limestone',
      furn: 'linen',
      furnLabel: 'Minimal Linen',
    };

    const updateCustomizeStatus = () => {
      customizeStatus.textContent = `${custState.lightLabel} · ${custState.paintLabel} · ${custState.furnLabel}`;
    };

    const dayImageSrc = customizeImg.src;
    ['./images/customize_sunset.jpg', './images/customize_night.jpg'].forEach((src) => {
      const preload = new Image();
      preload.src = src;
    });

    const swapCustomizeImage = (src) => {
      if (customizeImg.getAttribute('data-active-src') === src) return;
      customizeImg.setAttribute('data-active-src', src);
      customizeImg.style.opacity = '0.45';
      setTimeout(() => {
        customizeImg.src = src;
        customizeImg.style.opacity = '1';
      }, 120);
    };

    const setActiveButton = (buttons, activeAttr, activeVal) => {
      buttons.forEach((btn) => {
        const isMatch = btn.getAttribute(activeAttr) === activeVal;
        if (isMatch) {
          btn.classList.add('bg-dark-primary', 'text-dark-on-primary');
          btn.classList.remove('text-dark-on-surface', 'hover:bg-accent', 'hover:text-dark-on-secondary');
        } else {
          btn.classList.remove('bg-dark-primary', 'text-dark-on-primary');
          btn.classList.add('text-dark-on-surface', 'hover:bg-accent', 'hover:text-dark-on-secondary');
        }
      });
    };

    const resolveImageSrc = () => {
      if (custState.light === 'sunset') return './images/customize_sunset.jpg';
      if (custState.light === 'night') return './images/customize_night.jpg';
      return dayImageSrc;
    };

    lightBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        custState.light = btn.getAttribute('data-light-opt');
        custState.lightLabel = btn.getAttribute('data-light-label');
        setActiveButton(lightBtns, 'data-light-opt', custState.light);
        swapCustomizeImage(resolveImageSrc());
        updateCustomizeStatus();
      });
    });

    paintBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tint = btn.getAttribute('data-paint-tint');
        custState.paintLabel = btn.getAttribute('data-paint-label');
        customizeTint.style.backgroundColor = tint;
        paintBtns.forEach((b) => {
          if (b === btn) {
            b.classList.remove('border', 'border-dark-outline');
            b.classList.add('border-2', 'border-dark-primary');
          } else {
            b.classList.remove('border-2', 'border-dark-primary');
            b.classList.add('border', 'border-dark-outline');
          }
        });
        updateCustomizeStatus();
      });
    });

    furnBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        custState.furn = btn.getAttribute('data-furn-opt');
        custState.furnLabel = btn.getAttribute('data-furn-label');
        custState.light = 'day';
        custState.lightLabel = 'Day';
        setActiveButton(furnBtns, 'data-furn-opt', custState.furn);
        setActiveButton(lightBtns, 'data-light-opt', 'day');
        swapCustomizeImage(resolveImageSrc());
        updateCustomizeStatus();
      });
    });
  }
})();
