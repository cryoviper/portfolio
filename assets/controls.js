(() => {
  const $ = (id) => document.getElementById(id),
    cat = $('cat'),
    home = $('term'),
    menu = $('commands'),
    query = $('commandQuery'),
    options = $('actions'),
    reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (/Mac|iPhone|iPad/.test(navigator.platform)) {
    $('openPalette').querySelector('kbd').textContent = '⌘ K';
  }
  let muted = true,
    ctx,
    noise,
    still = reduce.matches,
    anim,
    reactTimer;
  function speak(text) {
    cat.dataset.note = text;
    clearTimeout(reactTimer);
    reactTimer = setTimeout(() => delete cat.dataset.note, 1750);
  }
  // Only real keyboard input and taps make sound. The typing demo stays silent.
  const held = new Set();
  function playKey(code, up = false) {
    if (muted || !code || code === 'Unidentified') return;
    if (up) {
      if (!held.delete(code)) return;
    } else {
      if (held.has(code)) return;
      held.add(code);
    }
    try {
      if (!ctx) {
        ctx = new AudioContext({ latencyHint: 'interactive' });
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.09), ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(unavailable);
      const t = ctx.currentTime;
      const wide = code === 'Space',
        large = wide || /Enter|Backspace|Shift|Tab/.test(code);
      const pitch = (wide ? 0.72 : large ? 0.86 : 1) * (0.955 + Math.random() * 0.09) * (up ? 1.32 : 1);
      const level = up ? 0.3 : 0.84;
      function ring(hz, vol, duration, delay = 0) {
        const a = ctx.createOscillator(),
          env = ctx.createGain(),
          when = t + delay;
        a.frequency.setValueAtTime(hz * pitch * 1.18, when);
        a.frequency.exponentialRampToValueAtTime(hz * pitch, when + 0.009);
        env.gain.setValueAtTime(0.00001, when);
        env.gain.linearRampToValueAtTime(vol * level, when + 0.001);
        env.gain.exponentialRampToValueAtTime(0.00001, when + duration);
        a.connect(env).connect(ctx.destination);
        a.start(when);
        a.stop(when + duration);
      }
      function tap(hz, vol, duration, delay) {
        const src = ctx.createBufferSource(),
          f = ctx.createBiquadFilter(),
          env = ctx.createGain(),
          when = t + delay;
        src.buffer = noise;
        f.type = 'bandpass';
        f.frequency.value = hz * pitch;
        f.Q.value = 0.9;
        env.gain.setValueAtTime(vol * level, when);
        env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
        src.connect(f).connect(env).connect(ctx.destination);
        src.start(when, Math.random() * 0.016);
        src.stop(when + duration);
      }
      tap(3050, 0.14, 0.016, 0);
      tap(870, 0.48, 0.044, 0.003);
      ring(345, 0.145, 0.079, 0.002);
      ring(628, 0.083, 0.046, 0.003);
      ring(1270, 0.029, 0.025);
      if (large) {
        ring(242, 0.07, 0.104, 0.004);
        tap(1700, 0.125, 0.026, 0.009);
      }
    } catch {
      unavailable();
    }
  }
  function unavailable() {
    muted = true;
    $('sound').textContent = 'Unavailable';
    $('sound').disabled = true;
    $('sound').setAttribute('aria-pressed', 'false');
  }
  function audioToggle() {
    const b = $('sound');
    muted = !muted;
    try { localStorage.setItem('portfolio.sound', muted ? 'off' : 'on'); } catch {}
    held.clear();
    b.setAttribute('aria-pressed', String(!muted));
    b.textContent = muted ? 'Sound off' : 'Sound on';
    if (!muted) {
      playKey('Enter');
      setTimeout(() => playKey('Enter', true), 85);
    }
  }
  try {
    if (localStorage.getItem('portfolio.sound') === 'on') {
      muted = false;
      $('sound').setAttribute('aria-pressed', 'true');
      $('sound').textContent = 'Sound on';
    }
  } catch {}
  $('sound').onclick = audioToggle;

  const copy = $('copy-email');
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    let reset;
    copy.onclick = async () => {
      const status = $('copy-status');
      try {
        await navigator.clipboard.writeText($('address').textContent);
        status.textContent = 'Email copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents($('address'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Address selected. Use Copy to finish.';
      }
      clearTimeout(reset);
      reset = setTimeout(() => { status.textContent = ''; }, 3000);
    };
  }
  document.addEventListener('pixel-key', (e) => playKey(e.detail));
  document.addEventListener('pixel-up', (e) => playKey(e.detail, true));
  window.addEventListener('blur', () => held.clear());

  const spots = [...document.querySelectorAll('.fp .bar, .sec-head, .contact h2')];
  let pending = false;
  function move() {
    pending = false;
    const full = home.getBoundingClientRect();
    let target = home;
    if (!still && full.bottom < 100) {
      const visible = spots.filter((n) => {
        let r = n.getBoundingClientRect();
        return r.top > 85 && r.top < innerHeight - 10;
      });
      target =
        visible.sort(
          (a, b) =>
            Math.abs(a.getBoundingClientRect().top - innerHeight * 0.35) -
            Math.abs(b.getBoundingClientRect().top - innerHeight * 0.35),
        )[0] || cat.parentNode;
    }
    if (cat.parentNode === target || (document.activeElement === cat && cat.matches(':focus-visible')))
      return;
    const prev = cat.getBoundingClientRect();
    anim?.cancel();
    target.prepend(cat);
    const now = cat.getBoundingClientRect();
    if (!reduce.matches) {
      const x = Math.max(-210, Math.min(210, prev.left - now.left)),
        y = Math.max(-130, Math.min(130, prev.top - now.top));
      anim = cat.animate(
        [
          { transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 0.25 },
          { transform: 'translate(' + x / 2 + 'px,' + (y / 2 - 24) + 'px)', offset: 0.45 },
          { transform: 'translate(0,0)', opacity: 1 },
        ],
        { duration: 520, easing: 'ease-out' },
      );
    }
  }
  function tick() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(move);
    }
  }
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  tick();
  cat.addEventListener('click', () => speak(['Purr…', 'Mrrp!', 'ฅ^•ﻌ•^ฅ'][Math.floor(Math.random() * 3)]));
  $('sky').addEventListener('click', () =>
    speak(document.body.classList.contains('midnight') ? 'Night shift!' : 'Golden hour'),
  );
  $('better').addEventListener('click', () =>
    speak('Score ' + document.querySelector('.meter strong').textContent),
  );
  $('lookup').addEventListener('submit', () => speak($('question').textContent));
  $('shorten').addEventListener('submit', () =>
    speak($('result').querySelector('a') ? 'Link ready!' : 'Check the alias'),
  );
  const jump = (id) => () => {
    const n = $(id);
    n.setAttribute('tabindex', '-1');
    n.focus({ preventScroll: true });
    n.scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' });
  };
  let active = 0,
    entries = [];
  function display() {
    const list = [
      ['Go to projects', '01', jump('projects')],
      ['About Praveen', '02', jump('about')],
      ['Experience and education', '03', jump('experience')],
      ['Contact', '04', jump('contact')],
      ['Download résumé', 'PDF', () => document.querySelector('a[download]').click()],
      ['Client work at Xyron Studio', 'WORK', jump('clients')],
      ['Snip · URL shortener', 'DEMO', jump('short-links')],
      ['Classbell · Schedule a lab', 'DEMO', jump('planner')],
      ['Fitcheck · Résumé analyzer', 'DEMO', jump('fitcheck')],
      ['Askdoc · PDF search', 'DEMO', jump('askdoc')],
      ['Open Classbell timetable', 'APP', () => $('planner-link').click()],
      ['Switch sky · dusk / midnight', 'SKY', () => $('sky').click()],
      [muted ? 'Turn key sounds on' : 'Turn key sounds off', 'SFX', audioToggle],
      [
        still ? 'Let Pixel roam' : 'Keep Pixel at the keyboard',
        'CAT',
        () => {
          still = !still;
          move();
        },
      ],
      [
        'Pet Pixel',
        'CAT',
        () => {
          cat.scrollIntoView({ block: 'center' });
          cat.click();
        },
      ],
      ['Back to top', '↑', jump('top')],
    ];
    if (!$('inspect').hidden)
      list.push([
        'Toggle keyboard inspector',
        '3D',
        () => {
          jump('top')();
          $('inspect').click();
        },
      ]);
    entries = list.filter(([title, tag]) =>
      (title + ' ' + tag).toLowerCase().includes(query.value.trim().toLowerCase()),
    );
    active = 0;
    options.replaceChildren();
    entries.forEach(([name, tag], i) => {
      const item = document.createElement('div'),
        label = document.createElement('small');
      item.textContent = name;
      item.id = 'action-' + i;
      item.setAttribute('role', 'option');
      label.textContent = tag;
      item.append(label);
      item.onclick = () => run(i);
      options.append(item);
    });
    if (!entries.length) {
      const empty = document.createElement('div');
      empty.setAttribute('role', 'option');
      empty.setAttribute('aria-disabled', 'true');
      empty.textContent = 'No match. Try “projects” or “sound”.';
      options.append(empty);
    }
    highlight();
  }
  function highlight() {
    for (const [i, node] of [...options.children].entries())
      node.setAttribute('aria-selected', String(entries.length > 0 && i === active));
    if (entries.length) {
      query.setAttribute('aria-activedescendant', 'action-' + active);
      options.children[active].scrollIntoView({ block: 'nearest' });
    } else query.removeAttribute('aria-activedescendant');
  }
  function run(i) {
    if (entries[i]) {
      menu.close();
      entries[i][2]();
    }
  }
  function toggle() {
    if (menu.open) {
      menu.close();
      return;
    }
    if ($('mainnav').classList.contains('open')) $('menu').click();

    query.value = '';
    menu.showModal();
    display();
    query.focus();
  }
  $('openPalette').onclick = toggle;
  $('dismiss').onclick = () => menu.close();
  menu.onclick = (e) => {
    if (e.target === menu) menu.close();
  };
  query.oninput = display;
  document.addEventListener(
    'keydown',
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) toggle();
        return;
      }
      if (!menu.open) return;
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        menu.close();
      } else if (e.key === 'Enter' && e.target === query) {
        e.preventDefault();
        run(active);
      } else if (entries.length && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + entries.length) % entries.length;
        highlight();
      }
    },
    true,
  );
})();
document.querySelectorAll('.hero button').forEach((button) =>
  button.addEventListener('click', (e) => {
    if (e.detail > 0 && document.activeElement === button) button.blur();
  }),
);
