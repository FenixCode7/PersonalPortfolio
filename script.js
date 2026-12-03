(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();
  const clock = document.getElementById('clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tick = () => { clock.textContent = `${fmt.format(new Date())} IST`; };
  tick();
  setInterval(tick, 30_000);

  const top = document.getElementById('top');
  const menu = document.getElementById('menu');
  const nav = document.getElementById('nav');
  const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  const links = [...nav.querySelectorAll('a')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

  const glyphs = 'abcdefghijklmnopqrstuvwxyz#%&*+=/<>_';
  document.querySelectorAll('[data-decrypt]').forEach((el) => {
    const finalText = el.textContent;
    el.setAttribute('aria-label', finalText);
    if (reduceMotion) return;

    let running = false;
    const run = () => {
      if (running) return;
      running = true;
      const duration = 1100;
      const start = performance.now();
      const timer = setInterval(() => {
        const p = Math.min((performance.now() - start) / duration, 1);
        const revealed = Math.floor(p * finalText.length);
        let html = '';
        for (let i = 0; i < finalText.length; i++) {
          const ch = finalText[i];
          if (i < revealed || ch === ' ') html += ch;
          else html += `<span class="scramble">${glyphs[(Math.random() * glyphs.length) | 0]}</span>`;
        }
        el.innerHTML = html;
        if (p >= 1) {
          clearInterval(timer);
          el.textContent = finalText;
          running = false;
        }
      }, 40);
    };
    const willBoot = !document.documentElement.classList.contains('booted');
    setTimeout(run, willBoot ? 1150 : 0);
    el.addEventListener('mouseenter', run);
  });

  if (finePointer) {
    document.querySelectorAll('[data-spot]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--mx', '-999px');
        card.style.setProperty('--my', '-999px');
      });
    });
  }

  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach((wrap) => {
      const frame = wrap.querySelector('.portrait-frame');
      wrap.addEventListener('pointermove', (e) => {
        const r = frame.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        frame.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
        frame.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
        frame.style.setProperty('--gx', `${x * 100}%`);
        frame.style.setProperty('--gy', `${y * 100}%`);
      });
      wrap.addEventListener('pointerleave', () => {
        frame.style.setProperty('--rx', '0deg');
        frame.style.setProperty('--ry', '0deg');
      });
    });
  }

  const revealTargets = document.querySelectorAll('.section-head, .project, .earlier, .terminal, .about-grid, .contact-grid > *');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }

  const EMAIL = 'iamsank0728@gmail.com';
  const GMAIL_COMPOSE = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;
  const LINKS = {
    github: 'https://github.com/FenixCode7',
    linkedin: 'https://www.linkedin.com/in/sankha-adak-b01916366',
  };
  const PROJECTS = [
    { id: 'short-route', name: 'Short Route', url: 'https://waste-collection-track.vercel.app/', what: 'waste-collection route optimiser (BFS / DFS / Dijkstra)' },
    { id: 'sukun', name: 'Sukun', url: 'https://fell-sukun.vercel.app/', what: 'AI mental-health companion, Grok API' },
    { id: 'filevault', name: 'FileVault', url: 'https://file-vault-sank.vercel.app/', what: 'offline file reader PWA, 15+ formats' },
    { id: 'pdf-creator', name: 'PDF Creator', url: 'https://pdf-creator-sank.vercel.app/', what: 'images → PDF, fully in the browser' },
    { id: 'aqweather', name: 'AQWeather', url: 'https://aqweather-sankha.vercel.app/', what: 'weather + air quality, Django backend' },
  ];
  const findProject = (q) => {
    const k = q.toLowerCase().replace(/[^a-z]/g, '');
    return PROJECTS.find((p) => p.id.replace(/-/g, '').startsWith(k) || p.name.toLowerCase().replace(/[^a-z]/g, '').startsWith(k));
  };
  const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); return true; } catch { return false; }
  };

  const copyBtn = document.getElementById('copy');
  copyBtn.addEventListener('click', async () => {
    const ok = await copyEmail();
    copyBtn.textContent = ok ? 'copied' : 'press ctrl+c';
    copyBtn.classList.toggle('done', ok);
    setTimeout(() => { copyBtn.textContent = 'copy'; copyBtn.classList.remove('done'); }, 1800);
  });

  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  const setStatus = (html, kind = '') => { statusEl.className = `form-status mono ${kind}`; statusEl.innerHTML = html; };
  const fallback = `or <a href="${GMAIL_COMPOSE}" target="_blank" rel="noopener">write to me in Gmail</a>`;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data._honey) { setStatus('Thanks!', 'ok'); form.reset(); return; }

    let bad = false;
    form.querySelectorAll('.field').forEach((f) => {
      const input = f.querySelector('input, textarea');
      const invalid = !input.value.trim() || !input.checkValidity();
      f.classList.toggle('invalid', invalid);
      if (invalid && !bad) { input.focus(); bad = true; }
    });
    if (bad) { setStatus('Please fill in your name, a valid email and a message.', 'err'); return; }

    const btn = form.querySelector('.send');
    const label = btn.querySelector('.send-label');
    btn.disabled = true;
    label.textContent = 'sending…';
    setStatus('');

    try {
      const res = await fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: data.name.trim(),
          email: data.email.trim(),
          message: data.message.trim(),
          _replyto: data.email.trim(),
          _subject: `Portfolio: new message from ${data.name.trim()}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok && String(out.success) === 'true') {
        setStatus('Sent. Thanks, I\'ll get back to you soon.', 'ok');
        form.reset();
      } else if (/activat/i.test(out.message || '')) {
        setStatus(`The inbox isn't switched on yet. Please ${fallback.replace(/^or /, '')} for now.`, 'err');
      } else {
        throw new Error(out.message || `Request failed (${res.status})`);
      }
    } catch (err) {
      setStatus(`Couldn't send: ${String(err.message).replace(/</g, '&lt;')}. ${fallback}.`, 'err');
    } finally {
      btn.disabled = false;
      label.textContent = 'send message';
    }
  });
  form.querySelectorAll('input, textarea').forEach((el) =>
    el.addEventListener('input', () => el.closest('.field')?.classList.remove('invalid')));

  const termBody = document.getElementById('termBody');
  const termForm = document.getElementById('termForm');
  const termIn = document.getElementById('termIn');
  const history = [];
  let hIndex = 0;

  const print = (text, cls = '') => {
    const p = document.createElement('p');
    p.className = `term-out ${cls}`;
    p.innerHTML = text;
    termForm.before(p);
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

  const commands = {
    help: () => print(
      'available commands:\n' +
      '  whoami      who is this guy\n' +
      '  projects    list what I\'ve shipped\n' +
      '  open &lt;name&gt; open a project, e.g. open sukun\n' +
      '  stack       tools I use\n' +
      '  education   where I study\n' +
      '  contact     how to reach me\n' +
      '  github · linkedin · email\n' +
      '  ls · cd &lt;section&gt; · clear', 'muted'),
    whoami: () => print('Sankha Adak: backend developer, M.Tech CSE @ PES University, Bangalore.\nPython · Django · DRF · FastAPI · PostgreSQL · Docker'),
    projects: () => print(PROJECTS.map((p) => `  ${p.id.padEnd(12)} ${p.what}`).join('\n') + '\n\ntype "open <name>" to launch one', ''),
    open: (arg) => {
      if (!arg) return print('usage: open &lt;project&gt;   (try: open filevault)', 'muted');
      const p = findProject(arg);
      if (!p) return print(`no project called "${esc(arg)}". type "projects" to see the list.`, 'muted');
      print(`opening ${p.name}… ${link(p.url, p.url)}`);
      window.open(p.url, '_blank', 'noopener');
    },
    stack: () => print('python, django, drf, fastapi, flask, node.js\npostgresql, mysql · pandas, numpy, scikit-learn, tensorflow\ndocker, git, ci/cd, linux, postman, vercel'),
    education: () => print('2026–28  M.Tech CSE, PES University (pursuing)\n2021–26  B.Tech CSE, Budge Budge Institute of Technology, CGPA 7.18'),
    contact: () => { print(`email: ${link(GMAIL_COMPOSE, EMAIL)}\nor use the form below. Taking you there…`); setTimeout(() => scrollToId('contact'), 500); },
    email: async () => { const ok = await copyEmail(); print(ok ? `copied ${EMAIL} to clipboard ✓` : `email: ${link(GMAIL_COMPOSE, EMAIL)}`); },
    github: () => { print(link(LINKS.github, LINKS.github)); window.open(LINKS.github, '_blank', 'noopener'); },
    linkedin: () => { print(link(LINKS.linkedin, LINKS.linkedin)); window.open(LINKS.linkedin, '_blank', 'noopener'); },
    ls: () => print('home/  work/  stack/  about/  contact/', 'muted'),
    cd: (arg) => {
      const id = (arg || '').replace(/[/.~]/g, '') || 'home';
      if (!document.getElementById(id)) return print(`cd: no such section: ${esc(arg)}`, 'muted');
      scrollToId(id);
    },
    clear: () => termBody.querySelectorAll('.term-out, .term-cmd, dl').forEach((n) => n.remove()),
    sudo: () => print('nice try. you\'re not in the sudoers file. this will be reported.', 'muted'),
    date: () => print(new Date().toString()),
    hello: () => print('hey! type "contact" if you want to talk.'),
  };
  commands.hi = commands.hello;
  commands.about = commands.whoami;

  termForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = termIn.value.trim();
    termIn.value = '';
    if (!raw) return;
    history.push(raw);
    hIndex = history.length;
    print(`<span class="accent">$</span> ${raw.replace(/</g, '&lt;')}`, 'term-cmd');
    const [cmd, ...rest] = raw.split(/\s+/);
    const fn = commands[cmd.toLowerCase()];
    if (fn) fn(rest.join(' '));
    else print(`command not found: ${cmd.replace(/</g, '&lt;')}. try "help"`, 'muted');
    termBody.scrollTop = termBody.scrollHeight;
  });
  termIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hIndex > 0) { termIn.value = history[--hIndex]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hIndex = Math.min(hIndex + 1, history.length); termIn.value = history[hIndex] || ''; e.preventDefault(); }
    if (e.key === 'Tab') {
      const names = [...Object.keys(commands), ...PROJECTS.map((p) => `open ${p.id}`)];
      const hit = names.find((n) => n.startsWith(termIn.value.toLowerCase()) && termIn.value);
      if (hit) { termIn.value = hit; e.preventDefault(); }
    }
  });
  termBody.addEventListener('click', (e) => {
    if (!e.target.closest('a') && !window.getSelection().toString()) termIn.focus({ preventScroll: true });
  });

  const palette = document.getElementById('palette');
  const palIn = document.getElementById('palIn');
  const palList = document.getElementById('palList');
  const palBtn = document.getElementById('palBtn');
  if (/Mac|iPhone|iPad/.test(navigator.platform)) document.getElementById('palKey').textContent = '⌘';

  const actions = [
    ...['home', 'work', 'stack', 'about', 'contact'].map((id) => ({ label: `Go to ${id}`, group: 'section', run: () => scrollToId(id) })),
    ...PROJECTS.map((p) => ({ label: `Open ${p.name}`, group: 'project', run: () => window.open(p.url, '_blank', 'noopener') })),
    { label: 'Send me a message', group: 'contact', run: () => { scrollToId('contact'); setTimeout(() => form.querySelector('input').focus({ preventScroll: true }), 600); } },
    { label: 'Write in Gmail', group: 'contact', run: () => window.open(GMAIL_COMPOSE, '_blank', 'noopener') },
    { label: 'Copy email address', group: 'contact', run: () => copyEmail() },
    { label: 'GitHub: FenixCode7', group: 'social', run: () => window.open(LINKS.github, '_blank', 'noopener') },
    { label: 'LinkedIn', group: 'social', run: () => window.open(LINKS.linkedin, '_blank', 'noopener') },
  ];
  let palItems = [];
  let palSel = 0;

  const renderPal = () => {
    const q = palIn.value.trim().toLowerCase();
    palItems = actions.filter((a) => `${a.label} ${a.group}`.toLowerCase().includes(q));
    palSel = Math.min(palSel, Math.max(palItems.length - 1, 0));
    palList.innerHTML = palItems.length
      ? palItems.map((a, i) => `<li role="option" data-i="${i}" aria-selected="${i === palSel}"><span>${a.label}</span><span class="pal-group">${a.group}</span></li>`).join('')
      : '<li class="pal-empty">Nothing matches. Try "sukun" or "email".</li>';
    palList.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  };
  let lastFocus = null;
  const openPal = () => {
    lastFocus = document.activeElement;
    palette.hidden = false;
    palIn.value = '';
    palSel = 0;
    renderPal();
    palIn.focus();
  };
  const closePal = () => { palette.hidden = true; lastFocus?.focus?.({ preventScroll: true }); };
  const runPal = (i) => { const a = palItems[i]; if (!a) return; closePal(); a.run(); };

  palBtn.addEventListener('click', openPal);
  palIn.addEventListener('input', () => { palSel = 0; renderPal(); });
  palIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { palSel = (palSel + 1) % Math.max(palItems.length, 1); renderPal(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { palSel = (palSel - 1 + palItems.length) % Math.max(palItems.length, 1); renderPal(); e.preventDefault(); }
    if (e.key === 'Enter') { runPal(palSel); e.preventDefault(); }
  });
  palList.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) runPal(+li.dataset.i); });
  palList.addEventListener('mousemove', (e) => {
    const li = e.target.closest('li[data-i]');
    if (li && +li.dataset.i !== palSel) { palSel = +li.dataset.i; renderPal(); }
  });
  palette.addEventListener('click', (e) => { if (e.target === palette) closePal(); });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.hidden ? openPal() : closePal(); }
    else if (e.key === 'Escape' && !palette.hidden) closePal();
  });

  const boot = document.getElementById('boot');
  if (document.documentElement.classList.contains('booted') || reduceMotion) {
    boot.remove();
  } else {
    const log = document.getElementById('bootLog');
    const lines = [
      '<b>sankha@adak</b>:~$ ./portfolio --start',
      'loading projects ........ <b>5 found</b>',
      'connecting inbox ........ <b>ok</b>',
      'ready.',
    ];
    let i = 0;
    const next = () => {
      if (i < lines.length) { log.innerHTML += (i ? '\n' : '') + lines[i++]; setTimeout(next, 190); return; }
      setTimeout(() => {
        boot.classList.add('done');
        try { sessionStorage.setItem('booted', '1'); } catch {}
        setTimeout(() => boot.remove(), 500);
      }, 220);
    };
    next();
    boot.addEventListener('click', () => boot.classList.add('done'));
  }

  const canvas = document.getElementById('dots');
  const ctx = canvas.getContext('2d');
  const GAP = 26;
  const RADIUS = 160;
  let w = 0, h = 0, dpr = 1;
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  let raf = 0;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    mouse.x += (mouse.tx - mouse.x) * 0.18;
    mouse.y += (mouse.ty - mouse.y) * 0.18;
    for (let y = GAP / 2; y < h; y += GAP) {
      for (let x = GAP / 2; x < w; x += GAP) {
        const d = Math.hypot(x - mouse.x, y - mouse.y);
        if (d < RADIUS) {
          const t = 1 - d / RADIUS;
          ctx.fillStyle = `rgba(181, 243, 107, ${0.12 + t * 0.6})`;
          ctx.beginPath();
          ctx.arc(x, y, 1 + t * 1.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(233, 236, 232, 0.07)';
          ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
        }
      }
    }
  };

  const loop = () => {
    draw();
    if (Math.abs(mouse.tx - mouse.x) > 0.5 || Math.abs(mouse.ty - mouse.y) > 0.5) raf = requestAnimationFrame(loop);
    else raf = 0;
  };

  window.addEventListener('resize', resize);
  if (finePointer && !reduceMotion) {
    window.addEventListener('pointermove', (e) => {
      if (mouse.x < -9000) { mouse.x = e.clientX; mouse.y = e.clientY; }
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      mouse.tx = mouse.ty = mouse.x = mouse.y = -9999;
      draw();
    });
  }
  resize();
})();
