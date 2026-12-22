// Anasa website: shared behaviour for every page in site/.
// Each part runs only when its elements are on the page:
//   header hairline + mobile menu, the Light/Dark pill, fade-ins, the brand waves (canvases with
//   data-wave), the Home demo (#demo: Mom, Doctor, Partner), the mode switcher (#modes) and the
//   one-off prices in the visitor's currency ([data-price]).
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Header: hairline once the page scrolls; menu button below 1000px.
  const top = document.getElementById('top');
  if (top) {
    const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 8);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

    const btn = top.querySelector('.menu-btn'), links = document.getElementById('site-menu');
    const label = btn && btn.querySelector('.menu-label');
    const setOpen = (open, focusButton) => {
      top.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
      if (label) label.textContent = open ? 'Close' : 'Menu';
      if (!open && focusButton) btn.focus();
    };
    if (btn && links) {
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        setOpen(open, false);
        if (open) links.querySelector('a')?.focus({ preventScroll: true });
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && top.classList.contains('open')) setOpen(false, true);
      });
      document.addEventListener('click', e => {
        if (top.classList.contains('open') && !top.contains(e.target)) setOpen(false, false);
      });
      links.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false, false); });
      window.matchMedia('(min-width: 1000px)').addEventListener?.('change', e => { if (e.matches) setOpen(false, false); });
    }
  }

  // Light/Dark pill (founder, 21 Dec 2026): light unless the visitor picks
  // Dark here; never from the system setting. The choice is kept in
  // localStorage ('anasa-theme'); the script in <head> applies it before
  // the first paint. Dark sets data-theme="dark" on <html> and the theme
  // colour to the dark page.
  const themeButtons = [...document.querySelectorAll('[data-theme-set]')];
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const showTheme = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    themeButtons.forEach(b => b.setAttribute('aria-pressed', String((b.dataset.themeSet === 'dark') === dark)));
    if (themeColor) themeColor.setAttribute('content', dark ? '#141413' : '#FAF8F4');
  };
  themeButtons.forEach(b => b.addEventListener('click', () => {
    const dark = b.dataset.themeSet === 'dark';
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('anasa-theme', dark ? 'dark' : 'light'); } catch (e) { /* private mode: this page only */ }
    showTheme();
    if (typeof loop === 'function') loop();  // redraw the waves in the new blue
  }));
  showTheme();

  // Fade sections in as they arrive.
  const io = 'IntersectionObserver' in window && !reduce.matches
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  // The brand wave (FlowingWaveModel.swift): the mark's three strokes as ribbons.
  const RIBBONS = [
    { lane: -1, length: 24/32, wavelength: .44, crest: .62, speed: .50, opacity: .72, phase: 0 },
    { lane:  0, length: 1,     wavelength: .56, crest: .74, speed: .38, opacity: 1,   phase: 1.9 },
    { lane:  1, length: 21/32, wavelength: .38, crest: .56, speed: .62, opacity: .58, phase: 3.7 },
  ];
  const css = n => getComputedStyle(root).getPropertyValue(n).trim();
  function fit(cv) {
    const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
  }
  function drawWave(cv, t, level, lw, color) {
    const ctx = cv.getContext('2d'), r = cv.getBoundingClientRect();
    const w = r.width, h = r.height, d = cv.width / (w || 1);
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const amp = .22 + .78 * Math.min(Math.max(level, 0), 1);
    for (const rb of RIBBONS) {
      const spacing = h / 3.6, mid = h / 2 + rb.lane * spacing, crest = spacing * rb.crest * amp;
      const len = (w - 2 * lw) * rb.length, x0 = (w - len) / 2, lambda = Math.max(w * rb.wavelength, 1);
      const swell = 1 + .12 * Math.sin(t * .9 + rb.phase);
      ctx.globalAlpha = rb.opacity; ctx.beginPath();
      for (let x = 0; x <= len; x += 2) {
        // Centred ribbons that taper to nothing at both ends (no cut-off left edge).
        const env = Math.pow(Math.sin(Math.PI * Math.min(x / len, 1)), 1.3);
        const y = mid - crest * swell * env * Math.sin(2 * Math.PI * (x / lambda + rb.speed * t) + rb.phase);
        x ? ctx.lineTo(x0 + x, y) : ctx.moveTo(x0 + x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Waves: data-wave="hero" | "close" (ambient) or "voice" (follows the demo).
  const waves = [...document.querySelectorAll('canvas[data-wave]')];
  const resize = () => waves.forEach(fit);
  resize(); window.addEventListener('resize', resize);
  let level = 0, listening = false, looping = false, raf = 0;
  function loop() { if (!looping && waves.length) { looping = true; raf = requestAnimationFrame(frame); } }
  // Back from another app or tab: Safari may have dropped the waiting frame,
  // so ask for a new one instead of trusting it.
  function restart() { if (document.hidden) return; cancelAnimationFrame(raf); looping = false; loop(); }
  function frame(now) {
    looping = false;
    const t = now / 1000, accent = css('--accent');
    const voice = Math.max(0, Math.sin(t * 7.3)) * (.55 + .45 * Math.sin(t * 1.7));
    level += ((listening ? .25 + .75 * voice : 0) - level) * .2;
    for (const cv of waves) {
      const kind = cv.dataset.wave;
      // Reduce Motion: nothing travels sideways; the closing waves only
      // rise and settle slowly where they are.
      if (reduce.matches) drawWave(cv, 19.55, kind === 'voice' ? 0 : .5 + .3 * Math.sin(t * .8), kind === 'voice' ? 2 : 2.5, accent);
      else if (kind === 'voice') drawWave(cv, t, level, 2, accent);
      else if (kind === 'hero') drawWave(cv, t * .3, .55 + .2 * Math.sin(t * .4), 3, accent);
      else drawWave(cv, t * .25, .5, 2.5, accent);
    }
    if (!document.hidden) loop();
  }

  // Home demo (founder, 21 Dec 2026): three private messages, Mom, Doctor
  // and Partner. Each: what you say (fillers struck out), what Anása writes
  // on your device, and what that one message gives away. The headline
  // above it (#mom, "What you say to your mom stays with your mom.") names
  // whoever the tab is for. The clip starts when the demo scrolls into
  // view; until then, without JavaScript and with reduced motion it shows
  // the finished Mom scene.
  const demo = document.getElementById('demo');
  let setPaused = null;
  if (demo) {
    const ICONS = {
      msg: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
      mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
    };
    const SCENES = [
      { who: 'mom', app: 'Messages', icon: 'msg', chat: true, label: 'Anása writes, in your thread with Mom',
        raw: 'um mom, don’t tell anyone yet but I’m, uh, I’m proposing to Emma on Saturday, I’m so nervous I’ve already lost the ring twice',
        marked: '<s>um</s> mom, don’t tell anyone yet but <s>I’m, uh,</s> I’m proposing to Emma on Saturday, I’m so nervous I’ve already lost the ring twice',
        out: '<div class="thread"><p class="bubble me">Mom, don’t tell anyone yet, but I’m proposing to Emma on Saturday. I’m so nervous I’ve already lost the ring twice.</p><p class="receipt">Delivered</p></div>',
        gives: 'You’re proposing on Saturday, and Emma has no idea.' },
      { who: 'doctor', app: 'Mail', icon: 'mail', label: 'Anása writes, in an email to Dr. Patel',
        raw: 'hi Dr. Patel, um, I hurt my back doing, doing a dance video in the kitchen, can I come in this week, and if anyone asks it was skiing',
        marked: 'hi Dr. Patel, <s>um,</s> I hurt my back <s>doing,</s> doing a dance video in the kitchen, can I come in this week, and if anyone asks it was skiing',
        out: '<div class="paper"><p>Hi Dr. Patel, I hurt my back doing a dance video in the kitchen. Can I come in this week? And if anyone asks, it was skiing.</p></div>',
        gives: 'It definitely wasn’t skiing.' },
      { who: 'partner', app: 'Messages', icon: 'msg', chat: true, label: 'Anása writes, in your thread with your partner',
        raw: 'I said I was at the gym but, um, I was, I was getting a burger, okay, two burgers',
        marked: 'I said I was at the gym but, <s>um, I was,</s> I was getting a burger, okay, two burgers',
        out: '<div class="thread"><p class="bubble me">I said I was at the gym, but I was getting a burger. Okay, two burgers.</p><p class="receipt">Delivered</p></div>',
        gives: 'You weren’t at the gym.' },
    ];
    const said = document.getElementById('said'), out = document.getElementById('out');
    const written = document.getElementById('written'), stateText = document.getElementById('stateText');
    const punch = document.getElementById('mom'), outLabel = document.getElementById('outLabel');
    const whos = punch ? [...punch.querySelectorAll('.who')] : [];
    const appName = document.getElementById('appName'), appIcon = document.getElementById('appIcon');
    const gives = document.getElementById('gives');
    const tabs = [...demo.querySelectorAll('.tabs button')], pauseBtn = document.getElementById('pause'), pauseIcon = document.getElementById('pauseIcon');
    const segs = [...demo.querySelectorAll('.demo-progress b')];
    let scene = 0, run = 0, paused = reduce.matches;
    // Every scene's text is laid out at once (stacked, only one shown), so the
    // card keeps the height of the longest and never jumps while it plays.
    const ghost = document.getElementById('ghost');
    ghost.textContent = SCENES.reduce((a, s) => s.raw.length > a.length ? s.raw : a, '') + ' w';
    written.innerHTML = SCENES.map(s => '<div>' + s.out + '</div>').join('');
    gives.innerHTML = SCENES.map(s => '<p class="lead">' + s.gives + '</p>').join('');
    const outs = [...written.children], giveLines = [...gives.children];
    const showOut = i => outs.forEach((o, j) => o.classList.toggle('on', j === i));
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    // Word timing is fixed (not random), so each scene's length is known
    // and the timeline segment fills in step with it.
    const wordMs = w => 140 + Math.min(w.length, 8) * 9;
    const T = { lead: 500, settle: 450, write: 700, hold: 5200 };
    const length = s => T.lead + s.raw.split(' ').reduce((a, w) => a + wordMs(w), 0) + T.settle + T.write + T.hold;
    const progress = (i, ms) => segs.forEach((b, j) => {
      b.style.transition = 'none';
      b.style.transform = `scaleX(${j < i || (j === i && !ms) ? 1 : 0})`;
      if (j === i && ms) { void b.offsetWidth; b.style.transition = `transform ${ms}ms linear`; b.style.transform = 'scaleX(1)'; }
    });

    const frameOf = i => {
      const s = SCENES[i];
      appName.textContent = s.app; appIcon.innerHTML = ICONS[s.icon]; outLabel.textContent = s.label;
      demo.classList.toggle('chat', !!s.chat);
      whos.forEach(w => { w.textContent = s.who; });
      giveLines.forEach((g, j) => g.classList.toggle('on', j === i));
      tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      if (punch) punch.classList.remove('hit');
    };
    const showFinal = i => {
      const s = SCENES[i]; frameOf(i); progress(i, 0);
      listening = false; demo.classList.remove('listening'); stateText.textContent = s.chat ? 'Sent' : 'Written';
      said.innerHTML = s.marked; showOut(i); out.classList.add('show');
    };
    async function play(i, token) {
      const s = SCENES[i];
      frameOf(i); progress(i, length(s));
      listening = false; demo.classList.remove('listening'); said.innerHTML = '';
      out.classList.remove('show');
      listening = true; demo.classList.add('listening'); stateText.textContent = 'Listening';
      said.innerHTML = '<span class="caret"></span>'; loop();
      await sleep(T.lead); if (token !== run) return;
      let text = '';
      for (const w of s.raw.split(' ')) {
        text += (text ? ' ' : '') + w;
        said.textContent = text; said.insertAdjacentHTML('beforeend', '<span class="caret"></span>');
        await sleep(wordMs(w)); if (token !== run) return;
      }
      await sleep(T.settle); if (token !== run) return;
      listening = false; demo.classList.remove('listening'); stateText.textContent = 'Writing';
      said.innerHTML = s.marked;
      await sleep(T.write); if (token !== run) return;
      showOut(i); out.classList.add('show');
      stateText.textContent = s.chat ? 'Sent' : 'Written';
      if (punch) punch.classList.add('hit');
      await sleep(T.hold); if (token !== run) return;
      scene = (i + 1) % SCENES.length; play(scene, token);
    }
    // Nothing plays until the demo is on screen; until then it shows the
    // finished Mom scene.
    let seen = !('IntersectionObserver' in window);
    const start = i => { scene = i; run++; if (paused || !seen) showFinal(i); else play(i, run); };
    tabs.forEach((b, j) => b.addEventListener('click', () => { seen = true; start(j); }));
    setPaused = p => {
      paused = p;
      pauseBtn.setAttribute('aria-label', p ? 'Play the example' : 'Pause the example');
      pauseIcon.innerHTML = p ? '<path d="M3 1.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L4.2 1.1A.8.8 0 0 0 3 1.8z"/>'
                              : '<rect x="2" y="1.5" width="3.6" height="11" rx="1"/><rect x="8.4" y="1.5" width="3.6" height="11" rx="1"/>';
      start(scene);
    };
    pauseBtn.addEventListener('click', () => { seen = true; setPaused(!paused); });
    setPaused(paused);
    if (!seen) {
      const seer = new IntersectionObserver(es => {
        if (!es.some(e => e.isIntersecting)) return;
        seer.disconnect();
        setTimeout(() => { if (seen) return; seen = true; start(0); }, 900);
      }, { threshold: 0.35 });
      seer.observe(demo);
    }
  }

  // How it works: an example per mode (what was said, what Anása writes).
  // Picking a mode shows that example; nothing plays by itself.
  const modes = document.getElementById('modes');
  if (modes) {
    const buttons = [...modes.querySelectorAll('.mode-bar button')];
    const outs = [...modes.querySelectorAll('.mode-out > div')];
    const pick = i => {
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      outs.forEach((o, j) => o.classList.toggle('on', j === i));
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    pick(Math.max(0, buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true')));
  }

  loop();
  window.addEventListener('resize', loop);
  document.addEventListener('visibilitychange', restart);
  window.addEventListener('pageshow', restart);
  reduce.addEventListener?.('change', () => { if (reduce.matches && setPaused) setPaused(true); loop(); });
  // The one-off prices (founder decisions, 17 and 20 Dec 2026): Pro is
  // 19.99 in the visitor's currency, as the App Store charges it.
  // [data-price] is Pro; a data-price that names an amount (data-price="N.NN",
  // see build-site.py) shows that amount. £ for the UK, € for
  // the eurozone, $ otherwise. Guessed in the browser from the time zone,
  // then the region in navigator.languages: no network call, no IP lookup.
  // The HTML says $19.99, so the page reads right without JavaScript.
  const prices = document.querySelectorAll('[data-price]');
  if (prices.length) {
    const AMOUNT = '19.99';
    const EURO = new Set(['AT', 'BE', 'BG', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT',
      'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES', 'MC', 'SM', 'VA', 'AD', 'ME', 'XK']);
    const UK = new Set(['GB', 'UK', 'IM', 'JE', 'GG']);
    const ZONES = {
      'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Isle_of_Man': 'GB', 'Europe/Jersey': 'GB',
      'Europe/Guernsey': 'GB', 'Europe/Vienna': 'AT', 'Europe/Brussels': 'BE', 'Europe/Sofia': 'BG',
      'Europe/Zagreb': 'HR', 'Asia/Nicosia': 'CY', 'Asia/Famagusta': 'CY', 'Europe/Nicosia': 'CY',
      'Europe/Tallinn': 'EE', 'Europe/Helsinki': 'FI', 'Europe/Mariehamn': 'FI', 'Europe/Paris': 'FR',
      'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE', 'Europe/Athens': 'GR', 'Europe/Dublin': 'IE',
      'Europe/Rome': 'IT', 'Europe/Riga': 'LV', 'Europe/Vilnius': 'LT', 'Europe/Luxembourg': 'LU',
      'Europe/Malta': 'MT', 'Europe/Amsterdam': 'NL', 'Europe/Lisbon': 'PT', 'Atlantic/Madeira': 'PT',
      'Atlantic/Azores': 'PT', 'Europe/Bratislava': 'SK', 'Europe/Ljubljana': 'SI', 'Europe/Madrid': 'ES',
      'Atlantic/Canary': 'ES', 'Africa/Ceuta': 'ES', 'Europe/Monaco': 'MC', 'Europe/San_Marino': 'SM',
      'Europe/Vatican': 'VA', 'Europe/Andorra': 'AD', 'Europe/Podgorica': 'ME'
    };
    const symbolFor = (region) => UK.has(region) ? '£' : EURO.has(region) ? '€' : null;
    const regionOf = (tag) => {
      try { if (window.Intl && Intl.Locale) return (new Intl.Locale(tag).region || '').toUpperCase(); } catch (e) { /* odd tag */ }
      const m = /^[a-z]{2,3}(?:-[a-z]{4})?-([a-z]{2})\b/i.exec(tag);
      return m ? m[1].toUpperCase() : '';
    };
    let symbol = null;
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (ZONES[zone]) symbol = symbolFor(ZONES[zone]);
      // A time zone outside the UK and the eurozone (America/New_York) means $.
      else if (zone && !/^(Etc\/|UTC$|GMT$)/.test(zone)) symbol = '$';
    } catch (e) { /* no Intl: fall through to the languages */ }
    if (!symbol) {
      const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
      for (const tag of langs) {
        const found = symbolFor(regionOf(tag));
        if (found) { symbol = found; break; }
      }
    }
    symbol = symbol || '$';
    prices.forEach((el) => {
      const amount = /^\d+\.\d\d$/.test(el.getAttribute('data-price') || '') ? el.getAttribute('data-price') : AMOUNT;
      if (el.hasAttribute('data-currency')) el.textContent = symbol;
      else el.textContent = symbol + amount;
    });
  }
})();
