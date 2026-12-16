// Anasa website: shared behaviour for every page in site/.
// Each part runs only when its elements are on the page:
//   header hairline + mobile menu, fade-ins, the brand waves (canvases with
//   data-wave), the Home demo (#demo) and the mode switcher (#modes).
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
  let level = 0, listening = false, looping = false;
  function loop() { if (!looping && waves.length) { looping = true; requestAnimationFrame(frame); } }
  function frame(now) {
    looping = false;
    const t = now / 1000, accent = css('--accent');
    const voice = Math.max(0, Math.sin(t * 7.3)) * (.55 + .45 * Math.sin(t * 1.7));
    level += ((listening ? .25 + .75 * voice : 0) - level) * .2;
    for (const cv of waves) {
      const kind = cv.dataset.wave;
      if (kind === 'voice') drawWave(cv, t, level, 2, accent);
      else if (kind === 'hero') drawWave(cv, t * .3, .55 + .2 * Math.sin(t * .4), 3, accent);
      else drawWave(cv, t * .25, .5, 2.5, accent);
    }
    if (!reduce.matches && !document.hidden) loop();
  }

  // Home demo: three things people write. The raw words arrive, then what
  // was removed is struck through, then the finished text appears.
  const demo = document.getElementById('demo');
  let setPaused = null;
  if (demo) {
    const ICONS = {
      msg: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
      todo: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18h2"/></svg>',
      mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
    };
    const SCENES = [
      { app: 'Messages', icon: 'msg', where: 'On this iPhone · offline · nothing uploaded',
        raw: 'um hi mum, I’ll call you at six, no, at seven tonight, love you',
        marked: '<s>um</s> hi mum, I’ll call you at <s>six, no, at</s> <span class="fix">seven</span> tonight, love you',
        out: '<p class="bubble">Hi Mum, I’ll call you at 7 tonight. Love you.</p>' },
      { app: 'Notes', icon: 'todo', where: 'On this iPhone · offline · nothing uploaded',
        raw: 'okay so for tomorrow, buy milk, uh, book the dentist, and call the landlord',
        marked: '<s>okay so</s> for tomorrow, buy milk, <s>uh,</s> book the dentist, and call the landlord',
        out: '<div class="paper"><span class="t">Tomorrow</span><ul><li>Buy milk</li><li>Book the dentist</li><li>Call the landlord</li></ul></div>' },
      { app: 'Mail', icon: 'mail', where: 'On this Mac · offline · nothing uploaded',
        raw: 'hi Sam, thanks for the draft, um, I’ll send notes by Friday, actually Thursday, best, Emma',
        marked: 'hi Sam, thanks for the draft, <s>um,</s> I’ll send notes by <s>Friday, actually</s> <span class="fix">Thursday</span>, best, Emma',
        out: '<div class="paper"><p>Hi Sam,</p><p>Thanks for the draft. I’ll send notes by Thursday.</p><p>Best,<br>Emma</p></div>' },
    ];
    const said = document.getElementById('said'), out = document.getElementById('out');
    const written = document.getElementById('written'), stateText = document.getElementById('stateText');
    const appName = document.getElementById('appName'), appIcon = document.getElementById('appIcon'), where = document.getElementById('where');
    const tabs = [...demo.querySelectorAll('.tabs button')], pauseBtn = document.getElementById('pause'), pauseIcon = document.getElementById('pauseIcon');
    let scene = 0, run = 0, paused = reduce.matches;
    // Every scene's text is laid out at once (stacked, only one shown), so the
    // card keeps the height of the longest and never jumps while it plays.
    const ghost = document.getElementById('ghost');
    ghost.textContent = SCENES.reduce((a, s) => s.raw.length > a.length ? s.raw : a, '') + ' w';
    written.innerHTML = SCENES.map(s => '<div>' + s.out + '</div>').join('');
    const outs = [...written.children];
    const showOut = i => outs.forEach((o, j) => o.classList.toggle('on', j === i));
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    const frameOf = i => {
      const s = SCENES[i];
      appName.textContent = s.app; appIcon.innerHTML = ICONS[s.icon]; where.textContent = s.where;
      tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    };
    const showFinal = i => {
      const s = SCENES[i]; frameOf(i);
      listening = false; demo.classList.remove('listening'); stateText.textContent = 'Written';
      said.innerHTML = s.marked; showOut(i); out.classList.add('show');
    };
    async function play(i, token) {
      const s = SCENES[i]; frameOf(i);
      out.classList.remove('show'); listening = true; demo.classList.add('listening'); stateText.textContent = 'Listening';
      said.innerHTML = '<span class="caret"></span>'; loop();
      await sleep(500); if (token !== run) return;
      let text = '';
      for (const w of s.raw.split(' ')) {
        text += (text ? ' ' : '') + w;
        said.textContent = text; said.insertAdjacentHTML('beforeend', '<span class="caret"></span>');
        await sleep(150 + Math.random() * 90); if (token !== run) return;
      }
      await sleep(450); if (token !== run) return;
      listening = false; demo.classList.remove('listening'); stateText.textContent = 'Writing';
      said.innerHTML = s.marked;
      await sleep(700); if (token !== run) return;
      showOut(i); stateText.textContent = 'Written'; out.classList.add('show');
      await sleep(4200); if (token !== run) return;
      scene = (i + 1) % SCENES.length; play(scene, token);
    }
    const start = i => { scene = i; run++; if (paused) showFinal(i); else play(i, run); };
    tabs.forEach((b, j) => b.addEventListener('click', () => start(j)));
    setPaused = p => {
      paused = p;
      pauseBtn.setAttribute('aria-label', p ? 'Play the example' : 'Pause the example');
      pauseIcon.innerHTML = p ? '<path d="M3 1.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L4.2 1.1A.8.8 0 0 0 3 1.8z"/>'
                              : '<rect x="2" y="1.5" width="3.6" height="11" rx="1"/><rect x="8.4" y="1.5" width="3.6" height="11" rx="1"/>';
      start(scene);
    };
    pauseBtn.addEventListener('click', () => setPaused(!paused));
    setPaused(paused);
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
    pick(0);
  }

  loop();
  window.addEventListener('resize', loop);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  reduce.addEventListener?.('change', () => { if (reduce.matches && setPaused) setPaused(true); loop(); });
})();
