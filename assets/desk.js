(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- other projects grid ---------- */
  var OTHERS = [
    {
      t: 'Nook',
      d: 'A practice storefront. I keep prices in cents so rounding doesn’t change your cart total.',
      tech: ['React', 'useReducer', 'Vitest'],
      live: 'storefront',
    },
    {
      t: 'Brief',
      d: 'Paste meeting notes, check off tasks and save the list as Markdown.',
      tech: ['React', 'JavaScript', 'Vitest'],
      live: 'ai-saas',
    },
    {
      t: 'Reel',
      d: 'A TV watchlist. If you change your search, Reel cancels the previous request.',
      tech: ['React', 'REST API', 'Hooks'],
      live: 'show-finder',
    },
    {
      t: 'Penny',
      d: 'A monthly expense tracker. I drew the charts with SVG and stored amounts in paise.',
      tech: ['JavaScript', 'SVG'],
      live: 'expense-tracker',
    },
    {
      t: 'Nimbus',
      d: 'Look up a city’s weather and see the forecast in its local time.',
      tech: ['JavaScript', 'REST API'],
      live: 'weather-app',
    },
  ];
  var ext =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>';
  var ghi =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>';
  var grid = document.getElementById('others');
  OTHERS.forEach(function (p) {
    var el = document.createElement('article');
    el.className = 'op';
    var href = p.live ? 'https://cryoviper.github.io/' + p.live + '/' : null;
    var src = p.live ? 'https://github.com/cryoviper/' + p.live : null;
    el.innerHTML =
      '<div class="op-top"><svg class="folder" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><div class="op-links"></div></div><h4></h4><p></p><ul class="tech"></ul>';
    var links = el.querySelector('.op-links');
    if (src)
      links.insertAdjacentHTML(
        'beforeend',
        '<a href="' +
          src +
          '" target="_blank" rel="noopener" aria-label="Source code for ' +
          p.t +
          '">' +
          ghi +
          '</a>',
      );
    if (href)
      links.insertAdjacentHTML(
        'beforeend',
        '<a href="' +
          href +
          '" target="_blank" rel="noopener" aria-label="Live demo of ' +
          p.t +
          '">' +
          ext +
          '</a>',
      );
    var h = el.querySelector('h4');
    if (href) {
      var a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = p.t;
      h.appendChild(a);
    } else h.textContent = p.t;
    el.querySelector('p').textContent = p.d;
    var ul = el.querySelector('.tech');
    p.tech.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    grid.appendChild(el);
  });

  /* touch: highlight cards as they scroll through the middle of the screen */
  if (!matchMedia('(hover:hover)').matches && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          e.target.classList.toggle('in', e.isIntersecting);
        });
      },
      { rootMargin: '-40% 0px -40% 0px' },
    );
    document.querySelectorAll('.op,.fp').forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  addEventListener(
    'scroll',
    function () {
      nav.classList.toggle('scrolled', scrollY > 8);
    },
    { passive: true },
  );
  var navLinks = [].slice.call(document.querySelectorAll('.nav ul a'));
  const sections = navLinks.map(link => document.querySelector(link.hash));
  let scheduled = false;
  function syncNav() {
    scheduled = false;
    const marker = Math.max(90, innerHeight * 0.28);
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = bottom ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top <= marker).pop();
    navLinks.forEach((link,i) => {
      const on = sections[i] === current;
      link.classList.toggle('cur', on);
      if (on) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function queueNav() {
    if (!scheduled) requestAnimationFrame(syncNav);
    scheduled = true;
  }
  addEventListener('scroll',queueNav,{passive:true});
  addEventListener('resize',queueNav);
  syncNav();

  /* ---------- experience tabs (arrow keys supported) ---------- */
  var tabs = [].slice.call(document.querySelectorAll('[role=tab]'));
  function select(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () {
      select(t);
    });
    t.addEventListener('keydown', function (e) {
      var d =
        e.key === 'ArrowDown' || e.key === 'ArrowRight'
          ? 1
          : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
            ? -1
            : 0;
      if (!d) return;
      e.preventDefault();
      var n = tabs[(i + d + tabs.length) % tabs.length];
      select(n);
      n.focus();
    });
  });

  const toggle = document.querySelector('#menu'),
    mainnav = document.querySelector('#mainnav');
  function menuOpen(on) {
    mainnav.classList.toggle('open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.textContent = on ? '× Close' : '☰ Menu';
  }
  matchMedia('(max-width: 740px)').addEventListener('change', () => menuOpen(false));
  document.addEventListener('focusin', e => {
    if (e.target !== toggle && !mainnav.contains(e.target)) menuOpen(false);
  });
  toggle.onclick = () => menuOpen(!mainnav.classList.contains('open'));
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target)) menuOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainnav.classList.contains('open')) {
      menuOpen(false);
      toggle.focus();
    }
  });
  if (matchMedia('(pointer: coarse)').matches)
    document.getElementById('hint').textContent = 'Tap the keys, or use the menu to explore.';
  /* ---------- terminal ---------- */
  var typedEl = document.getElementById('typed'),
    outEl = document.getElementById('out');
  var buffer = '';
  var COMMANDS = {
    help: 'inspect · projects · clients · about · experience · contact · github · ls · whoami · cat · clear',
    clients: '→ jumping to client work',
    about: '→ jumping to about',
    experience: '→ jumping to experience',
    projects: '→ jumping to projects',
    contact: '→ jumping to contact',
    github: '→ opening github.com/cryoviper',
    ls: 'projects  clients  about  experience  contact',
    whoami: 'praveen, full-stack developer',
    clear: '',
  };
  function setTyped(t) {
    buffer = t.slice(-36);
    typedEl.textContent = buffer;
  }
  function run(cmd) {
    cmd = cmd.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'inspect') {
      if (inspect.hidden) outEl.textContent = 'Key inspection needs WebGL. Try projects or help.';
      else inspect.click();
      return;
    }
    if (cmd === 'cat') {
      pet();
      return;
    }
    var res = COMMANDS.hasOwnProperty(cmd) ? COMMANDS[cmd] : 'command not found: ' + cmd + '. try "help"';
    outEl.textContent = res;
    if (/^(about|experience|projects|clients|contact)$/.test(cmd))
      setTimeout(function () {
        document.getElementById(cmd).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }, 350);
    if (cmd === 'github') window.open('https://github.com/cryoviper', '_blank', 'noopener');
  }

  /* ---------- 3D keyboard ---------- */
  var stage = document.getElementById('stage');
  var press = function () {},
    release = function () {};
  var userTyped = false;

  const land = document.querySelector('#land');
  function paint() {
    const w = (land.width = Math.floor(land.clientWidth / 2)),
      h = (land.height = Math.floor(land.clientHeight / 2)),
      ctx = land.getContext('2d');
    let seed = 8321;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rect = (x, y, a, b, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
    };
    for (let i = 0; i < (w * h) / 1250; i++) {
      let x = rand() * w,
        y = rand() * h * 0.9;
      if (x > w * 0.04 && x < w * 0.47 && y > h * 0.09 && y < h * 0.72) continue;
      let color = ['#fff8de80', '#c5c6ff55', '#f6d2fe88'][i % 3];
      rect(x, y, 1, 1, color);
      if (i % 12 === 0) {
        rect(x - 2, y, 5, 1, color);
        rect(x, y - 2, 1, 5, color);
      }
    }
    let m = w * 0.88,
      my = w <= 370 ? 22 : innerHeight <= 820 ? 23 : 35,
      r = w <= 370 ? 9 : innerHeight <= 820 ? 13 : 17;
    let g = ctx.createRadialGradient(m, my, r / 2, m, my, r * 3.2);
    g.addColorStop(0, '#ffce9255');
    g.addColorStop(1, '#ffce9200');
    rect(m - r * 4, my - r * 4, r * 8, r * 8, g);
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++)
        if (x * x + y * y < r * r && (x - r * 0.42) ** 2 + (y + r * 0.33) ** 2 > r * r * 0.82)
          rect(m + x, my + y, 1, 1, '#ffe0b2');
    // The Thames. Draw only on resize or colour change.
    const dark = document.body.classList.contains('midnight');
    const scale = Math.min(w < 371 ? 0.51 : w < 480 ? 0.74 : innerHeight <= 820 ? 0.82 : 1, w / 440);
    const W = Math.floor(w / scale),
      Y = 86;
    ctx.save();
    ctx.translate(0, h - scale * 114);
    ctx.scale(scale, scale);
    const back = dark ? '#363357' : '#995a73',
      mid = dark ? '#292947' : '#653d61',
      front = '#1e1b38',
      ink = '#111326',
      lit = dark ? '#ffe4ac' : '#ffcb86';
    function stroke(x, y, u, v, c) {
      const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
      for (let j = 0; j <= n; j++) rect(x + ((u - x) * j) / n, y + ((v - y) * j) / n, 1, 1, c);
    }
    function light(x, y, r, c) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, 'transparent');
      rect(x - r, y - r, 2 * r, 2 * r, g);
    }
    function disc(x, y, r, c) {
      for (let j = -r; j <= r; j++) {
        let a = Math.round(Math.sqrt(r * r - j * j));
        rect(x - a, y + j, 2 * a + 1, 1, c);
      }
    }
    function roof(x, y, r, c) {
      for (let j = 0; j <= r * 2; j++) rect(x - j / 2, y + j, j + 1, 1, c);
    }
    function windows(x, y, n, m, c) {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++)
          if (rand() < 0.55) rect(x + 4 * i, y + 5 * j, 1, 2, rand() < 0.38 ? lit : c);
    }
    for (const [i, col] of [back, mid].entries()) {
      for (let x = -2; x < W;) {
        const wid = Math.ceil(rand() * 13 + 6),
          y = Y - Math.round(7 + rand() * 20 + 9 * (1 - i) + 7 * Math.cos(x / 38));
        rect(x, y, wid, Y - y, col);
        if (rand() < 0.55) rect(x + 3, y - 4, 3, 5, col);
        if (rand() < 0.2) rect(x + 2, y - 11, 1, 12, col);
        if (i) windows(x + 2, y + 3, Math.floor(wid / 4), Math.floor((Y - y - 2) / 5), '#ac7084');
        x += wid;
      }
    }
    let wheel = Math.round(W * 0.74),
      cx = Math.round(W * 0.225);
    for (let i = 0; i < 32; i++) {
      const angle = (i * Math.PI) / 16,
        xx = Math.cos(angle),
        yy = Math.sin(angle);
      stroke(wheel, 53, wheel + xx * 31, 53 + yy * 31, dark ? '#716591' : '#cd8290');
    }
    for (let i = 0; i < 300; i++) {
      let t = (2 * Math.PI * i) / 300;
      rect(wheel + 31 * Math.cos(t), 53 + 31 * Math.sin(t), 1, 1, front);
    }
    for (let i = 0; i < 32; i++) {
      let t = (2 * Math.PI * i) / 32;
      let x = wheel + 31 * Math.cos(t),
        y = 53 + 31 * Math.sin(t);
      rect(x - 1, y - 1, 3, 2, front);
      rect(x, y - 1, 1, 1, lit);
    }
    for (let d of [-1, 1]) for (let i = 0; i < 3; i++) stroke(wheel, 53, wheel + d * (11 + i), Y, front);
    disc(wheel, 53, 3, front);
    rect(wheel, 52, 1, 2, lit);
    let shard = W * 0.88;
    for (let j = 0; j < 65; j++) {
      rect(shard - j * 0.17, 21 + j, 0.26 * j + 1, 1, front);
      rect(shard + 1, 21 + j, 0.07 * j, 1, mid);
    }
    for (let i = 0; i < 10; i++) rect(shard - 2, 50 + i * 3, 2, 1, '#ca8c97');
    rect(0, 68, cx + 42, 18, front);
    for (let x = 0; x < cx + 40; x += 7) {
      rect(x, 64, 4, 5, front);
      rect(x + 1, 60, 1, 4, front);
      rect(x + 1, 71, 2, 5, rand() > 0.3 ? lit : mid);
      rect(x + 1, 79, 2, 4, mid);
    }
    for (const x of [cx - 71, cx - 31, cx + 30]) {
      rect(x - 6, 53, 13, 33, front);
      rect(x - 7, 52, 15, 2, ink);
      for (let j = -1; j <= 1; j++) roof(x + j * 5, 43 + 3 * Math.abs(j), 3, front);
      windows(x - 4, 56, 3, 5, mid);
    }
    // Elizabeth Tower
    rect(cx - 8, 29, 17, 57, front);
    rect(cx - 7, 47, 15, 39, mid);
    for (let x = -6; x < 7; x += 3) rect(cx + x, 47, 2, 39, front);
    rect(cx - 10, 28, 21, 19, ink);
    rect(cx - 9, 26, 19, 2, mid);
    rect(cx - 6, 20, 13, 6, front);
    for (let j = -4; j <= 4; j += 4) rect(cx + j, 21, 1, 4, lit);
    roof(cx, 7, 7, front);
    rect(cx, 1, 1, 9, ink);
    rect(cx - 1, 3, 3, 1, lit);
    disc(cx, 37, 7, '#986575');
    disc(cx, 37, 6, lit);
    light(cx, 37, 16, '#ffb95562');
    stroke(cx, 37, cx - 3, 34, ink);
    stroke(cx, 37, cx + 3, 35, ink);
    rect(cx - 10, 47, 21, 2, ink);
    rect(cx - 10, 76, 21, 2, ink);
    // Bridge, lamps and a double-decker
    rect(0, Y, W, 29, dark ? '#1b203d' : '#4c365b');
    for (let i = 0; i < W * 1.8; i++) {
      let x = rand() * W,
        y = Y + rand() * 25;
      rect(x, y, rand() * 11 + 1, 1, rand() < 0.5 ? '#191b39' : '#93608166');
    }
    rect(0, 79, W, 5, ink);
    for (let x = 0; x < W; x += 42) {
      for (let j = 0; j < 42; j++) rect(x + j, 83, 1, Math.round(7 - 7 * Math.sin((Math.PI * j) / 42)), ink);
      rect(x, 71, 1, 9, ink);
      rect(x - 1, 70, 3, 2, lit);
      light(x, 71, 7, '#ffcf7699');
      for (let j = 0; j < 7; j++) rect(x - 2 + rand() * 4, 91 + j * 2, rand() * 5 + 1, 1, '#ffba8066');
    }
    const bus = Math.round(W * 0.47);
    rect(bus, 68, 25, 10, '#d44b53');
    rect(bus + 1, 67, 22, 1, '#fd8567');
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 2; k++) rect(bus + 1 + 4 * j, 69 + 4 * k, 3, 2, j === 5 ? lit : '#352841');
    disc(bus + 4, 78, 2, ink);
    disc(bus + 20, 78, 2, ink);
    rect(bus + 24, 76, 2, 1, lit);
    let fade = ctx.createLinearGradient(0, 87, 0, 113);
    fade.addColorStop(0, '#11121e00');
    fade.addColorStop(1, '#11121e');
    rect(0, 86, W + 3, 30, fade);
    ctx.restore();
  }
  if (window.ResizeObserver) new ResizeObserver(paint).observe(land);
  else window.addEventListener('resize', paint);
  paint();
  const sky = document.getElementById('sky');
  sky.onclick = () => {
    const night = document.body.classList.toggle('midnight');
    sky.firstElementChild.textContent = night ? 'Dusk' : 'Midnight';
    sky.setAttribute('aria-label', night ? 'Switch to dusk' : 'Switch to midnight');
    paint();
  };
  let probing = false;
  const inspect = document.getElementById('inspect'),
    probe = document.getElementById('probe');
  inspect.onclick = () => {
    takeControl();
    probing = !probing;
    inspect.setAttribute('aria-pressed', String(probing));
    inspect.textContent = probing ? 'Exit inspector' : 'Inspect keys';
    probe.hidden = document.getElementById('inside').hidden = !probing;
    document.getElementById('term').classList.toggle('probing', probing);
    if (probing) {
      probe.firstElementChild.textContent = 'Press a key or tap the keyboard';
      probe.lastElementChild.textContent = keyList.length + ' keys in the scene · try the space bar';
    }
  };
  function trace(code, origin) {
    const k = keys[code];
    if (!k) return;
    probe.firstElementChild.textContent =
      origin + ' → ' + code + ' → key ' + (keyList.indexOf(k) + 1) + ' / ' + keyList.length;
    probe.lastElementChild.textContent =
      'Key height   ' + k.userData.base.toFixed(2) + ' → ' + k.userData.target.toFixed(2) + ' scene units';
  }

  const clock = document.querySelector('#clock');
  function tick() {
    clock.textContent =
      '◷ ' +
      new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
      }) +
      ' IST';
  }
  tick();
  setInterval(tick, 15000);
  const cat = document.querySelector('#cat');
  let count = 0;
  function pet() {
    cat.classList.add('pet');
    setTimeout(() => cat.classList.remove('pet'), 540);
    outEl.textContent = [
      'Mrrp! I’m Pixel. Try typing help.',
      'Purr… you found my favorite spot.',
      'Keyboard inspector on duty. ฅ^•ﻌ•^ฅ',
    ][count++ % 3];
  }
  function takeControl() {
    if (!userTyped) {
      userTyped = true;
      clearTimeout(demoTimer);
      setTyped('');
      outEl.textContent = '';
    }
  }
  cat.onclick = () => {
    if (probing) inspect.click();
    takeControl();
    pet();
  };
  document.querySelectorAll('[data-run]').forEach(
    (b) =>
      (b.onclick = () => {
        if (probing) inspect.click();
        takeControl();
        setTyped('');
        run(b.dataset.run);
      }),
  );
  outEl.textContent = 'Type help or tap a command below.';

  function isTypingInField(e) {
    var t = e.target;
    return (
      t &&
      (t.closest?.('.pane button') ||
        t.tagName === 'INPUT' ||
        t.tagName === 'TEXTAREA' ||
        t.isContentEditable)
    );
  }
  addEventListener('keydown', function (e) {
    if (
      e.defaultPrevented ||
      e.isComposing ||
      stage.getBoundingClientRect().bottom < 0 ||
      (e.target.closest?.('button,a,summary') && ['Enter', ' '].includes(e.key)) ||
      isTypingInField(e) ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    if (e.key === 'Tab') return;
    if (e.code === 'Space' || e.key === ' ') {
      if (!buffer && !probing) return;
      e.preventDefault();
    }
    var code = e.code === 'Backquote' ? 'Escape' : e.code;
    takeControl();
    document.dispatchEvent(new CustomEvent('pixel-key', { detail: code }));
    press(code);
    if (probing) {
      trace(code, 'Keyboard');
      if (code === 'Escape') inspect.click();
      return;
    }
    if (e.key === 'Enter') {
      if (buffer) {
        run(buffer);
        setTyped('');
      }
    } else if (e.key === 'Backspace') setTyped(buffer.slice(0, -1));
    else if (e.key === 'Escape') {
      setTyped('');
      outEl.textContent = '';
    } else if (e.key.length === 1 && /[\x20-\x7e]/.test(e.key) && buffer.length < 60) {
      if (e.key !== ' ' || buffer) setTyped(buffer + e.key);
    }
  });
  addEventListener('keyup', function (e) {
    document.dispatchEvent(
      new CustomEvent('pixel-up', { detail: e.code === 'Backquote' ? 'Escape' : e.code }),
    );
    release(e.code === 'Backquote' ? 'Escape' : e.code);
  });

  function basicMode() {
    COMMANDS.help = COMMANDS.help.replace('inspect · ', '');
    document.getElementById('hint').textContent = 'Use the links above or type a command.';
    stage.classList.add('basic');
  }
  if (!window.THREE) return basicMode();
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
  } catch (e) {
    return basicMode();
  }
  if (!renderer.getContext()) return basicMode();
  stage.classList.add('gl');
  inspect.hidden = false;
  stage.appendChild(renderer.domElement);
  var small = innerWidth < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xeeeaff, 0x1a1c22, 0.88));
  var key = new THREE.DirectionalLight(0xf7f0ff, 1.15);
  key.position.set(-4, 12, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  var sc = key.shadow.camera;
  sc.left = -10;
  sc.right = 10;
  sc.top = 7;
  sc.bottom = -7;
  sc.near = 1;
  sc.far = 30;
  key.shadow.bias = -0.0008;
  key.shadow.radius = 4;
  scene.add(key);
  var rim = new THREE.DirectionalLight(0xb18bff, 0.8);
  rim.position.set(8, 4, -6);
  scene.add(rim);

  var rig = new THREE.Group();
  scene.add(rig);

  function rr(w, h, r) {
    var s = new THREE.Shape(),
      x = -w / 2,
      y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  // 60% layout: [label, width, code, style]
  var ROWS = [
    [
      ['esc', 1, 'Escape', 'acc'],
      ['1', 1, 'Digit1'],
      ['2', 1, 'Digit2'],
      ['3', 1, 'Digit3'],
      ['4', 1, 'Digit4'],
      ['5', 1, 'Digit5'],
      ['6', 1, 'Digit6'],
      ['7', 1, 'Digit7'],
      ['8', 1, 'Digit8'],
      ['9', 1, 'Digit9'],
      ['0', 1, 'Digit0'],
      ['-', 1, 'Minus'],
      ['=', 1, 'Equal'],
      ['delete', 2, 'Backspace', 'mod'],
    ],
    [
      ['tab', 1.5, 'Tab', 'mod'],
      ['Q', 1, 'KeyQ'],
      ['W', 1, 'KeyW'],
      ['E', 1, 'KeyE'],
      ['R', 1, 'KeyR'],
      ['T', 1, 'KeyT'],
      ['Y', 1, 'KeyY'],
      ['U', 1, 'KeyU'],
      ['I', 1, 'KeyI'],
      ['O', 1, 'KeyO'],
      ['P', 1, 'KeyP'],
      ['[', 1, 'BracketLeft'],
      [']', 1, 'BracketRight'],
      ['\\', 1.5, 'Backslash', 'mod'],
    ],
    [
      ['caps', 1.75, 'CapsLock', 'mod'],
      ['A', 1, 'KeyA'],
      ['S', 1, 'KeyS'],
      ['D', 1, 'KeyD'],
      ['F', 1, 'KeyF'],
      ['G', 1, 'KeyG'],
      ['H', 1, 'KeyH'],
      ['J', 1, 'KeyJ'],
      ['K', 1, 'KeyK'],
      ['L', 1, 'KeyL'],
      [';', 1, 'Semicolon'],
      ["'", 1, 'Quote'],
      ['return', 2.25, 'Enter', 'acc'],
    ],
    [
      ['shift', 2.25, 'ShiftLeft', 'mod'],
      ['Z', 1, 'KeyZ'],
      ['X', 1, 'KeyX'],
      ['C', 1, 'KeyC'],
      ['V', 1, 'KeyV'],
      ['B', 1, 'KeyB'],
      ['N', 1, 'KeyN'],
      ['M', 1, 'KeyM'],
      [',', 1, 'Comma'],
      ['.', 1, 'Period'],
      ['/', 1, 'Slash'],
      ['shift', 2.75, 'ShiftRight', 'mod'],
    ],
    [
      ['ctrl', 1.25, 'ControlLeft', 'mod'],
      ['opt', 1.25, 'AltLeft', 'mod'],
      ['cmd', 1.25, 'MetaLeft', 'mod'],
      ['', 6.25, 'Space'],
      ['cmd', 1.25, 'MetaRight', 'mod'],
      ['opt', 1.25, 'AltRight', 'mod'],
      ['fn', 1.25, 'Fn', 'mod'],
      ['ctrl', 1.25, 'ControlRight', 'mod'],
    ],
  ];
  var COLORS = { alpha: 0xd9d5f3, mod: 0x55507e, acc: 0x66dbbb };
  var LABEL = { alpha: '#2A2620', mod: '#ECE8DF', acc: '#2A1C08' };
  var GAP = 0.1,
    U = 1,
    CAP_H = 0.34;
  var geoCache = {},
    keys = {},
    keyList = [];
  function capGeo(w) {
    if (geoCache[w]) return geoCache[w];
    var g = new THREE.ExtrudeGeometry(rr(w * U - GAP - 0.12, U - GAP - 0.12, 0.12), {
      depth: CAP_H,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 3,
      curveSegments: 5,
    });
    g.rotateX(-Math.PI / 2);
    return (geoCache[w] = g);
  }
  function labelTex(text, w, style) {
    var c = document.createElement('canvas');
    var px = 96;
    c.width = Math.round(px * w);
    c.height = px;
    var g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    if (text) {
      g.fillStyle = LABEL[style];
      var big = text.length === 1;
      g.font = (big ? '600 40px ' : '500 22px ') + '"Geist Mono", ui-monospace, Menlo, monospace';
      g.textBaseline = 'top';
      g.fillText(text, big ? 20 : 16, big ? 14 : 18);
    }
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  // r128 treats hex colors as linear; convert so they match the CSS colors after sRGB output
  var lin = function (hex) {
    return new THREE.Color(hex).convertSRGBToLinear();
  };
  var mats = {};
  function capMat(style) {
    return (
      mats[style] ||
      (mats[style] = new THREE.MeshStandardMaterial({
        color: lin(COLORS[style]),
        roughness: style === 'mod' ? 0.6 : 0.5,
        metalness: 0,
      }))
    );
  }

  var rowsCount = ROWS.length,
    totalW = 15;
  ROWS.forEach(function (row, r) {
    var x = -totalW / 2;
    row.forEach(function (k) {
      var label = k[0],
        w = k[1],
        code = k[2],
        style = k[3] || 'alpha';
      var g = new THREE.Group();
      var cap = new THREE.Mesh(capGeo(w), capMat(style));
      cap.castShadow = true;
      cap.receiveShadow = true;
      g.add(cap);
      var lw = w * U - GAP - 0.2,
        lh = U - GAP - 0.2;
      var lab = new THREE.Mesh(
        new THREE.PlaneGeometry(lw, lh),
        new THREE.MeshStandardMaterial({
          map: labelTex(label, w, style),
          transparent: true,
          roughness: 0.6,
          depthWrite: false,
        }),
      );
      lab.rotation.x = -Math.PI / 2;
      lab.position.y = CAP_H + 0.065;
      g.add(lab);
      g.position.set(x + (w * U) / 2, 0.22, (r - (rowsCount - 1) / 2) * U);
      g.userData = { code: code, base: 0.22, target: 0.22, label: label, w: w, style: style, lab: lab };
      rig.add(g);
      keyList.push(g);
      if (code) keys[code] = g;
      x += w * U;
    });
  });
  // redraw labels once the real font has loaded
  if (document.fonts && document.fonts.load)
    document.fonts
      .load('600 40px "Geist Mono"')
      .then(function () {
        keyList.forEach(function (k) {
          var d = k.userData;
          d.lab.material.map.dispose();
          d.lab.material.map = labelTex(d.label, d.w, d.style);
          d.lab.material.needsUpdate = true;
        });
        draw();
      })
      .catch(function () {});

  // case and plate
  var caseW = totalW + 0.7,
    caseD = rowsCount + 0.7;
  var caseGeo = new THREE.ExtrudeGeometry(rr(caseW, caseD, 0.45), {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 8,
  });
  caseGeo.rotateX(-Math.PI / 2);
  var caseMesh = new THREE.Mesh(
    caseGeo,
    new THREE.MeshStandardMaterial({ color: lin(0x37324e), roughness: 0.35, metalness: 0.45 }),
  );
  caseMesh.position.y = -0.3;
  caseMesh.castShadow = true;
  caseMesh.receiveShadow = true;
  rig.add(caseMesh);
  var plate = new THREE.Mesh(
    new THREE.PlaneGeometry(totalW + 0.05, rowsCount + 0.05),
    new THREE.MeshStandardMaterial({ color: lin(0x15171b), roughness: 0.9 }),
  );
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = 0.205;
  plate.receiveShadow = true;
  rig.add(plate);
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.38;
  ground.receiveShadow = true;
  scene.add(ground);

  var glow = lin(0xb18bff);
  press = function (code) {
    var k = keys[code];
    if (!k) return;
    k.userData.target = k.userData.base - 0.16;
    if (!k.userData.activeMat) k.userData.activeMat = k.children[0].material.clone();
    k.children[0].material = k.userData.activeMat;
    k.children[0].material.emissive = glow;
    k.children[0].material.emissiveIntensity = k.userData.style === 'acc' ? 0.25 : 0.12;
    k.userData.pressedAt = performance.now();
    kick();
  };
  release = function (code) {
    var k = keys[code];
    if (!k) return;
    k.userData.target = k.userData.base;
    var m = k.userData.activeMat;
    if (!m) return;
    setTimeout(function () {
      if (k.userData.target === k.userData.base) {
        m.emissiveIntensity = 0;
        kick();
      }
    }, 60);
    kick();
  };

  // tap / click a key
  var ray = new THREE.Raycaster(),
    ptr = new THREE.Vector2();
  var CHAR = {
    Space: ' ',
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    Semicolon: ';',
    Quote: "'",
    Comma: ',',
    Period: '.',
    Slash: '/',
  };
  renderer.domElement.addEventListener('click', function (e) {
    var r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    var hit = ray.intersectObjects(
      keyList.map(function (k) {
        return k.children[0];
      }),
    )[0];
    if (!hit) return;
    var code = hit.object.parent.userData.code;
    takeControl();
    document.dispatchEvent(new CustomEvent('pixel-key', { detail: code }));
    press(code);
    setTimeout(function () {
      document.dispatchEvent(new CustomEvent('pixel-up', { detail: code }));
      release(code);
    }, 130);
    if (probing) {
      trace(code, 'Raycast');
      return;
    }
    if (code === 'Enter') {
      if (buffer) {
        run(buffer);
        setTyped('');
      }
    } else if (code === 'Backspace') setTyped(buffer.slice(0, -1));
    else if (code === 'Escape') {
      setTyped('');
      outEl.textContent = '';
    } else if (/^Key/.test(code)) setTyped(buffer + code.slice(3).toLowerCase());
    else if (/^Digit/.test(code)) setTyped(buffer + code.slice(5));
    else if (CHAR[code] && (code !== 'Space' || buffer)) setTyped(buffer + CHAR[code]);
  });

  // auto demo while the visitor hasn't typed
  var DEMOS = [
    ['ls', COMMANDS.ls],
    ['whoami', COMMANDS.whoami],
    ['help', COMMANDS.help],
  ];
  var demoIdx = 0,
    demoTimer = null;
  var codeFor = function (ch) {
    if (ch === ' ') return 'Space';
    if (/[a-z]/.test(ch)) return 'Key' + ch.toUpperCase();
    if (/[0-9]/.test(ch)) return 'Digit' + ch;
    return { '-': 'Minus', '/': 'Slash', '.': 'Period' }[ch];
  };
  function demo() {
    if (userTyped || reduce || small || demoIdx >= DEMOS.length) return;
    var cmd = DEMOS[demoIdx % DEMOS.length];
    demoIdx++;
    var i = 0;
    setTyped('');
    outEl.textContent = '';
    (function step() {
      if (userTyped) return;
      if (i < cmd[0].length) {
        var ch = cmd[0][i++],
          c = codeFor(ch);
        press(c);
        setTimeout(function () {
          release(c);
        }, 90);
        setTyped(buffer + ch);
        demoTimer = setTimeout(step, 70 + Math.random() * 90);
      } else {
        demoTimer = setTimeout(function () {
          if (userTyped) return;
          press('Enter');
          setTimeout(function () {
            release('Enter');
          }, 120);
          outEl.textContent = cmd[1];
          setTyped('');
          demoTimer = setTimeout(demo, 2600);
        }, 400);
      }
    })();
  }

  // camera framing
  function size() {
    var r = stage.getBoundingClientRect();
    var W = Math.max(1, r.width),
      H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // fit the whole keyboard width in view, whatever the aspect ratio
    var vfov = (camera.fov * Math.PI) / 180;
    var hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    var dist = Math.max(17, (caseW / 2 + 0.9) / Math.tan(hfov / 2));
    camera.position.set(0, dist * 0.8, dist * 0.6);
    camera.lookAt(0, -0.2, 0.55);
    camera.updateProjectionMatrix();
    draw();
  }
  var tx = 0,
    ty = 0,
    mx = 0,
    my = 0;
  if (matchMedia('(hover:hover)').matches)
    addEventListener(
      'pointermove',
      function (e) {
        tx = e.clientX / innerWidth - 0.5;
        ty = e.clientY / innerHeight - 0.5;
      },
      { passive: true },
    );

  var frame;
  var t0 = performance.now(),
    running = false,
    visible = true,
    lastActive = 0;
  function draw() {
    var t = (performance.now() - t0) / 1000;
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    rig.rotation.y = reduce ? -0.12 : -0.12 + mx * 0.25 + Math.sin(t * 0.3) * 0.03;
    rig.rotation.x = reduce ? 0 : my * 0.12;
    var moving = false;
    keyList.forEach(function (k) {
      var d = k.userData;
      var dy = d.target - k.position.y;
      if (Math.abs(dy) > 0.001) {
        k.position.y += dy * (reduce ? 1 : 0.45);
        moving = true;
      } else k.position.y = d.target;
    });
    renderer.render(scene, camera);
    if (moving) lastActive = performance.now();
  }
  let lastFrame = 0;
  function loop(now) {
    if (!running) return;
    if (now - lastFrame >= 30) {
      draw();
      lastFrame = now;
    }
    frame = requestAnimationFrame(loop);
  }
  function start() {
    if (reduce || running || !visible || document.hidden) return;
    running = true;
    frame = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(frame);
  }
  function kick() {
    if (reduce) {
      draw();
      setTimeout(draw, 30);
    } else start();
  }

  if ('ResizeObserver' in window) new ResizeObserver(size).observe(stage);
  else addEventListener('resize', size);
  if ('IntersectionObserver' in window)
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) {
        start();
        if (!userTyped && !demoTimer) demo();
      } else stop();
    }).observe(stage);
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : start();
  });
  size();
  if (reduce) draw();
  else start();
})();
