/**
 * COMMONS COLLECTIVE — MOTION FX
 * Built on Motion (motion.dev, vendored at static/js/vendor/motion.min.js)
 * using Animate UI's motion tokens and rules (.claude/skills/animate-ui).
 *
 * Level: expressive. Every effect has a reduced-motion path:
 * fades and blurs stay, movement goes.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var M = window.Motion;

  function markReady() {
    window.__fxReady = true;
  }

  if (!M || typeof M.animate !== 'function') {
    root.classList.remove('fx');
    markReady();
    return;
  }

  var animate = M.animate;
  var inView = M.inView;
  var press = M.press;
  var scroll = M.scroll;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // The head script drops `.fx` if this file was slow to arrive; then nothing is hidden.
  var revealing = root.classList.contains('fx');

  /* ── Animate UI tokens (references/tokens.md) ─────────────── */
  var ease = {
    out: [0.23, 1, 0.32, 1],
    soft: [0.215, 0.61, 0.355, 1],
    color: [0.25, 0.1, 0.25, 1],
    inOut: [0.77, 0, 0.175, 1],
    leave: [0, 0, 0.58, 1],
    enter: [0.25, 0.1, 0.35, 1]
  };

  function sp(stiffness, damping, extra) {
    var s = { type: 'spring', stiffness: stiffness, damping: damping };
    if (extra) for (var k in extra) s[k] = extra[k];
    return s;
  }

  var spring = {
    press: sp(550, 30, { restSpeed: 10 }),
    entrance: sp(200, 20),
    highlight: sp(500, 40),
    selection: sp(300, 30),
    toast: sp(280, 24),
    number: sp(90, 50),
    // Components with their own character keep their own spring (tokens.md)
    magnetic: sp(300, 18, { mass: 0.6 }),
    tilt: sp(260, 20)
  };

  var tr = {
    reveal: { duration: 0.3, ease: ease.out },
    blurIn: { duration: 0.45, ease: ease.out },
    menu: { duration: 0.22, ease: ease.soft },
    color: { duration: 0.2, ease: ease.color },
    panelOut: { duration: 0.15, ease: ease.leave },
    panelIn: { duration: 0.3, ease: ease.enter },
    shake: { duration: 0.4, ease: ease.inOut },
    instant: { duration: 0 }
  };

  var SCALE = { press: 0.97, choice: 0.985 };
  var STAGGER = 0.08;      // between items arriving together (page.md: 80–100ms)
  var WORD_STAGGER = 0.05;

  function safe(name, fn) {
    try {
      fn();
    } catch (err) {
      if (window.console) console.error('[motion-fx] ' + name, err);
    }
  }

  function each(sel, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), fn);
  }

  function clearBlur(el) {
    el.style.filter = '';
  }

  /* ════════════════════════════════════════════════════════════
     1. SCROLL REVEALS — fade + rise + blur, staggered per view
     ════════════════════════════════════════════════════════════ */

  // KEEP IN SYNC with the `.fx :is(...)` rule in static/css/motion.css
  var REVEAL_SEL = [
    '.hero-eyebrow', '.hero-divider', '.hero-lead', '.hero-actions', '.hero-stat',
    '.page-header .section-label', '.page-header .subtitle',
    '.content-section > *', '.article-wrap > *', '.body-text > *',
    '.join-grid > *', '.cards-grid > .card', '.nav-cards > .nav-card',
    '.ways-to-join > .way-item', '.dashboard-wrap > *',
    '.footer-inner > *', '.footer-bottom'
  ].join(', ');

  var CARD_SEL = [
    '.card', '.nav-card', '.way-item', '.notice-card', '.toc', '.part-header',
    '.pull-quote', '.form-wrap', '.dashboard-table-wrap', '.tab-content',
    '.declaration-form-header', 'blockquote', 'form'
  ].join(', ');

  var revealed = new WeakSet();

  function isSkippable(el) {
    var t = el.tagName;
    return t === 'SCRIPT' || t === 'STYLE' || t === 'TEMPLATE' || t === 'BR' ||
      (t === 'INPUT' && el.type === 'hidden');
  }

  /** Splits a heading into word spans, keeping inner markup (.accent). */
  function splitWords(el) {
    if (el.__fxWords) return el.__fxWords;
    var words = [];
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              var s = document.createElement('span');
              s.className = 'fx-word';
              s.setAttribute('aria-hidden', 'true');
              s.textContent = part;
              frag.appendChild(s);
              words.push(s);
            }
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    })(el);
    el.__fxWords = words;
    return words;
  }

  /** Fade in, optionally rising / sliding / scaling out of a blur. */
  function rise(el, o) {
    var d = o.delay || 0;
    var kf = { opacity: [0, 1] };
    var t = { delay: d, opacity: tr.reveal };
    if (o.blur) {
      kf.filter = ['blur(' + o.blur + 'px)', 'blur(0px)'];
      t.filter = tr.blurIn;
    }
    if (!reduce) {
      var s = o.spring || spring.entrance;
      if (o.y) { kf.y = [o.y, 0]; t.y = s; }
      if (o.x) { kf.x = [o.x, 0]; t.x = s; }
      if (o.scale) { kf.scale = [o.scale, 1]; t.scale = s; }
    }
    var a = animate(el, kf, t);
    if (o.blur) a.then(function () { clearBlur(el); });
    return a;
  }

  function kindOf(el) {
    var c = el.classList;
    if (c.contains('hero-divider')) return 'line';
    if (c.contains('hero-stat')) return 'stat';
    if (c.contains('section-title')) return 'title';
    if (el.matches(CARD_SEL)) return 'card';
    return 'text';
  }

  function play(el, delay) {
    switch (kindOf(el)) {
      case 'line':
        animate(el, { opacity: [0, 1], scaleX: [reduce ? 1 : 0, 1] },
          { delay: delay, opacity: tr.reveal, scaleX: { duration: 0.9, ease: ease.out } });
        break;

      case 'stat':
        rise(el, { delay: delay, x: 32, blur: 4 });
        countUp(el, delay + 0.15);
        break;

      case 'title': {
        var words = splitWords(el);
        words.forEach(function (w) { w.style.opacity = '0'; });
        el.style.opacity = '1';
        words.forEach(function (w, i) {
          rise(w, { delay: delay + i * WORD_STAGGER, y: 18, blur: 4 });
        });
        break;
      }

      case 'card':
        rise(el, { delay: delay, y: 28, blur: 4 });
        break;

      default:
        rise(el, { delay: delay, y: 16, blur: 2 });
    }
    // Lets CSS draw rules (pull quotes, TOC, part headers) as the block arrives
    window.setTimeout(function () { el.classList.add('is-in'); }, delay * 1000);
  }

  // Items entering in the same frame stagger together, in document order.
  var queue = [];
  var flushScheduled = false;

  function flush() {
    flushScheduled = false;
    var items = queue.splice(0).sort(function (a, b) {
      return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    items.forEach(function (el, i) {
      play(el, Math.min(i, 8) * STAGGER);
    });
  }

  function enqueue(el) {
    if (revealed.has(el)) return;
    revealed.add(el);
    queue.push(el);
    if (!flushScheduled) {
      flushScheduled = true;
      window.requestAnimationFrame(flush);
    }
  }

  function setupReveals() {
    if (!revealing) return;
    var all = Array.prototype.slice.call(document.querySelectorAll(REVEAL_SEL));
    var set = new Set(all);
    var targets = [];

    // A candidate holding other candidates becomes a plain container:
    // shown at once, with its own children revealed instead (leaves only).
    function walk(el) {
      if (isSkippable(el)) return;
      if (el.querySelector(REVEAL_SEL)) {
        Array.prototype.forEach.call(el.children, function (child) {
          if (!set.has(child) && !isSkippable(child)) child.style.opacity = '0';
        });
        el.style.opacity = '1';
        Array.prototype.forEach.call(el.children, walk);
      } else {
        targets.push(el);
      }
    }

    all.filter(function (el) {
      for (var p = el.parentElement; p; p = p.parentElement) {
        if (set.has(p)) return false;
      }
      return true;
    }).forEach(walk);

    // Wait for the CC loader's curtain (base.html) so the entrance is seen, not played behind it
    (window.ccLoaderGate || Promise.resolve()).then(function () {
      targets.forEach(function (el) {
        inView(el, function () { enqueue(el); }, { amount: 'some', margin: '0px 0px -6% 0px' });
      });
    });
  }

  /* ── Counting numbers (Animate UI "Counting Number") ──────── */
  function countUp(stat, delay) {
    var num = stat.querySelector('.num');
    if (!num || num.__fxCounted) return;
    var text = num.textContent.trim();
    if (!/^\d+$/.test(text)) return;
    num.__fxCounted = true;

    var to = parseInt(text, 10);
    // A year reads wrong counted from 0: start near it (page.md)
    var from = to >= 1000 ? to - 20 : 0;

    num.textContent = '';
    var sr = document.createElement('span');
    sr.className = 'fx-sr';
    sr.textContent = text;
    var shown = document.createElement('span');
    shown.setAttribute('aria-hidden', 'true');
    shown.textContent = reduce ? text : String(from);
    num.appendChild(sr);
    num.appendChild(shown);
    if (reduce) return;

    var opts = { delay: delay, onUpdate: function (v) { shown.textContent = String(Math.round(v)); } };
    for (var k in spring.number) opts[k] = spring.number[k];
    animate(from, to, opts);
  }

  /* ════════════════════════════════════════════════════════════
     2. HERO — commons network canvas, glint, magnetic CTAs
     ════════════════════════════════════════════════════════════ */

  function heroNetwork() {
    var hero = document.querySelector('.hero');
    if (!hero || !hero.getBoundingClientRect) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'fx-hero-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, nodes = [];
    var pointer = { x: -9999, y: -9999, on: false };
    var running = false, visible = false, raf = 0;
    var LINK = 130, REACH = 190;

    function seed() {
      var n = Math.round(Math.min(90, Math.max(28, (W * H) / 15000)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        var vx = (Math.random() - 0.5) * 0.3;
        var vy = (Math.random() - 0.5) * 0.3;
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: vx, vy: vy, bx: vx, by: vy,
          r: 1 + Math.random() * 1.6,
          red: Math.random() < 0.15
        });
      }
    }

    function resize() {
      var r = hero.getBoundingClientRect();
      if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return;
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw();
    }

    function step() {
      for (var i = 0; i < nodes.length; i++) {
        var p = nodes[i];
        if (pointer.on) {
          var dx = pointer.x - p.x, dy = pointer.y - p.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < REACH && d > 1) {
            var f = (1 - d / REACH) * 0.035;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
        }
        // Relax back toward each node's own drift
        p.vx += (p.bx - p.vx) * 0.02;
        p.vy += (p.by - p.vy) * 0.02;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var i, j, a, b, dx, dy, d2, d;
      var L2 = LINK * LINK;
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x;
          dy = a.y - b.y;
          d2 = dx * dx + dy * dy;
          if (d2 < L2) {
            d = Math.sqrt(d2);
            ctx.strokeStyle = 'rgba(242,237,226,' + ((1 - d / LINK) * 0.14).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      if (pointer.on) {
        for (i = 0; i < nodes.length; i++) {
          a = nodes[i];
          dx = a.x - pointer.x;
          dy = a.y - pointer.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < REACH) {
            ctx.strokeStyle = 'rgba(204,31,31,' + ((1 - d / REACH) * 0.5).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.fillStyle = a.red ? 'rgba(204,31,31,0.85)' : 'rgba(242,237,226,0.45)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      step();
      draw();
      raf = window.requestAnimationFrame(loop);
    }

    // Loops pause off screen and stop under reduced motion (rules.md)
    function start() {
      if (running || reduce) return;
      running = true;
      raf = window.requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(raf);
    }

    if (window.ResizeObserver) {
      new ResizeObserver(resize).observe(hero);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();

    inView(hero, function () {
      visible = true;
      if (!document.hidden) start();
      return function () {
        visible = false;
        stop();
      };
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (visible) start();
    });

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.on = true;
      if (reduce) draw();
    });
    hero.addEventListener('pointerleave', function () {
      pointer.on = false;
      if (reduce) draw();
    });

    animate(canvas, { opacity: [0, 1] }, { duration: 1.4, delay: 0.2, ease: ease.out });
  }

  function heroGlint() {
    var em = document.querySelector('.hero h1 em');
    if (!em || reduce) return;
    inView(em, function () {
      em.classList.add('is-playing');
      return function () { em.classList.remove('is-playing'); };
    });
  }

  function magnetic(el) {
    if (!finePointer || reduce) return;
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) * 0.3;
      var dy = (e.clientY - (r.top + r.height / 2)) * 0.4;
      animate(el, {
        x: Math.max(-10, Math.min(10, dx)),
        y: Math.max(-6, Math.min(6, dy))
      }, spring.magnetic);
    });
    el.addEventListener('pointerleave', function () {
      animate(el, { x: 0, y: 0 }, spring.magnetic);
    });
  }

  function heroStatsTilt() {
    if (!finePointer || reduce) return;
    each('.hero-stat', function (el) {
      animate(el, { transformPerspective: 700 }, tr.instant);
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        animate(el, { rotateY: px * 10, rotateX: -py * 10 }, spring.tilt);
      });
      el.addEventListener('pointerleave', function () {
        animate(el, { rotateX: 0, rotateY: 0 }, spring.tilt);
      });
    });
  }

  /* ════════════════════════════════════════════════════════════
     3. BUTTONS & CARDS — press, ripple, spotlight
     ════════════════════════════════════════════════════════════ */

  function ripple(el, ev) {
    var r = el.getBoundingClientRect();
    var fromKeyboard = !ev || (!ev.clientX && !ev.clientY);
    var x = fromKeyboard ? r.width / 2 : ev.clientX - r.left;
    var y = fromKeyboard ? r.height / 2 : ev.clientY - r.top;
    var size = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;

    var s = document.createElement('span');
    s.className = 'fx-ripple';
    s.setAttribute('aria-hidden', 'true');
    s.style.width = s.style.height = size + 'px';
    s.style.left = (x - size / 2) + 'px';
    s.style.top = (y - size / 2) + 'px';
    el.appendChild(s);

    var a = reduce
      ? animate(s, { opacity: [0.2, 0] }, { duration: 0.5, ease: ease.out })
      : animate(s, { scale: [0, 1], opacity: [0.28, 0] }, {
        scale: { duration: 0.6, ease: ease.out },
        opacity: { duration: 0.75, ease: ease.out }
      });
    a.then(function () { s.remove(); });
  }

  function setupPress() {
    // Press: scale.press on spring.press; whole cards take scale.choice. No hover scale.
    press('.btn, .nav-card', function (el, ev) {
      var isCard = el.classList.contains('nav-card');
      if (!reduce) animate(el, { scale: isCard ? SCALE.choice : SCALE.press }, spring.press);
      if (!isCard) ripple(el, ev);
      return function () {
        if (!reduce) animate(el, { scale: 1 }, spring.press);
      };
    });

    each('.hero-actions .btn', magnetic);
  }

  function setupSpotlight() {
    each('.card, .nav-card, .hero-stat, .way-item', function (el) {
      el.classList.add('fx-spot');
      if (!finePointer) return;
      var frame = 0, px = 0, py = 0;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        px = e.clientX - r.left;
        py = e.clientY - r.top;
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          frame = 0;
          el.style.setProperty('--mx', px + 'px');
          el.style.setProperty('--my', py + 'px');
        });
      });
    });
  }

  /* ════════════════════════════════════════════════════════════
     4. NAVIGATION — gliding underline, mobile menu, progress bar
     ════════════════════════════════════════════════════════════ */

  function navIndicator() {
    var list = document.getElementById('navLinks');
    var nav = list && list.closest('.site-nav');
    if (!nav) return;

    var bar = document.createElement('span');
    bar.className = 'fx-nav-indicator';
    bar.setAttribute('aria-hidden', 'true');
    nav.appendChild(bar);

    var triggers = list.querySelectorAll(':scope > li > a, :scope > li > .dropdown-toggle');
    var active = list.querySelector(':scope > li > a.active');
    var shown = false;
    var current = null;

    function geom(t) {
      var nr = nav.getBoundingClientRect();
      var r = t.getBoundingClientRect();
      var cs = window.getComputedStyle(t);
      var pl = parseFloat(cs.paddingLeft) || 0;
      var pr = parseFloat(cs.paddingRight) || 0;
      return { x: r.left - nr.left + pl, w: Math.max(1, r.width - pl - pr) };
    }

    function moveTo(t, instant) {
      if (!t || !t.offsetParent) return;
      current = t;
      var g = geom(t);
      if (!shown || instant) {
        // A highlight appearing from nothing fades in where it is
        animate(bar, { x: g.x, scaleX: g.w }, tr.instant);
        animate(bar, { opacity: 1 }, tr.color);
        shown = true;
        return;
      }
      animate(bar, { x: g.x, scaleX: g.w }, spring.highlight);
    }

    function rest() {
      if (active) {
        moveTo(active);
      } else if (shown) {
        animate(bar, { opacity: 0 }, tr.color);
        shown = false;
        current = null;
      }
    }

    Array.prototype.forEach.call(triggers, function (t) {
      t.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse') moveTo(t);
      });
      t.addEventListener('focus', function () { moveTo(t); });
    });
    list.addEventListener('pointerleave', rest);
    list.addEventListener('focusout', function (e) {
      if (!list.contains(e.relatedTarget)) rest();
    });

    function settle() {
      if (current) moveTo(current, true);
      else if (active) moveTo(active, true);
    }
    settle();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
    window.addEventListener('resize', settle);
  }

  // Hooks used by the menu toggle in base.html
  var menuState = { closing: false };

  function menuIn(links) {
    var wasClosing = menuState.closing;
    menuState.closing = false;
    var y = reduce ? 0 : -8;
    if (wasClosing) {
      animate(links, { opacity: 1, y: 0 }, tr.menu);
      return;
    }
    animate(links, { opacity: [0, 1], y: [y, 0] }, tr.menu);
    Array.prototype.forEach.call(links.children, function (li, i) {
      rise(li, { delay: 0.04 + i * 0.035, x: -14 });
    });
  }

  function menuOut(links, done) {
    menuState.closing = true;
    animate(links, { opacity: 0, y: reduce ? 0 : -8 }, { duration: 0.18, ease: ease.out })
      .then(function () {
        if (!menuState.closing) return;
        menuState.closing = false;
        done();
        // Rest visible (now display:none): the desktop layout reuses this list,
        // so an inline opacity 0 left behind would hide the nav after a resize.
        animate(links, { opacity: 1, y: 0 }, tr.instant);
      });
  }

  function scrollProgress() {
    var bar = document.createElement('div');
    bar.className = 'fx-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    function fit() {
      var long = document.documentElement.scrollHeight > window.innerHeight * 1.4;
      bar.style.display = long ? '' : 'none';
    }
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('load', fit);

    scroll(function (p) {
      bar.style.transform = 'scaleX(' + p + ')';
    });
  }

  /* ════════════════════════════════════════════════════════════
     5. FORMS & FEEDBACK — invalid shake, flash messages
     ════════════════════════════════════════════════════════════ */

  function setupForms() {
    document.addEventListener('invalid', function (e) {
      var el = e.target;
      if (reduce || !el.matches || !el.matches('input, textarea, select')) return;
      animate(el, { x: [0, -3, 3, -2, 2, -1, 1, 0] }, tr.shake);
    }, true);

    each('.flash-message, .alert', function (el, i) {
      var t = { delay: 0.25 + i * STAGGER, opacity: tr.reveal, filter: tr.blurIn };
      var kf = { opacity: [0, 1], filter: ['blur(4px)', 'blur(0px)'] };
      if (!reduce) {
        kf.y = [-10, 0];
        kf.scale = [0.96, 1];
        t.y = spring.toast;
        t.scale = spring.toast;
      }
      animate(el, kf, t).then(function () { clearBlur(el); });
    });
  }

  /* ════════════════════════════════════════════════════════════
     6. DASHBOARD TABS — gliding indicator, panels swap through a blur
     ════════════════════════════════════════════════════════════ */

  function dashboardTabs() {
    var tabs = document.querySelector('.tabs');
    if (!tabs || typeof window.openTab !== 'function') return;

    var links = Array.prototype.slice.call(tabs.querySelectorAll('.tab-link'));
    if (!links.length) return;
    var bar = document.createElement('span');
    bar.className = 'fx-tab-indicator';
    bar.setAttribute('aria-hidden', 'true');
    tabs.appendChild(bar);
    tabs.classList.add('has-indicator');

    var current = tabs.querySelector('.tab-link.active') || links[0];
    var token = 0;

    function place(btn, instant) {
      var tr0 = tabs.getBoundingClientRect();
      var r = btn.getBoundingClientRect();
      animate(bar, { x: r.left - tr0.left, scaleX: Math.max(1, r.width) },
        instant ? tr.instant : spring.selection);
    }
    place(current, true);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { place(current, true); });
    }
    window.addEventListener('resize', function () { place(current, true); });

    window.openTab = function (evt, name) {
      var btn = evt && evt.currentTarget;
      var next = document.getElementById(name);
      if (!btn || !next || btn === current) return;

      var dir = links.indexOf(btn) > links.indexOf(current) ? 1 : -1;
      var shift = reduce ? 0 : 12;
      current = btn;
      links.forEach(function (l) { l.classList.toggle('active', l === btn); });
      place(btn);

      var prev = document.querySelector('.tab-content.active');
      var my = ++token;
      revealed.add(next);

      function showNext() {
        if (my !== token) return;
        each('.tab-content', function (c) { c.classList.toggle('active', c === next); });
        if (prev && prev !== next) {
          prev.style.filter = '';
          prev.style.transform = '';
        }
        animate(next, {
          opacity: [0, 1],
          filter: ['blur(5px)', 'blur(0px)'],
          x: [shift * dir, 0]
        }, tr.panelIn).then(function () { clearBlur(next); });

        Array.prototype.slice.call(next.querySelectorAll('tbody tr'), 0, 14).forEach(function (row, i) {
          animate(row, { opacity: [0, 1], y: [reduce ? 0 : 8, 0] },
            { delay: 0.05 + i * 0.03, duration: 0.3, ease: ease.out });
        });
      }

      if (prev && prev !== next) {
        animate(prev, { opacity: 0, filter: 'blur(5px)', x: -shift * dir }, tr.panelOut).then(showNext);
      } else {
        showNext();
      }
    };
  }

  /* ════════════════════════════════════════════════════════════
     7. CC WATERMARKS — one small matte-black mark per section,
        alternating sides, drawn by that section's scroll like the loader
     ════════════════════════════════════════════════════════════ */

  var WM_ANCHORS = '.content-section, .article-wrap > h2, .article-wrap > .part-header';
  var WM_PATHS = [ // the loader's three paths (base.html #ccLoader)
    ['wm-box', 'M2 2 H148 V148 H2 Z', 4],
    ['wm-c1', 'M88.32 99.14 A20 20 0 1 0 88.32 124.86', 8],
    ['wm-c2', 'M135.32 99.14 A20 20 0 1 0 135.32 124.86', 8]
  ];

  function buildMark(id, side) {
    var paths = WM_PATHS.map(function (d) {
      return '<path class="' + d[0] + '" pathLength="1" d="' + d[1] + '" stroke-width="' + d[2] + '"/>';
    }).join('');
    var wrap = document.createElement('div');
    wrap.className = 'cc-watermark cc-watermark--' + side;
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<svg viewBox="-4 -4 158 158" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
      // a narrow diagonal band of light: the glassy shine, only ever on the strokes
      '<defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="150" y2="150">' +
      '<stop offset="0.4" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset="0.5" stop-color="#fff" stop-opacity="0.3"/>' +
      '<stop offset="0.6" stop-color="#fff" stop-opacity="0"/>' +
      // the shine crosses corner to corner while the finished mark holds (60–80% of the loader's 2.8s)
      '<animateTransform attributeName="gradientTransform" type="translate" dur="2.8s" repeatCount="indefinite"' +
      ' values="-150 -150; -150 -150; 150 150; 150 150" keyTimes="0; 0.6; 0.8; 1"/>' +
      '</linearGradient></defs>' +
      '<g class="wm-body" stroke="#000">' + paths + '</g>' +
      '<g class="wm-sheen" stroke="url(#' + id + ')">' + paths + '</g>' +
      '</svg>';
    return wrap;
  }

  // Each mark plays the loader's animation itself (CSS .is-playing, same keyframes),
  // starting fresh as it comes on screen and stopping off screen.
  function watermarks() {
    var anchors = document.querySelectorAll(WM_ANCHORS);
    if (!anchors.length) return;

    Array.prototype.forEach.call(anchors, function (anchor, i) {
      anchor.classList.add('cc-wm-anchor');
      var mark = buildMark('cc-sheen-' + i, i % 2 ? 'right' : 'left');
      anchor.appendChild(mark);
      mark.style.opacity = '1'; // it sits among reveal targets: never inherit their hidden state

      var svg = mark.querySelector('svg');
      if (svg.pauseAnimations) svg.pauseAnimations(); // the shine waits for the strokes
      if (reduce) return; // CSS shows it drawn and still

      inView(mark, function () {
        mark.classList.add('is-playing'); // CSS animations restart from their first frame
        if (svg.setCurrentTime) svg.setCurrentTime(0); // keep the shine on the same cycle
        if (svg.unpauseAnimations) svg.unpauseAnimations();
        return function () {
          mark.classList.remove('is-playing');
          if (svg.pauseAnimations) svg.pauseAnimations();
        };
      }, { amount: 0.5 });
    });
  }

  /* ── Boot ─────────────────────────────────────────────────── */
  window.FX = { menuIn: menuIn, menuOut: menuOut, reduce: reduce };

  try {
    setupReveals();
  } catch (err) {
    // Never leave content hidden: show everything as it is
    root.classList.remove('fx');
    each('[style*="opacity"]', function (el) { el.style.opacity = ''; });
    if (window.console) console.error('[motion-fx] reveals', err);
  }
  safe('hero network', heroNetwork);
  safe('hero glint', heroGlint);
  safe('hero tilt', heroStatsTilt);
  safe('press', setupPress);
  safe('spotlight', setupSpotlight);
  safe('nav indicator', navIndicator);
  safe('scroll progress', scrollProgress);
  safe('forms', setupForms);
  safe('dashboard tabs', dashboardTabs);
  safe('watermarks', watermarks);
  markReady();
})();
