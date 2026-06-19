/* ============================================================
   Nikhil Singh — Portfolio interactions (vanilla JS, no deps)
   "Dusk Trading Desk" — candlestick career navigator
   ============================================================ */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(max-width: 900px)').matches;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  const bar = preloader.querySelector('.preloader__bar span');
  const pct = document.getElementById('preloaderPct');
  let p = 0;
  const tick = setInterval(() => {
    p += Math.random() * 18;
    if (p >= 100) { p = 100; clearInterval(tick); finishLoad(); }
    bar.style.width = p + '%';
    pct.textContent = 'loading market data… ' + Math.floor(p) + '%';
  }, 110);
  function finishLoad() {
    setTimeout(() => {
      preloader.classList.add('done');
      document.querySelector('.hero').classList.add('loaded');
      startTypewriter();
      drawChart();      // animate candles in after load
    }, 250);
  }
  window.addEventListener('load', () => { if (p < 100) { p = 100; bar.style.width = '100%'; clearInterval(tick); finishLoad(); } });

  /* ---------- Custom cursor ---------- */
  if (!isTouch) {
    const cursor = document.getElementById('cursor');
    const dot = document.getElementById('cursorDot');
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      dot.style.left = tx + 'px'; dot.style.top = ty + 'px';
    });
    (function loop() {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      cursor.style.left = cx + 'px'; cursor.style.top = cy + 'px';
      requestAnimationFrame(loop);
    })();
    const bindHover = () => document.querySelectorAll('[data-cursor="hover"]').forEach(el => {
      if (el.__h) return; el.__h = true;
      el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
    bindHover();
    window.__bindHover = bindHover;
  } else { window.__bindHover = () => {}; }

  /* ---------- Scroll progress + nav ---------- */
  const progress = document.getElementById('scrollProgress');
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (window.scrollY / h) * 100 + '%';
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* ---------- Floating candlestick dock (chart-only nav) ---------- */
  const dock = document.getElementById('dock');
  const dockItems = dock ? Array.from(dock.querySelectorAll('.dock__item')) : [];
  dockItems.forEach(item => item.addEventListener('click', () => {
    const t = document.getElementById(item.dataset.section);
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  }));
  // reveal dock once past the hero
  window.addEventListener('scroll', () => {
    if (dock) dock.classList.toggle('show', window.scrollY > window.innerHeight * 0.6);
  }, { passive: true });
  // scrollspy → highlight active candle
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      dockItems.forEach(it => it.classList.toggle('active', it.dataset.section === e.target.id));
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  ['about', 'experience', 'projects', 'skills', 'contact'].forEach(id => {
    const s = document.getElementById(id); if (s) spy.observe(s);
  });

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => { burger.classList.toggle('open'); menu.classList.toggle('open'); });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('open'); menu.classList.remove('open'); }));

  /* ---------- Typewriter ---------- */
  const roles = [
    'Software Development Engineer',
    'Full-stack @ CoinSwitch',
    'Backend & distributed systems',
    'Go · React Native · Spring Boot',
    'Codeforces Specialist'
  ];
  function startTypewriter() {
    const el = document.getElementById('typewriter');
    if (!el) return;
    let ri = 0, ci = 0, deleting = false;
    function type() {
      const word = roles[ri];
      el.textContent = word.slice(0, ci);
      if (!deleting) { ci++; if (ci > word.length) { deleting = true; return setTimeout(type, 1600); } }
      else { ci--; if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; } }
      setTimeout(type, deleting ? 35 : 70);
    }
    type();
  }

  /* ============================================================
     CANDLESTICK CAREER CHART — each glowing candle = a section
     ============================================================ */
  // continuity: each candle opens where the previous closed → smooth uptrend
  const SEQ = [
    { d: +6  },
    { d: +10, section: 'about',      label: 'ABOUT',      sub: 'who I am',            tab: '2022' },
    { d: -5  },
    { d: +16, section: 'experience', label: 'EXPERIENCE', sub: 'CoinSwitch · UNIQLO', tab: '2025' },
    { d: +5  },
    { d: -6  },
    { d: +14, section: 'projects',   label: 'PROJECTS',   sub: 'things I shipped',    tab: '2024' },
    { d: +5  },
    { d: +12, section: 'skills',     label: 'SKILLS',     sub: 'the full stack',      tab: 'stack' },
    { d: -4  },
    { d: +8  },
    { d: +15, section: 'contact',    label: 'CONTACT',    sub: "let's trade",         tab: '2026' }
  ];

  let candles = [];
  function buildCandles() {
    let price = 18;
    candles = SEQ.map(s => {
      const open = price;
      const close = +(open + s.d).toFixed(1);
      price = close;
      const isSec = !!s.section;
      const pad = isSec ? 5 : 3;
      return {
        open, close,
        high: +(Math.max(open, close) + pad).toFixed(1),
        low: +(Math.min(open, close) - pad).toFixed(1),
        up: close >= open,
        ...s
      };
    });
  }

  function drawChart() {
    buildCandles();
    const wrap = document.getElementById('chartCandles');
    const axis = document.getElementById('chartAxis');
    const tooltip = document.getElementById('chartTooltip');
    const chart = document.getElementById('chart');
    if (!wrap) return;

    const lo = Math.min(...candles.map(c => c.low)) - 2;
    const hi = Math.max(...candles.map(c => c.high)) + 2;
    const map = v => ((v - lo) / (hi - lo)) * 100; // % from bottom

    // price axis labels (top → bottom)
    if (axis) {
      axis.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        const val = Math.round(hi - (i / 4) * (hi - lo));
        const s = document.createElement('span');
        s.textContent = val;
        axis.appendChild(s);
      }
    }

    wrap.innerHTML = '';
    candles.forEach((c, i) => {
      const col = document.createElement('div');
      col.className = 'candle ' + (c.up ? 'up' : 'down') + (c.section ? ' candle--section' : '');

      const wick = document.createElement('div');
      wick.className = 'candle__wick';
      wick.style.bottom = map(c.low) + '%';
      wick.style.height = (map(c.high) - map(c.low)) + '%';

      const body = document.createElement('div');
      body.className = 'candle__body';
      const bTop = map(Math.max(c.open, c.close));
      const bBot = map(Math.min(c.open, c.close));
      body.style.bottom = bBot + '%';
      // animate in: start at 0 height, grow to target
      const targetH = Math.max(bTop - bBot, 1.6);
      if (!reduced) {
        body.style.height = '0%';
        requestAnimationFrame(() => requestAnimationFrame(() => { body.style.height = targetH + '%'; }));
        body.style.transitionDelay = (i * 0.06) + 's';
      } else { body.style.height = targetH + '%'; }

      col.appendChild(wick); col.appendChild(body);

      if (c.section) {
        col.dataset.section = c.section;
        col.setAttribute('data-cursor', 'hover');
        const tag = document.createElement('div');
        tag.className = 'candle__tag';
        tag.textContent = c.label;
        col.appendChild(tag);

        const gain = (((c.close - c.open) / c.open) * 100).toFixed(1);
        const dir = c.up ? '▲' : '▼';
        const showTip = (e) => {
          tooltip.innerHTML =
            `<div class="tt-name">${c.label}</div>` +
            `<div class="tt-sub">${c.sub}</div>` +
            `<div class="tt-change" style="color:${c.up ? 'var(--up)' : 'var(--down)'}">${dir} ${c.up ? '+' : ''}${gain}% · O ${c.open} C ${c.close}</div>` +
            `<span class="tt-open">↳ click to open §</span>`;
          tooltip.classList.add('show');
          const cr = chart.getBoundingClientRect();
          const x = e.clientX - cr.left;
          tooltip.style.left = Math.min(Math.max(x - 65, 6), cr.width - 150) + 'px';
          tooltip.style.top = '12px';
        };
        col.addEventListener('mouseenter', showTip);
        col.addEventListener('mousemove', showTip);
        col.addEventListener('mouseleave', () => tooltip.classList.remove('show'));
        col.addEventListener('click', () => {
          const target = document.getElementById(c.section);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
      }
      wrap.appendChild(col);
    });

    // crosshair
    if (!isTouch) {
      const crossX = document.getElementById('crossX');
      const crossY = document.getElementById('crossY');
      chart.addEventListener('mousemove', e => {
        const r = chart.getBoundingClientRect();
        chart.classList.add('cross');
        crossX.style.top = (e.clientY - r.top) + 'px';
        crossY.style.left = (e.clientX - r.left) + 'px';
      });
      chart.addEventListener('mouseleave', () => chart.classList.remove('cross'));
    }

    window.__bindHover();
  }

  /* ---------- "Live" price tick in the panel header ---------- */
  (function livePrice() {
    const el = document.getElementById('tpPrice');
    const chg = document.getElementById('tpChange');
    if (!el || reduced) return;
    let base = 94.20;
    setInterval(() => {
      const delta = (Math.random() - 0.45) * 0.6;
      base = Math.max(90, Math.min(98, base + delta));
      el.textContent = base.toFixed(2);
      const up = delta >= 0;
      chg.className = 'tp-change ' + (up ? 'up' : 'down');
      chg.textContent = (up ? '▲' : '▼') + ' +' + (380 + (base - 90) * 12).toFixed(0) + '%';
    }, 1400);
  })();

  /* ---------- Ticker tape (tech as tradeable symbols) ---------- */
  (function tickerTape() {
    const track = document.getElementById('tickerTrack');
    if (!track) return;
    const syms = [
      ['GO', '+18.4%', 1], ['REACT', '+9.2%', 1], ['SPRING', '+5.1%', 1],
      ['KAFKA', '-2.3%', 0], ['gRPC', '+7.8%', 1], ['GCP', '+12.0%', 1],
      ['AWS', '+4.6%', 1], ['DOCKER', '-1.1%', 0], ['MONGO', '+3.3%', 1],
      ['RAG', '+27.5%', 1], ['SQL', '+2.0%', 1], ['REDIS', '-0.8%', 0]
    ];
    const make = () => syms.map(([s, c, u]) =>
      `<span class="tt-item"><b>${s}</b> <span class="${u ? 'up' : 'down'}">${u ? '▲' : '▼'} ${c}</span></span>`
    ).join('<span class="tt-item" style="color:var(--text-faint)">•</span>');
    track.innerHTML = make() + '<span class="tt-item" style="color:var(--text-faint)">•</span>' + make();
  })();

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.06 + 's'; io.observe(el); });

  /* ---------- Animated counters ---------- */
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '', prefix = el.dataset.prefix || '';
      let start = null;
      function step(ts) {
        if (!start) start = ts;
        const prog = Math.min((ts - start) / 1500, 1);
        const eased = 1 - Math.pow(1 - prog, 3);
        el.textContent = prefix + Math.floor(eased * target) + suffix;
        if (prog < 1) requestAnimationFrame(step); else el.textContent = prefix + target + suffix;
      }
      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.count').forEach(el => counterIO.observe(el));

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !reduced) {
    document.querySelectorAll('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width/2) * 0.25}px, ${(e.clientY - r.top - r.height/2) * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- 3D tilt cards ---------- */
  if (!isTouch && !reduced) {
    document.querySelectorAll('.tilt').forEach(card => {
      const glow = card.querySelector('.card__glow');
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 6}deg) rotateY(${(px - 0.5) * 6}deg) translateY(-6px)`;
        if (glow) { glow.style.left = (e.clientX - r.left) + 'px'; glow.style.top = (e.clientY - r.top) + 'px'; }
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- Particle constellation background ---------- */
  if (!reduced) {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let w, h, parts = [], mouse = { x: -999, y: -999 };
    const COUNT = isTouch ? 34 : 80;
    const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
    resize(); addEventListener('resize', resize);
    addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    for (let i = 0; i < COUNT; i++) parts.push({ x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-.5)*.4, vy: (Math.random()-.5)*.4, r: Math.random()*1.6+.4 });
    (function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const a = parts[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        const mdx = a.x - mouse.x, mdy = a.y - mouse.y, md = Math.hypot(mdx, mdy);
        if (md < 130) { a.x += (mdx/md)*.8; a.y += (mdy/md)*.8; }
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI*2); ctx.fillStyle = 'rgba(22,199,132,0.5)'; ctx.fill();
        for (let j = i+1; j < parts.length; j++) {
          const b = parts[j], dx = a.x-b.x, dy = a.y-b.y, dist = Math.hypot(dx, dy);
          if (dist < 130) { ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.strokeStyle = `rgba(77,141,255,${0.12*(1-dist/130)})`; ctx.lineWidth = 0.6; ctx.stroke(); }
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---------- Console easter egg ---------- */
  console.log('%c📈 Built from scratch by Nikhil Singh.', 'color:#16c784;font-size:14px;font-family:monospace;');
  console.log('%cLike the chart? Let\'s talk → nikhil.singh.ug22@nsut.ac.in', 'color:#4d8dff;font-family:monospace;');
})();
