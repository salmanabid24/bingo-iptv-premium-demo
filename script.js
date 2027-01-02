/* ==========================================================================
<<<<<<< HEAD
   BINGE IPTV — SITE INTERACTIONS
=======
   BINGE IPTV — HOMEPAGE DEMO INTERACTIONS
>>>>>>> c115b543edf18d71d563b17c277a132ab0b2f1af
   Vanilla JS · no dependencies
   ========================================================================== */

(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const header = $('#site-header');
  const nav = $('#main-nav');
  const menuToggle = $('#menu-toggle');
  const modal = $('#demo-modal');
  const modalTitle = $('#modal-title');
  const modalBody = $('#modal-body');
  const toast = $('#demo-toast');
  const toastText = $('#demo-toast-text');

  let toastTimer = null;
  let lastFocused = null;

  /* ------------------------------------------------------------------------
     Toast notification
  ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => { toast.hidden = true; }, 300);
    }, 3800);
  }

  /* ------------------------------------------------------------------------
     Header scroll state & copyright year
  ------------------------------------------------------------------------ */
  const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     Mobile navigation
  ------------------------------------------------------------------------ */
  function closeMenu() {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }

  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  $$('#main-nav a[href^="#"]').forEach(link => link.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => { if (window.innerWidth > 980) closeMenu(); });
  document.addEventListener('click', e => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
  });

  /* ------------------------------------------------------------------------
     Smooth scrolling with sticky-header offset
  ------------------------------------------------------------------------ */
  function scrollToTarget(selector) {
    const target = $(selector);
    if (!target) return;
    const offset = header.offsetHeight + 14;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  $$('[data-scroll-to], a[href^="#"]').forEach(el => {
    el.addEventListener('click', e => {
      const selector = el.dataset.scrollTo || el.getAttribute('href');
      if (!selector || selector === '#') return;
      if (selector.startsWith('#') && $(selector)) {
        e.preventDefault();
        closeMenu();
        scrollToTarget(selector);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Active navigation highlighting
  ------------------------------------------------------------------------ */
  const navLinks = $$('.main-nav .nav-link[href^="#"]');
  const tracked = navLinks.map(link => ({ link, section: $(link.getAttribute('href')) })).filter(x => x.section);

  if ('IntersectionObserver' in window && tracked.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(l => l.classList.remove('is-active'));
        const active = tracked.find(t => t.section === entry.target);
        if (active) active.link.classList.add('is-active');
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    tracked.forEach(t => navObserver.observe(t.section));
  }

  /* ------------------------------------------------------------------------
     Subtle reveal animations
  ------------------------------------------------------------------------ */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = $$([
    '.hero-copy', '.hero-stage',
    '.section-head', '.poster-rail', '.trending-layout',
    '.shows-feature', '.shows-rank', '.feature-bento',
    '.device-console', '.plan-grid', '.trial-inner', '.faq-grid', '.seo-grid'
  ].join(', '));

  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealTargets.forEach(el => el.setAttribute('data-reveal', ''));
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });
    revealTargets.forEach(el => revealObserver.observe(el));
    // Safety pass: ensure no reveal target can remain invisible
    const revealFallback = () => {
      revealTargets.forEach(el => {
        if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < window.innerHeight + 80) {
          el.classList.add('is-visible');
        }
      });
    };
    window.addEventListener('scroll', revealFallback, { passive: true });
    window.addEventListener('load', revealFallback);
  }

  /* ------------------------------------------------------------------------
     Poster showcase: filter tabs + rail arrows + keyboard navigation
  ------------------------------------------------------------------------ */
  const posterRail = $('#poster-rail');
  const posterCards = $$('.poster-card');
  $$('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.filter-tab').forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      const filter = tab.dataset.filter;
      posterCards.forEach(card => card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.type !== filter));
      if (posterRail) posterRail.scrollTo({ left: 0, behavior: 'smooth' });
    });
  });

  $$('[data-rail]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!posterRail) return;
      const step = posterRail.clientWidth * 0.72;
      posterRail.scrollBy({ left: btn.dataset.rail === 'next' ? step : -step, behavior: 'smooth' });
    });
  });

  if (posterRail) {
    posterRail.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); posterRail.scrollBy({ left: 220, behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); posterRail.scrollBy({ left: -220, behavior: 'smooth' }); }
    });
  }

  /* ------------------------------------------------------------------------
     Supported devices tabs (CLIENT CONTENT: device copy in this object)
  ------------------------------------------------------------------------ */
  const deviceData = {
    firetv: {
      kicker: 'FIRE TV / FIRESTICK',
      title: 'Amazon Fire TV & Firestick',
      desc: 'Stream Binge IPTV on Fire TV devices with a quick setup and a smooth remote-friendly experience.',
      list: ['Works with popular IPTV player apps on Fire TV', 'Fast setup using your login or playlist details', 'Great for HD and 4K streaming on your TV'],
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/FireTV_Stick_3rd_Gen.jpg/960px-FireTV_Stick_3rd_Gen.jpg',
      alt: 'Amazon Fire TV Stick 3rd generation with Alexa Voice Remote'
    },
    android: {
      kicker: 'ANDROID TV / GOOGLE TV',
      title: 'Android TV & Google TV',
      desc: 'Enjoy Binge IPTV on Android TV with flexible app options and a clean big-screen interface.',
      list: ['Compatible with leading Android TV IPTV players', 'Easy sign-in and quick channel loading', 'Ideal for Smart TVs, boxes, and Google TV devices'],
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Android_TV-based_Tracer_set_top_box.jpg/960px-Android_TV-based_Tracer_set_top_box.jpg',
      alt: 'Android TV set-top box device'
    },
    smarttv: {
      kicker: 'SAMSUNG / LG SMART TV',
      title: 'Samsung & LG Smart TV',
      desc: 'Enjoy Binge IPTV directly on your Smart TV with a clean, big-screen experience and easy setup.',
      list: ['Works with popular IPTV player apps available on Smart TVs', 'Simple login with your subscription details', 'Great for living-room 4K viewing'],
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/SamsungSmartTV.JPG/960px-SamsungSmartTV.JPG',
      alt: 'Samsung Smart TV'
    },
    appletv: {
      kicker: 'APPLE TV / tvOS',
      title: 'Apple TV',
      desc: 'Watch Binge IPTV on Apple TV with a premium, responsive experience built for the big screen.',
      list: ['Supports popular IPTV player apps on tvOS', 'Smooth navigation with the Apple TV remote', 'Beautiful playback for movies, series, and live TV'],
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Apple_TV_4K_and_Siri_Remote.jpg/960px-Apple_TV_4K_and_Siri_Remote.jpg',
      alt: 'Apple TV 4K box and Siri Remote'
    },
    mobile: {
      kicker: 'ANDROID & iOS',
      title: 'Mobile & Tablet',
      desc: 'Take Binge IPTV with you on phones and tablets for entertainment wherever you are.',
      list: ['Works with trusted mobile IPTV player apps', 'Easy access on Android and iOS devices', 'Perfect for watching on the go'],
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Samsung_Ecosystem_%28phone%2Ctablet%2Cwatch%29.jpg/960px-Samsung_Ecosystem_%28phone%2Ctablet%2Cwatch%29.jpg',
      alt: 'Smartphone and tablet devices'
    },
    boxes: {
      kicker: 'MAG / FORMULER',
      title: 'MAG Box & Formuler',
      desc: 'Use Binge IPTV on dedicated IPTV boxes for a stable, TV-first setup.',
      list: ['Supports portal and app-based setups', 'Reliable option for dedicated streaming devices', 'Simple configuration with provider details'],
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Lenovo_A30_Internet_TV_Set_Top_Box_-_Front_with_Remote_%286639767915%29.jpg/960px-Lenovo_A30_Internet_TV_Set_Top_Box_-_Front_with_Remote_%286639767915%29.jpg',
      alt: 'IPTV set-top box with remote control'
    }
  };

  const deviceConsole = $('.device-console');
  function selectDevice(key, sourceEl) {
    const data = deviceData[key];
    if (!data || !deviceConsole) return;
    $$('.device-tab').forEach(t => {
      const active = t.dataset.device === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    $$('.device-card[data-device]').forEach(c => {
      const active = c.dataset.device === key;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', String(active));
    });
    deviceConsole.dataset.device = key;
    const kicker = $('#device-kicker');
    const title = $('#device-title');
    const desc = $('#device-desc');
    const list = $('#device-list');
    const screenImg = $('#device-screen img');
    if (kicker) kicker.textContent = data.kicker;
    if (title) title.textContent = data.title;
    if (desc) desc.textContent = data.desc;
    if (list) list.innerHTML = data.list.map(item => `<li>${item}</li>`).join('');
    if (screenImg) {
      screenImg.src = data.image;
      screenImg.alt = data.alt;
    }
  }

  $$('.device-tab').forEach(tab => {
    tab.addEventListener('click', () => selectDevice(tab.dataset.device, tab));
  });
  $$('.device-card[data-device]').forEach(card => {
    card.addEventListener('click', () => {
      selectDevice(card.dataset.device, card);
      const panel = $('.device-console');
      if (panel && window.innerWidth < 980) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  /* ------------------------------------------------------------------------
     Subscription plan device selector (demo prices from original homepage)
  ------------------------------------------------------------------------ */
  const devicePrices = {
    1: [13.99, 27.99, 39.99],
    2: [19.99, 39.99, 59.99],
    3: [29.99, 49.99, 69.99],
    4: [34.99, 59.99, 89.99]
  };
  const planIndex = { '13.99': 0, '27.99': 1, '39.99': 2 };

  $$('#device-picker .picker-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const count = btn.dataset.devices;
      $$('#device-picker .picker-btn').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      $$('.plan-card').forEach(card => {
        const idx = planIndex[card.dataset.base];
        const amount = $('[data-price]', card);
        if (amount && idx !== undefined) amount.textContent = devicePrices[count][idx].toFixed(2);
        const period = $('.plan-price .period', card);
        if (period) period.textContent = `/ ${count} ${count === '1' ? 'device' : 'devices'}`;
      });
    });
  });

  /* ------------------------------------------------------------------------
     Modal (working buttons without fake checkout links)
  ------------------------------------------------------------------------ */
  function openModal(title, body) {
    lastFocused = document.activeElement;
    modalTitle.textContent = title;
    modalBody.textContent = body;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    $('.modal-close', modal).focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  $$('[data-close-modal]').forEach(el => el.addEventListener('click', closeModal));

  $$('[data-open-trial]').forEach(btn => {
    btn.addEventListener('click', () => {
      closeMenu();
      openModal(
        'Request Free Trial',
<<<<<<< HEAD
        'Trial availability and destination details are not connected in this build. Confirm the trial terms with the site owner before use.'
=======
        'This is a homepage design demo. The live trial request form will be connected once the client provides the destination and trial terms.'
>>>>>>> c115b543edf18d71d563b17c277a132ab0b2f1af
      );
    });
  });

  $$('[data-select-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.plan-card');
      const price = $('.amount', card)?.textContent || '';
      const period = $('.period', card)?.textContent || '';
      openModal(
        `${btn.dataset.selectPlan} Plan Selected`,
<<<<<<< HEAD
        `Selected: ${btn.dataset.selectPlan} plan ($${price} ${period}). Checkout destination is not connected in this build.`
=======
        `Demo selection: $${price} ${period}. Checkout is not part of this homepage demo — the live purchase flow will be connected after client sign-off.`
>>>>>>> c115b543edf18d71d563b17c277a132ab0b2f1af
      );
    });
  });

  /* ------------------------------------------------------------------------
     FAQ accordion
  ------------------------------------------------------------------------ */
  $$('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      $$('.accordion-trigger').forEach(t => {
        t.setAttribute('aria-expanded', 'false');
        t.nextElementSibling.hidden = true;
      });
      if (!expanded) {
        trigger.setAttribute('aria-expanded', 'true');
        trigger.nextElementSibling.hidden = false;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Future development items & demo notes (no fake links)
  ------------------------------------------------------------------------ */
  $$('[data-future-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      closeMenu();
<<<<<<< HEAD
      showToast(`"${btn.dataset.futurePage}" — destination to be confirmed.`);
=======
      showToast(`"${btn.dataset.futurePage}" is a future development item — this demo covers the homepage only.`);
>>>>>>> c115b543edf18d71d563b17c277a132ab0b2f1af
    });
  });

  $$('[data-demo-note]').forEach(btn => {
    btn.addEventListener('click', () => showToast(btn.dataset.demoNote));
  });

  /* Demo chip toggles visual markers for client-editable text areas */
  const demoChip = $('.demo-chip');
  if (demoChip) {
    demoChip.addEventListener('click', () => {
      const active = document.body.classList.toggle('show-editable');
      showToast(active
<<<<<<< HEAD
        ? 'Editable content markers shown.'
=======
        ? 'Editable content areas highlighted — every outlined block is ready for client copy.'
>>>>>>> c115b543edf18d71d563b17c277a132ab0b2f1af
        : 'Editable content markers hidden.');
    });
  }

  /* Global Escape key */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    closeMenu();
    if (!modal.hidden) closeModal();
  });
})();
