import './style.css';
import { initArcadeMonitor } from './arcade.js';

initArcadeMonitor();

// ---------- MOBILE DRAWER ----------
const menuBtn = document.getElementById('menuToggle');
const drawer = document.getElementById('mobileDrawer');

if (menuBtn && drawer) {
  menuBtn.addEventListener('click', () => {
    const isHidden = drawer.hasAttribute('hidden');
    if (isHidden) {
      drawer.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      drawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// ---------- POWER-UP CARDS & INSPECTOR ----------
const TOOL_DETAILS = {
  chatty: {
    badge: 'EQUIPPED: CHATTY',
    title: 'Chatty — Instant Lead Reply & Booking',
    desc: 'Answers website forms and WhatsApp inquiries in under 15 seconds, asks 2–3 qualifying questions, and drops booked jobs straight onto your calendar and Google Sheet.',
    apps: 'WhatsApp · Gmail · Sheets',
    save: '6–10 hrs / wk',
    defaultApps: ['WhatsApp', 'Gmail'],
  },
  docuextract: {
    badge: 'EQUIPPED: DOCUEXTRACT',
    title: 'DocuExtract — Zero-Typing PDF & Invoice Entry',
    desc: 'Reads supplier PDFs, receipts, and emailed work orders, checks totals, and posts clean line items into QuickBooks, Xero, or Google Sheets automatically.',
    apps: 'Gmail · QuickBooks / Xero · Sheets',
    save: '7–12 hrs / wk',
    defaultApps: ['Gmail', 'QuickBooks / Xero'],
  },
  quotecalc: {
    badge: 'EQUIPPED: QUOTE CALC',
    title: 'Quote Calc — Instant, Mistake-Free Estimates',
    desc: 'Turns your pricing rules, labor rates, and material markups into clean customer quotes sent via Gmail or WhatsApp in seconds—no spreadsheet hunting.',
    apps: 'Google Sheets · Gmail · WhatsApp',
    save: '5–8 hrs / wk',
    defaultApps: ['Google Sheets', 'Gmail'],
  },
  privatedocs: {
    badge: 'EQUIPPED: PRIVATE DOCS',
    title: 'Private Docs — Private Team Manual Q&A',
    desc: 'Staff ask plain-English questions about SOPs, warranties, or pricing rules and get instant, cited answers—without sharing company files publicly.',
    apps: 'WhatsApp · Gmail · Internal Docs',
    save: '4–6 hrs / wk',
    defaultApps: ['WhatsApp', 'Gmail'],
  },
};

let activeToolKey = 'chatty';
const powerCards = document.querySelectorAll('.power-card');
const inspectorBadge = document.getElementById('inspectorBadge');
const inspectorTitle = document.getElementById('inspectorTitle');
const inspectorDesc = document.getElementById('inspectorDesc');
const inspectorApps = document.getElementById('inspectorApps');
const inspectorSave = document.getElementById('inspectorSave');
const sendToolToEstimatorBtn = document.getElementById('sendToolToEstimator');

function selectPowerTool(toolKey) {
  const info = TOOL_DETAILS[toolKey];
  if (!info) return;
  activeToolKey = toolKey;

  powerCards.forEach((card) => {
    const match = card.dataset.tool === toolKey;
    card.classList.toggle('is-equipped', match);
    const btn = card.querySelector('.equip-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', String(match));
      btn.textContent = match ? 'EQUIPPED' : 'EQUIP';
    }
  });

  if (inspectorBadge) inspectorBadge.textContent = info.badge;
  if (inspectorTitle) inspectorTitle.textContent = info.title;
  if (inspectorDesc) inspectorDesc.textContent = info.desc;
  if (inspectorApps) inspectorApps.textContent = info.apps;
  if (inspectorSave) inspectorSave.textContent = info.save;
}

powerCards.forEach((card) => {
  card.addEventListener('click', () => {
    selectPowerTool(card.dataset.tool);
  });
});

document.querySelectorAll('[data-jump-tool]').forEach((link) => {
  link.addEventListener('click', () => {
    selectPowerTool(link.dataset.jumpTool);
  });
});

// ---------- $490+ ESTIMATOR ----------
const toolCheckboxes = Array.from(document.querySelectorAll('input[name="est_tool"]'));
const appCheckboxes = Array.from(document.querySelectorAll('input[name="est_app"]'));
const volumeRadios = Array.from(document.querySelectorAll('input[name="est_volume"]'));
const estTotalEl = document.getElementById('estTotal');
const estHoursEl = document.getElementById('estHours');
const estDeliveryEl = document.getElementById('estDelivery');
const estBreakdownEl = document.getElementById('estBreakdown');
const applyEstimateBtn = document.getElementById('applyEstimateBtn');

let currentEstimate = null;

function updateEstimator() {
  const selectedTools = toolCheckboxes.filter((cb) => cb.checked);
  const selectedApps = appCheckboxes.filter((cb) => cb.checked);
  const activeVol = volumeRadios.find((r) => r.checked) || volumeRadios[1];

  const lines = [];
  let total = 0;
  let baseHours = 0;

  if (selectedTools.length === 0) {
    lines.push({ label: 'Pick at least 1 Power-Up to calculate', price: '$490+', isDiscount: false });
    if (estTotalEl) estTotalEl.textContent = '$490+';
    if (estHoursEl) estHoursEl.textContent = '5–10 hrs / week';
    if (estDeliveryEl) estDeliveryEl.textContent = '5–7 DAYS';
    currentEstimate = null;
  } else {
    selectedTools.forEach((cb) => {
      const price = Number(cb.dataset.price || 490);
      const hrs = Number(cb.dataset.hours || 5);
      const name = cb.parentElement.querySelector('strong')?.textContent || cb.value;
      total += price;
      baseHours += hrs;
      lines.push({ label: `${name} setup`, price: `$${price}`, isDiscount: false });
    });

    if (selectedTools.length >= 2) {
      total -= 100;
      lines.push({ label: 'Multi-tool Quick Win bundle', price: '-$100', isDiscount: true });
    }

    const extraApps = Math.max(0, selectedApps.length - 2);
    if (extraApps > 0) {
      const appFee = extraApps * 75;
      total += appFee;
      lines.push({ label: `${extraApps} extra app bridge${extraApps > 1 ? 's' : ''}`, price: `+$${appFee}`, isDiscount: false });
    } else {
      const count = selectedApps.length;
      lines.push({ label: `${count} app connection${count === 1 ? '' : 's'} included`, price: '$0', isDiscount: false });
    }

    const volExtra = Number(activeVol?.dataset.extra || 0);
    const volMult = Number(activeVol?.dataset.mult || 1);
    if (volExtra > 0) {
      total += volExtra;
      lines.push({ label: 'High-volume routing & checks', price: `+$${volExtra}`, isDiscount: false });
    }

    const minHours = Math.max(3, Math.round(baseHours * volMult * 0.85));
    const maxHours = Math.max(minHours + 2, Math.round(baseHours * volMult * 1.3));
    const delivery = selectedTools.length >= 2 ? '7–10 DAYS' : '5–7 DAYS';

    if (estTotalEl) estTotalEl.textContent = `$${total.toLocaleString()}`;
    if (estHoursEl) estHoursEl.textContent = `${minHours}–${maxHours} hrs / week`;
    if (estDeliveryEl) estDeliveryEl.textContent = delivery;

    currentEstimate = {
      tools: selectedTools.map((cb) => cb.parentElement.querySelector('strong')?.textContent || cb.value),
      apps: selectedApps.map((cb) => cb.value),
      total: `$${total.toLocaleString()}`,
      hours: `${minHours}–${maxHours} hrs / week`,
      delivery,
    };
  }

  if (estBreakdownEl) {
    estBreakdownEl.innerHTML = '';
    lines.forEach((line) => {
      const li = document.createElement('li');
      if (line.isDiscount) li.classList.add('is-discount');
      const left = document.createElement('span');
      left.textContent = line.label;
      const right = document.createElement('span');
      right.textContent = line.price;
      li.append(left, right);
      estBreakdownEl.append(li);
    });
  }
}

[...toolCheckboxes, ...appCheckboxes, ...volumeRadios].forEach((input) => {
  input.addEventListener('change', updateEstimator);
});
updateEstimator();

if (sendToolToEstimatorBtn) {
  sendToolToEstimatorBtn.addEventListener('click', () => {
    toolCheckboxes.forEach((cb) => {
      cb.checked = cb.value === activeToolKey;
    });
    const defaults = TOOL_DETAILS[activeToolKey]?.defaultApps || [];
    if (defaults.length) {
      appCheckboxes.forEach((cb) => {
        cb.checked = defaults.includes(cb.value);
      });
    }
    updateEstimator();
    document.getElementById('estimator')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// ---------- ATTACH ESTIMATE TO CONTACT FORM ----------
const attachedBox = document.getElementById('attachedEstimateBox');
const attachedText = document.getElementById('attachedEstimateText');
const clearEstimateBtn = document.getElementById('clearEstimateBtn');
const estimateHiddenInput = document.getElementById('contact-estimate-input');

function attachEstimateToContact() {
  if (!currentEstimate) {
    // Ensure at least the active Power-Up is checked if user unchecked all
    const first = toolCheckboxes[0];
    if (first) {
      first.checked = true;
      updateEstimator();
    }
  }
  if (!currentEstimate) return;

  const appsLabel = currentEstimate.apps.length ? currentEstimate.apps.join(', ') : 'No apps selected yet';
  const summary = `${currentEstimate.tools.join(' + ')} | Apps: ${appsLabel} | Est. ${currentEstimate.total} one-time (~${currentEstimate.hours} saved)`;

  if (attachedText) attachedText.textContent = summary;
  if (attachedBox) attachedBox.hidden = false;
  if (estimateHiddenInput) estimateHiddenInput.value = summary;

  // Sync app checkboxes inside the contact form
  document.querySelectorAll('#contactForm input[name="apps"]').forEach((cb) => {
    cb.checked = currentEstimate.apps.includes(cb.value);
  });

  // Reset success banner if user previously submitted
  const form = document.getElementById('contactForm');
  const success = document.getElementById('contactSuccess');
  if (form && success) {
    form.hidden = false;
    success.hidden = true;
  }

  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  document.getElementById('contact-name')?.focus({ preventScroll: true });
}

if (applyEstimateBtn) {
  applyEstimateBtn.addEventListener('click', attachEstimateToContact);
}

if (clearEstimateBtn && attachedBox && estimateHiddenInput) {
  clearEstimateBtn.addEventListener('click', () => {
    attachedBox.hidden = true;
    estimateHiddenInput.value = '';
  });
}

// ---------- FAQ ACCORDION EXPAND / COLLAPSE ALL ----------
const faqList = document.getElementById('faqAccordion');
const faqToggleAllBtn = document.getElementById('faqToggleAll');

if (faqList && faqToggleAllBtn) {
  const syncToggleBtn = () => {
    const items = Array.from(faqList.querySelectorAll(':scope > details'));
    const allOpen = items.length > 0 && items.every((d) => d.open);
    faqToggleAllBtn.setAttribute('aria-expanded', String(allOpen));
  };

  faqToggleAllBtn.addEventListener('click', () => {
    const expand = faqToggleAllBtn.getAttribute('aria-expanded') !== 'true';
    faqList.querySelectorAll(':scope > details').forEach((d) => {
      d.open = expand;
    });
    syncToggleBtn();
  });

  faqList.addEventListener(
    'toggle',
    (e) => {
      if (e.target.matches('#faqAccordion > details')) {
        syncToggleBtn();
      }
    },
    { capture: true }
  );
}

// ---------- COPY EMAIL UTILITY ----------
const copyEmailBtn = document.getElementById('copyEmailBtn');
const copyFeedback = document.getElementById('copyFeedback');

if (copyEmailBtn && copyFeedback) {
  copyEmailBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('contact@attersap.com');
      copyFeedback.textContent = 'Copied contact@attersap.com to clipboard!';
    } catch {
      copyFeedback.textContent = 'Email: contact@attersap.com';
    }
  });
}

// ---------- CONTACT FORM VALIDATION & ACCESSIBLE ARIA SYNC ----------
const contactForm = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');
const successSummary = document.getElementById('successSummary');
const mailtoLaunchBtn = document.getElementById('mailtoLaunchBtn');
const copySummaryBtn = document.getElementById('copySummaryBtn');
const summaryCopyFeedback = document.getElementById('summaryCopyFeedback');
const resetContactBtn = document.getElementById('resetContactBtn');

if (contactForm) {
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);

  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy
      .querySelectorAll('[role="img"][aria-label]')
      .forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 450);
  };

  const syncAria = (el, announce = false, forceCheck = false) => {
    if (!el.matches?.('input, select, textarea') || el.type === 'hidden') return;
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid') || (forceCheck && !el.validity.valid)
      : !el.validity.valid && (forceCheck || dirtyState.get(el)?.hasBlurred);

    if (!supportsUserInvalid && (forceCheck || dirtyState.get(el)?.hasBlurred)) {
      el.classList.toggle('user-invalid-fallback', invalid);
      el.classList.toggle('user-valid-fallback', !invalid && el.value.trim().length > 0);
    }

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  contactForm.querySelectorAll('input, select, textarea').forEach((el) => {
    if (el.type !== 'hidden') el.setAttribute('aria-invalid', 'false');
  });

  contactForm.addEventListener(
    'blur',
    (e) => {
      const el = e.target;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasBlurred = true;
      dirtyState.set(el, st);
      syncAria(el, true);
    },
    true
  );

  contactForm.addEventListener('input', (e) => {
    const el = e.target;
    const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    st.hasInteracted = true;
    dirtyState.set(el, st);
    if (el.hasAttribute('aria-invalid')) {
      syncAria(el, false);
    }
  });

  contactForm.addEventListener(
    'invalid',
    (e) => {
      announced.add(e.target);
      syncAria(e.target, false, true);
    },
    true
  );

  let lastPayloadText = '';

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const controls = Array.from(contactForm.elements).filter(
      (el) => el.matches?.('input, textarea, select') && el.type !== 'hidden'
    );

    if (!contactForm.checkValidity()) {
      controls.forEach((el) => syncAria(el, false, true));
      const firstInvalid = controls.find((el) => !el.validity.valid);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const company = String(formData.get('company') || '').trim();
    const apps = formData.getAll('apps').map(String);
    const message = String(formData.get('message') || '').trim();
    const estimate = String(formData.get('estimate') || '').trim();

    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      company ? `Business: ${company}` : null,
      apps.length ? `Apps used: ${apps.join(', ')}` : null,
      estimate ? `Estimator Selection: ${estimate}` : null,
      '',
      'Busywork to automate:',
      message,
    ].filter((line) => line !== null);

    lastPayloadText = bodyLines.join('\n');
    const subject = `AtterSap Quick Win Check — ${company || name}`;
    const mailtoHref = `mailto:contact@attersap.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastPayloadText)}`;

    if (successSummary) {
      successSummary.textContent = `Thanks, ${name}! Click "Open in Email App" to send your request to contact@attersap.com, or copy your summary below.`;
    }
    if (mailtoLaunchBtn) {
      mailtoLaunchBtn.setAttribute('href', mailtoHref);
    }
    if (summaryCopyFeedback) {
      summaryCopyFeedback.textContent = '';
    }

    contactForm.hidden = true;
    if (contactSuccess) {
      contactSuccess.hidden = false;
      contactSuccess.focus();
    }
  });

  if (copySummaryBtn && summaryCopyFeedback) {
    copySummaryBtn.addEventListener('click', async () => {
      if (!lastPayloadText) return;
      try {
        await navigator.clipboard.writeText(`To: contact@attersap.com\n\n${lastPayloadText}`);
        summaryCopyFeedback.textContent = 'Copied full message summary to clipboard!';
      } catch {
        summaryCopyFeedback.textContent = 'Copy failed — please use "Open in Email App" or email contact@attersap.com.';
      }
    });
  }

  if (resetContactBtn && contactSuccess) {
    resetContactBtn.addEventListener('click', () => {
      contactSuccess.hidden = true;
      contactForm.hidden = false;
      document.getElementById('contact-name')?.focus();
    });
  }
}
