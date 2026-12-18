(function () {
  'use strict';

  var RETRY_SECONDS = 30;
  var ALLOWED_HOST_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*mdkgameteam\.xyz$/i;

  var COPY = {
    es: {
      kicker: 'Página de respaldo activa · MDK Game Team',
      titleStart: 'Servidor en ',
      titleHighlight: 'mantenimiento',
      lead: 'Estamos realizando tareas técnicas o el servidor principal no responde en este momento. Tus datos y servicios están seguros; volveremos en línea automáticamente.',
      retryBtn: 'Reintentar ahora',
      discordBtn: 'Ver estado en Discord',
      xBtn: 'Avisos en X',
      statusLabel: 'Estado del servicio',
      hostLabel: 'Dirección afectada',
      retryLabel: 'Reintento automático en',
      pauseBtn: 'Pausar',
      resumeBtn: 'Reanudar',
      retryHint: 'La página se recargará cuando el servidor responda.',
      card1Title: '¿Qué está pasando?',
      card1Desc: 'Nuestro servidor principal no respondió. Esta página de respaldo se sirve desde GitHub Pages para evitar pantallas de error.',
      card2Title: 'Tus datos están a salvo',
      card2Desc: 'No se han perdido servidores, códigos ni mensajes. Todo vuelve a la normalidad apenas reconectemos el nodo.',
      card3Title: 'Soporte y avisos',
      card3Desc: 'Publicamos novedades y tiempos estimados en nuestro servidor oficial de Discord y en X.',
      services: {
        'mdkgameteam.xyz': 'Sitio web principal y catálogo',
        'www.mdkgameteam.xyz': 'Sitio web principal y catálogo',
        'server.mdkgameteam.xyz': 'Panel de servidores (Pterodactyl)',
        'panel.mdkgameteam.xyz': 'Panel de control Pterodactyl',
        'admin.mdkgameteam.xyz': 'Panel administrativo MDK',
        'servicio.mdkgameteam.xyz': 'API de servicios y MDK Launcher',
        'drive.mdkgameteam.xyz': 'Nube y archivos (Drive)',
        'fotos.mdkgameteam.xyz': 'Galería multimedia (Fotos)',
        'music.mdkgameteam.xyz': 'Plataforma de música',
        'nas.mdkgameteam.xyz': 'Servidor NAS',
        default: 'Subdominio web de MDK Game Team',
      },
      langBtn: 'EN',
      langAria: 'Switch to English',
    },
    en: {
      kicker: 'Backup page active · MDK Game Team',
      titleStart: 'Server under ',
      titleHighlight: 'maintenance',
      lead: 'We are performing maintenance or the main server is temporarily unreachable. Your data and services are safe; we will be back online automatically.',
      retryBtn: 'Retry now',
      discordBtn: 'Check Discord status',
      xBtn: 'Updates on X',
      statusLabel: 'Service status',
      hostLabel: 'Affected address',
      retryLabel: 'Auto-retry in',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      retryHint: 'This page will automatically reload once the server recovers.',
      card1Title: 'What is happening?',
      card1Desc: 'Our primary server did not respond. This backup page is served via GitHub Pages so you never hit a raw error page.',
      card2Title: 'Your data is safe',
      card2Desc: 'No servers, voucher codes, or messages were lost. Everything resumes normally as soon as the node reconnects.',
      card3Title: 'Support & updates',
      card3Desc: 'We post live updates and ETAs in our official Discord server and on X.',
      services: {
        'mdkgameteam.xyz': 'Main website and hosting catalog',
        'www.mdkgameteam.xyz': 'Main website and hosting catalog',
        'server.mdkgameteam.xyz': 'Server control panel (Pterodactyl)',
        'panel.mdkgameteam.xyz': 'Pterodactyl control panel',
        'admin.mdkgameteam.xyz': 'MDK administration panel',
        'servicio.mdkgameteam.xyz': 'Services API and MDK Launcher',
        'drive.mdkgameteam.xyz': 'Cloud storage (Drive)',
        'fotos.mdkgameteam.xyz': 'Photo gallery (Fotos)',
        'music.mdkgameteam.xyz': 'Music platform',
        'nas.mdkgameteam.xyz': 'NAS server',
        default: 'MDK Game Team web subdomain',
      },
      langBtn: 'ES',
      langAria: 'Cambiar a Español',
    },
  };

  function readMeta(name) {
    var el = document.querySelector('meta[name="' + name + '"]');
    return el ? (el.getAttribute('content') || '').trim() : '';
  }

  function resolveHost() {
    var fromMeta = readMeta('mdk-host');
    if (ALLOWED_HOST_RE.test(fromMeta)) {
      return fromMeta.toLowerCase();
    }
    var fromLoc = (window.location.hostname || '').toLowerCase();
    if (ALLOWED_HOST_RE.test(fromLoc)) {
      return fromLoc;
    }
    return 'mdkgameteam.xyz';
  }

  function resolveCode() {
    var raw = Number(readMeta('mdk-code'));
    if (Number.isInteger(raw) && raw >= 400 && raw <= 599) {
      return raw;
    }
    return 503;
  }

  function detectLang() {
    try {
      var saved = window.localStorage.getItem('mdk_lang');
      if (saved === 'es' || saved === 'en') return saved;
    } catch (_err) {
      // Ignore storage access errors
    }
    var nav = (navigator.language || 'es').toLowerCase();
    return nav.startsWith('en') ? 'en' : 'es';
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  var host = resolveHost();
  var code = resolveCode();
  var lang = detectLang();
  var remaining = RETRY_SECONDS;
  var paused = false;

  function applyCopy() {
    var c = COPY[lang];
    document.documentElement.lang = lang;
    setText('kicker-text', c.kicker);
    setText('title-start', c.titleStart);
    setText('title-hl', c.titleHighlight);
    setText('lead-text', c.lead);
    setText('retry-btn-text', c.retryBtn);
    setText('discord-btn-text', c.discordBtn);
    setText('x-btn-text', c.xBtn);
    setText('status-label', c.statusLabel);
    setText('host-label', c.hostLabel);
    setText('host-value', host);
    setText('host-service', c.services[host] || c.services.default);
    setText('code-badge', 'HTTP ' + String(code));
    setText('retry-label', c.retryLabel);
    setText('retry-hint', c.retryHint);
    setText('card1-title', c.card1Title);
    setText('card1-desc', c.card1Desc);
    setText('card2-title', c.card2Title);
    setText('card2-desc', c.card2Desc);
    setText('card3-title', c.card3Title);
    setText('card3-desc', c.card3Desc);

    var togglePauseBtn = document.getElementById('pause-btn');
    if (togglePauseBtn) {
      togglePauseBtn.textContent = paused ? c.resumeBtn : c.pauseBtn;
    }

    var langBtn = document.getElementById('lang-btn');
    if (langBtn) {
      langBtn.textContent = c.langBtn;
      langBtn.setAttribute('aria-label', c.langAria);
    }
  }

  function updateCountdownUI() {
    setText('retry-seconds', String(remaining) + 's');
    var fill = document.getElementById('progress-fill');
    if (fill) {
      var ratio = Math.max(0, Math.min(1, remaining / RETRY_SECONDS));
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
  }

  var retryBtn = document.getElementById('retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', function () {
      window.location.reload();
    });
  }

  var pauseBtn = document.getElementById('pause-btn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      applyCopy();
    });
  }

  var langBtn = document.getElementById('lang-btn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      lang = lang === 'es' ? 'en' : 'es';
      try {
        window.localStorage.setItem('mdk_lang', lang);
      } catch (_err) {
        // Ignore storage access errors
      }
      applyCopy();
    });
  }

  applyCopy();
  updateCountdownUI();

  window.setInterval(function () {
    if (paused) return;
    remaining -= 1;
    if (remaining <= 0) {
      remaining = 0;
      updateCountdownUI();
      window.location.reload();
      return;
    }
    updateCountdownUI();
  }, 1000);

  // Magnetic 3D perspective tilt (matches Exylia tile motion)
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    var tiles = document.querySelectorAll('.ex-tile[data-magnet]');
    tiles.forEach(function (tile) {
      var magnet = Number(tile.getAttribute('data-magnet')) || 0.5;
      var cx = 0;
      var cy = 0;
      var tx = 0;
      var ty = 0;
      var raf = 0;

      function tick() {
        cx += (tx - cx) * 0.16;
        cy += (ty - cy) * 0.16;
        if (Math.abs(tx - cx) < 0.03 && Math.abs(ty - cy) < 0.03) {
          cx = tx;
          cy = ty;
          if (tx === 0 && ty === 0) {
            tile.style.transform = '';
          } else {
            tile.style.transform =
              'perspective(900px) translate3d(' +
              cx.toFixed(2) +
              'px,' +
              cy.toFixed(2) +
              'px,0) rotateX(' +
              (-cy * 0.35).toFixed(2) +
              'deg) rotateY(' +
              (cx * 0.35).toFixed(2) +
              'deg) scale(1.012)';
          }
          raf = 0;
          return;
        }
        tile.style.transform =
          'perspective(900px) translate3d(' +
          cx.toFixed(2) +
          'px,' +
          cy.toFixed(2) +
          'px,0) rotateX(' +
          (-cy * 0.35).toFixed(2) +
          'deg) rotateY(' +
          (cx * 0.35).toFixed(2) +
          'deg) scale(1.012)';
        raf = window.requestAnimationFrame(tick);
      }

      tile.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var rect = tile.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width - 0.5) * 10 * magnet;
        ty = ((e.clientY - rect.top) / rect.height - 0.5) * 10 * magnet;
        if (!raf) raf = window.requestAnimationFrame(tick);
      });

      tile.addEventListener('pointerleave', function () {
        tx = 0;
        ty = 0;
        if (!raf) raf = window.requestAnimationFrame(tick);
      });
    });
  }
})();
