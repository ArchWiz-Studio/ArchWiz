(() => {
  // 5. Contact Form Submission Feedback & Pricing Plan Pre-fill
  const form = document.getElementById('inquiry-form');
  const status = document.getElementById('form-status');
  const briefTextarea = form ? form.querySelector('textarea') : null;
  const phoneInput = document.getElementById('inquiry-phone');
  const countrySelect = document.getElementById('inquiry-country-code');
  const countryFlagEl = document.getElementById('phone-country-flag');
  const countryDialEl = document.getElementById('phone-country-dial');
  const emailInput = document.getElementById('inquiry-email');
  const contactRuleHint = document.getElementById('contact-rule-hint');
  const flagSvgs = {
    IN: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#FF9933"/><rect y="6.67" width="30" height="6.67" fill="#FFFFFF"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.2" fill="none" stroke="#000080" stroke-width="0.9"/></svg>',
    US: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#B22234"/><path d="M0 3.08h30M0 6.15h30M0 9.23h30M0 12.31h30M0 15.38h30M0 18.46h30" stroke="#FFFFFF" stroke-width="1.54"/><rect width="12.5" height="10.8" fill="#3C3B6E"/></svg>',
    GB: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#FFFFFF" stroke-width="3.2"/><path d="M0 0l30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.4"/><path d="M15 0v20M0 10h30" stroke="#FFFFFF" stroke-width="5"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="3"/></svg>',
    AE: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#00732F"/><rect y="6.67" width="30" height="6.67" fill="#FFFFFF"/><rect y="13.33" width="30" height="6.67" fill="#000000"/><rect width="7.5" height="20" fill="#FF0000"/></svg>',
    CH: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#D52B1E"/><rect x="13" y="4" width="4" height="12" fill="#FFFFFF"/><rect x="9" y="8" width="12" height="4" fill="#FFFFFF"/></svg>',
    DE: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#000000"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.33" width="30" height="6.67" fill="#FFCE00"/></svg>',
    FR: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#FFFFFF"/><rect x="20" width="10" height="20" fill="#ED2939"/></svg>',
    AU: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#00008B"/><rect width="14" height="10" fill="#012169"/><path d="M7 0v10M0 5h14" stroke="#FFFFFF" stroke-width="2.4"/><path d="M7 0v10M0 5h14" stroke="#C8102E" stroke-width="1.3"/><circle cx="22" cy="6" r="1.5" fill="#FFFFFF"/><circle cx="24" cy="14" r="1.5" fill="#FFFFFF"/></svg>',
    SG: '<svg viewBox="0 0 30 20"><rect width="30" height="10" fill="#EF3340"/><rect y="10" width="30" height="10" fill="#FFFFFF"/><circle cx="7" cy="5" r="3.2" fill="#FFFFFF"/><circle cx="8.4" cy="5" r="2.7" fill="#EF3340"/></svg>',
    JP: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#FFFFFF"/><circle cx="15" cy="10" r="5.2" fill="#BC002D"/></svg>',
    CA: '<svg viewBox="0 0 30 20"><rect width="7.5" height="20" fill="#FF0000"/><rect x="7.5" width="15" height="20" fill="#FFFFFF"/><rect x="22.5" width="7.5" height="20" fill="#FF0000"/><rect x="13" y="6" width="4" height="8" fill="#FF0000"/></svg>',
  };
  const syncCountryDisplay = () => {
    if (!countrySelect || !countryFlagEl || !countryDialEl) return;
    const [iso, dial] = (countrySelect.value || 'IN|+91').split('|');
    countryDialEl.textContent = dial || '+91';
    if (flagSvgs[iso]) countryFlagEl.innerHTML = flagSvgs[iso];
  };
  if (countrySelect) {
    syncCountryDisplay();
    countrySelect.addEventListener('change', syncCountryDisplay);
  }
  document.querySelectorAll('[data-pricing-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const planName = btn.getAttribute('data-pricing-plan');
      if (briefTextarea && planName) {
        briefTextarea.value = `Interested in ${planName}. Project details: `;
      }
    });
  });
  if (phoneInput && emailInput) {
    const clearContactValidity = () => {
      phoneInput.setCustomValidity('');
      if (contactRuleHint) contactRuleHint.style.color = '';
    };
    phoneInput.addEventListener('input', clearContactValidity);
    emailInput.addEventListener('input', clearContactValidity);
  }
  if (form && status) {
    form.addEventListener('submit', (e) => {
      const hasPhone = phoneInput ? phoneInput.value.trim().length > 0 : false;
      const hasEmail = emailInput ? emailInput.value.trim().length > 0 : false;
      if (!hasPhone && !hasEmail) {
        e.preventDefault();
        if (phoneInput) {
          phoneInput.setCustomValidity('Please provide either a phone number or an email address.');
          phoneInput.reportValidity();
        }
        if (contactRuleHint) contactRuleHint.style.color = '#9E2A2B';
        return;
      }
      if (phoneInput) phoneInput.setCustomValidity('');
      if (!form.checkValidity()) return;
      e.preventDefault();
      if (contactRuleHint) contactRuleHint.style.color = '';
      status.classList.remove('hidden');
      form.reset();
      syncCountryDisplay();
    });
  }
})();
