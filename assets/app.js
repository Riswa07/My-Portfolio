/* ==========================================================================
   Riswa K — portfolio interactions
   No dependencies. Progressive enhancement, reduced-motion aware.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = motionQuery.matches;

  /* ---------- Theme ---------- */

  var themeBtn = $('#themeToggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeColor = function (t) { return t === 'dark' ? '#05070a' : '#f3f6f1'; };

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.content = themeColor(theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (persist) {
      try { localStorage.setItem('rk-theme', theme); } catch (err) {}
    }
    document.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  }

  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (document.startViewTransition && !reduced) {
        document.startViewTransition(function () { applyTheme(next, true); });
      } else {
        applyTheme(next, true);
      }
    });
  }

  /* ---------- Header + scroll progress ---------- */

  var header = $('#siteHeader');
  var progressBar = $('#progressBar');
  var scrollQueued = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 14);
    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      progressBar.style.width = pct + '%';
    }
    scrollQueued = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */

  var navLinks = $$('.nav a');
  var navById = {};
  navLinks.forEach(function (a) {
    var href = a.getAttribute('href');
    if (href && href.charAt(0) === '#') navById[href.slice(1)] = a;
  });

  if ('IntersectionObserver' in window) {
    var visibleSections = {};
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visibleSections[entry.target.id] = true;
        else delete visibleSections[entry.target.id];
      });
      navLinks.forEach(function (a) { a.classList.remove('is-active'); });
      Object.keys(navById).forEach(function (id) {
        if (visibleSections[id]) navById[id].classList.add('is-active');
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    Object.keys(navById).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) navObserver.observe(section);
    });
  }

  /* ---------- Mobile menu ---------- */

  var menuBtn = $('#menuBtn');
  var nav = $('#primaryNav');

  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(!body.classList.contains('menu-open'));
    });
  }
  if (nav) {
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
  }
  window.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) {
      setMenu(false);
      if (menuBtn) menuBtn.focus();
    }
  });
  var desktopQuery = window.matchMedia('(min-width: 881px)');
  desktopQuery.addEventListener('change', function (event) {
    if (event.matches) setMenu(false);
  });

  /* ---------- Scroll reveals ---------- */

  var revealEls = $$('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Role typewriter ---------- */

  var roleEl = $('#roleText');
  var roles = ['Build & Release', 'CI/CD Automation', 'Release Engineering', 'DevOps Mindset'];
  var roleTimer = null;
  var roleIndex = 0;
  var charIndex = roles[0].length;
  var deleting = false;

  function roleTick() {
    if (!roleEl) return;
    var word = roles[roleIndex];

    if (!deleting) {
      charIndex++;
      if (charIndex >= word.length) {
        charIndex = word.length;
        roleEl.textContent = word;
        deleting = true;
        roleTimer = window.setTimeout(roleTick, 2400);
        return;
      }
    } else {
      charIndex--;
      if (charIndex <= 0) {
        charIndex = 0;
        roleEl.textContent = '';
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        roleTimer = window.setTimeout(roleTick, 420);
        return;
      }
    }

    roleEl.textContent = word.slice(0, charIndex);
    roleTimer = window.setTimeout(roleTick, deleting ? 36 : 70);
  }

  if (roleEl) {
    roleEl.textContent = roles[0];
    if (!reduced) {
      roleTimer = window.setTimeout(function () {
        deleting = true;
        roleTick();
      }, 2600);
    }
  }

  /* ---------- Clipboard + toast ---------- */

  var toast = $('#toast');
  var toastText = $('#toastText');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    if (toastText) toastText.textContent = message;
    toast.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-on');
    }, 2400);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(fallbackCopy.bind(null, text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (err) {}
    area.remove();
  }

  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy') || '';
      if (!value) return;
      copyToClipboard(value);
      showToast('Email copied to clipboard');
      var label = btn.querySelector('span');
      if (label) {
        var original = label.textContent;
        label.textContent = 'Copied';
        window.setTimeout(function () { label.textContent = original; }, 2200);
      }
    });
  });

  /* ---------- Clock + year ---------- */

  var clockEl = $('#clock');
  var timeFormatter = null;
  try {
    timeFormatter = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata'
    });
  } catch (err) {}

  function updateClock() {
    if (!clockEl) return;
    if (!timeFormatter) { clockEl.textContent = 'IST'; return; }
    clockEl.textContent = timeFormatter.format(new Date()) + ' IST';
  }
  updateClock();
  window.setInterval(updateClock, 30000);

  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Release pipeline terminal ---------- */

  var stageLogs = [
    {
      logs: [
        ['cmd', 'git status --short'],
        ['out', ' M src/pipelines/release.yml'],
        ['cmd', 'git commit -am "feat(release): automate artifact promotion"'],
        ['ok', '[main 8f3c2a1] feat(release): automate artifact promotion'],
        ['out', ' 1 file changed, 24 insertions(+), 3 deletions(-)'],
        ['cmd', 'git push origin main'],
        ['ok', '✓ main → origin/main · PR #42 merged']
      ]
    },
    {
      logs: [
        ['cmd', 'az pipelines run --name app-ci --branch main'],
        ['info', 'Queued run #1287 · agent: hosted-windows'],
        ['cmd', 'msbuild App.sln /p:Configuration=Release /m'],
        ['out', 'Build succeeded.'],
        ['ok', '0 warnings · 0 errors · 4.31s'],
        ['ok', '✓ artifact signed · build #1287 verified']
      ]
    },
    {
      logs: [
        ['cmd', 'applife pack --profile production --version 2.6.0'],
        ['info', 'Scanning output ... 42 files'],
        ['info', 'Compressing runtime + dependencies ... done'],
        ['cmd', 'applife verify --checksum sha256'],
        ['ok', '✓ checksum matched · package integrity OK'],
        ['ok', '→ release-candidate-2.6.0.applife (18.4 MB)']
      ]
    },
    {
      logs: [
        ['cmd', './scripts/deploy.sh production v2.6.0'],
        ['info', '→ opening secure tunnel via Bitvise SSH'],
        ['info', '→ uploading artifact ... 100%'],
        ['info', '→ running post-deploy health checks'],
        ['ok', '✓ /health 200 OK · 84 ms'],
        ['ok', '✓ release v2.6.0 live · zero downtime'],
        ['cmd', 'echo "shipped."'],
        ['out', 'shipped.']
      ]
    }
  ];

  var tabs = $$('.stage-btn');
  var termBody = $('#pipeLog');
  var termMeta = $('#termMeta');
  var termProgress = $('#termProgress');
  var activeStage = 0;
  var runToken = 0;
  var autoTimer = null;
  var autoStopped = false;
  var pipelineVisible = false;
  var pipelineEl = $('.pipeline');

  function setProgress(index) {
    if (termMeta) termMeta.textContent = 'stage 0' + (index + 1) + ' / 04';
    if (!termProgress) return;
    $$('span', termProgress).forEach(function (seg, i) {
      seg.classList.toggle('is-on', i <= index);
    });
  }

  function scheduleAuto(delay) {
    window.clearTimeout(autoTimer);
    if (autoStopped || reduced || !pipelineVisible || document.hidden) return;
    autoTimer = window.setTimeout(function () {
      selectStage((activeStage + 1) % stageLogs.length, false);
    }, delay || 3600);
  }

  function fillTerminal(index, instant) {
    if (!termBody) return;
    runToken++;
    var token = runToken;
    var stage = stageLogs[index];
    var lineIndex = 0;

    termBody.replaceChildren();
    setProgress(index);

    function nextLine() {
      if (token !== runToken) return;
      if (lineIndex >= stage.logs.length) {
        termBody.scrollTop = termBody.scrollHeight;
        scheduleAuto(3500);
        return;
      }

      var item = stage.logs[lineIndex++];
      var type = item[0];
      var text = item[1];
      var line = document.createElement('div');
      line.className = 'term-line' + (type === 'cmd' ? ' cmd' : type === 'out' ? '' : ' ' + type);
      termBody.appendChild(line);
      termBody.scrollTop = termBody.scrollHeight;

      if (instant || reduced) {
        line.textContent = text;
        window.setTimeout(nextLine, 50);
        return;
      }

      var chars = 0;
      var speed = type === 'cmd' ? 13 : 5;

      function typeChar() {
        if (token !== runToken) return;
        chars++;
        line.textContent = text.slice(0, chars);
        if (chars < text.length) {
          window.setTimeout(typeChar, speed);
        } else {
          termBody.scrollTop = termBody.scrollHeight;
          window.setTimeout(nextLine, type === 'cmd' ? 150 : 80);
        }
      }

      window.setTimeout(typeChar, type === 'cmd' ? 170 : 40);
    }

    nextLine();
  }

  function selectStage(index, instant) {
    window.clearTimeout(autoTimer);
    activeStage = index;

    tabs.forEach(function (tab, i) {
      var selected = i === index;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle('is-done', i < index);
    });

    fillTerminal(index, instant);
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      autoStopped = true;
      window.clearTimeout(autoTimer);
      selectStage(index, false);
    });

    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      autoStopped = true;
      window.clearTimeout(autoTimer);
      selectStage(next, false);
      tabs[next].focus();
    });
  });

  if (tabs.length) selectStage(0, true);

  if (pipelineEl && 'IntersectionObserver' in window) {
    var pipelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        pipelineVisible = entry.isIntersecting;
        if (pipelineVisible) {
          if (!autoStopped) scheduleAuto(2600);
        } else {
          window.clearTimeout(autoTimer);
        }
      });
    }, { threshold: 0.18 });
    pipelineObserver.observe(pipelineEl);
  } else {
    pipelineVisible = true;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) window.clearTimeout(autoTimer);
    else if (pipelineVisible && !autoStopped) scheduleAuto(2200);
  });

  /* ---------- Pointer: spotlight, magnetic, tilt ---------- */

  if (canHover && !reduced) {
    var spotX = window.innerWidth * 0.5;
    var spotY = window.innerHeight * 0.2;
    var spotQueued = false;

    window.addEventListener('pointermove', function (event) {
      spotX = event.clientX;
      spotY = event.clientY;
      if (!spotQueued) {
        spotQueued = true;
        window.requestAnimationFrame(function () {
          root.style.setProperty('--mx', spotX + 'px');
          root.style.setProperty('--my', spotY + 'px');
          spotQueued = false;
        });
      }
    }, { passive: true });

    $$('[data-spot]').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--x', (event.clientX - rect.left) + 'px');
        card.style.setProperty('--y', (event.clientY - rect.top) + 'px');
      });
    });

    $$('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (event) {
        var rect = el.getBoundingClientRect();
        var x = (event.clientX - rect.left - rect.width / 2) * 0.14;
        var y = (event.clientY - rect.top - rect.height / 2) * 0.18;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (event) {
        var rect = el.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- Canvas constellation ---------- */

  var netCanvas = $('#net');
  var netCtx = netCanvas ? netCanvas.getContext('2d') : null;
  var netParticles = [];
  var netWidth = 0;
  var netHeight = 0;
  var netRaf = 0;
  var netRunning = false;
  var netColor = '125, 255, 196';

  function readNetColor() {
    try {
      var value = window.getComputedStyle(root).getPropertyValue('--accent-rgb').trim();
      if (value) netColor = value;
    } catch (err) {}
  }

  function sizeNet() {
    if (!netCanvas || !netCtx) return;
    netWidth = window.innerWidth;
    netHeight = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    netCanvas.width = Math.round(netWidth * dpr);
    netCanvas.height = Math.round(netHeight * dpr);
    netCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = Math.min(74, Math.max(16, Math.round((netWidth * netHeight) / 30000)));
    netParticles = [];
    for (var i = 0; i < count; i++) {
      netParticles.push({
        x: Math.random() * netWidth,
        y: Math.random() * netHeight,
        vx: (Math.random() - 0.5) * 0.26,
        vy: (Math.random() - 0.5) * 0.26,
        r: Math.random() * 1.3 + 0.6
      });
    }
  }

  function drawNet() {
    if (!netRunning || !netCtx) return;
    netCtx.clearRect(0, 0, netWidth, netHeight);

    var i;
    var p;
    for (i = 0; i < netParticles.length; i++) {
      p = netParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -12) p.x = netWidth + 12;
      if (p.x > netWidth + 12) p.x = -12;
      if (p.y < -12) p.y = netHeight + 12;
      if (p.y > netHeight + 12) p.y = -12;

      netCtx.beginPath();
      netCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      netCtx.fillStyle = 'rgba(' + netColor + ',0.38)';
      netCtx.fill();
    }

    var maxDistance = 122;
    for (i = 0; i < netParticles.length; i++) {
      for (var j = i + 1; j < netParticles.length; j++) {
        var dx = netParticles[i].x - netParticles[j].x;
        var dy = netParticles[i].y - netParticles[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDistance) {
          var alpha = 0.11 * (1 - dist / maxDistance);
          netCtx.beginPath();
          netCtx.moveTo(netParticles[i].x, netParticles[i].y);
          netCtx.lineTo(netParticles[j].x, netParticles[j].y);
          netCtx.strokeStyle = 'rgba(' + netColor + ',' + alpha.toFixed(3) + ')';
          netCtx.lineWidth = 0.7;
          netCtx.stroke();
        }
      }
    }

    netRaf = window.requestAnimationFrame(drawNet);
  }

  function startNet() {
    if (!netCanvas || !netCtx || reduced || netRunning) return;
    readNetColor();
    sizeNet();
    netRunning = true;
    drawNet();
  }

  function stopNet() {
    netRunning = false;
    window.cancelAnimationFrame(netRaf);
  }

  startNet();

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (netRunning) sizeNet();
      onScroll();
    }, 180);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopNet();
    else startNet();
  });

  document.addEventListener('themechange', function () { readNetColor(); });

  motionQuery.addEventListener('change', function (event) {
    reduced = event.matches;
    window.clearTimeout(roleTimer);

    if (reduced) {
      if (roleEl) roleEl.textContent = roles[0];
      stopNet();
      selectStage(activeStage, true);
    } else {
      if (roleEl) {
        roleIndex = 0;
        charIndex = roles[0].length;
        deleting = true;
        roleEl.textContent = roles[0];
        roleTimer = window.setTimeout(roleTick, 2300);
      }
      startNet();
      if (pipelineVisible && !autoStopped) scheduleAuto(2600);
    }
  });
})();

