/* Playable Studio — clickable demo
   Single-file dashboard logic. No external dependencies. */

/* ------------------------------------------------------------------ */
/* Constants                                                          */
/* ------------------------------------------------------------------ */

const GENRES = ['hyper', 'puzzle', 'rpg'];

const SAMPLE_BUILDS = {
  hyper: { name: 'neon_runner_master.zip', baseMB: 0.42, files: 18 },
  puzzle: { name: 'pairpop_master.zip', baseMB: 0.68, files: 24 },
  rpg: { name: 'hero_siege_master.zip', baseMB: 4.80, files: 52 }
};

const NETWORKS = [
  {
    id: 'applovin', name: 'AppLovin', package: 'Single HTML', limit: 5,
    api: 'MRAID 2.0', cta: 'mraid.open()',
    note: 'One HTML file, all assets embedded (base64/base122). No external requests. Audio muted until first interaction. Portrait + landscape.',
    source: 'https://support.applovin.com/en/growth/promoting-your-apps/welcome-to-applovin/creative-specs-and-guidelines'
  },
  {
    id: 'unity', name: 'Unity Ads', package: 'Single HTML', limit: 5,
    api: 'MRAID 3.0', cta: 'mraid.open(storeUrl)',
    note: 'Single inlined, minified index.html under 5 MB. Include both App Store and Google Play URLs. MRAID 3.0.',
    source: 'https://docs.lunalabs.io/docs/playable/ad-networks/unity-ads'
  },
  {
    id: 'google', name: 'Google Ads', package: 'ZIP', limit: 5,
    api: 'Google ExitApi', cta: 'ExitApi.exit()',
    note: 'ZIP with up to 512 files. 5 MB total. No external requests except Google Fonts/hosted libraries. Store click through ExitApi.',
    source: 'https://support.google.com/google-ads/'
  },
  {
    id: 'mintegral', name: 'Mintegral', package: 'ZIP', limit: 5,
    api: 'Mintegral JS API', cta: 'window.install()',
    note: 'ZIP, 5 MB. ZIP, assets folder and HTML share a name. Call gameReady/gameEnd/gameRetry; keep a visible CTA. No own close button.',
    source: 'https://adv.mintegral.com/doc/en/creatives/playable.html'
  },
  {
    id: 'meta', name: 'Meta', package: 'HTML / ZIP', limit: 2, altLimit: 5,
    api: 'FbPlayableAd', cta: 'FbPlayableAd.onCTAClick()',
    note: '2 MB single HTML or 5 MB ZIP (max 100 files). No MRAID. Portrait and responsive. Needs a companion video and app-promotion objective.',
    source: 'https://www.facebook.com/business/help/412951382532338'
  }
];

const PRESETS = [
  { name: 'Sunset', colors: { primary: '#FF6B6B', secondary: '#FFC857', accent: '#2ED3B7', bg: '#101418', text: '#F7F3EA' } },
  { name: 'Arcade', colors: { primary: '#C8FF4D', secondary: '#57E3FF', accent: '#FF6B9A', bg: '#0B0D12', text: '#F5F7FA' } },
  { name: 'Royal', colors: { primary: '#8B5CF6', secondary: '#F59E0B', accent: '#22D3EE', bg: '#0B0A10', text: '#F7F3EA' } },
  { name: 'Paper', colors: { primary: '#E85D4A', secondary: '#1F9D74', accent: '#C98A1A', bg: '#F6F1E8', text: '#211E1A' } }
];

const DEFAULT_CONFIGS = {
  hyper: {
    brand: { primary: '#C8FF4D', secondary: '#FF6B6B', accent: '#57E3FF', bg: '#0B0D12', text: '#F5F7FA', logo: 'NEON' },
    cta: { text: 'Play now', iosUrl: 'https://apps.apple.com/', androidUrl: 'https://play.google.com/store', headline: 'Think you can beat it?', buttonColor: '#C8FF4D' },
    audio: { bgm: true, sfx: true, volume: 0.45 },
    gameplay: { speed: 1.15, target: 15 },
    layout: { logo: { x: 18, y: 7 }, hud: { x: 16, y: 13 }, hint: { x: 50, y: 62 }, cta: { x: 50, y: 91 } },
    lang: 'en'
  },
  puzzle: {
    brand: { primary: '#FF6B6B', secondary: '#2ED3B7', accent: '#FFC857', bg: '#101418', text: '#F7F3EA', logo: 'PAIR POP' },
    cta: { text: 'Play free', iosUrl: 'https://apps.apple.com/', androidUrl: 'https://play.google.com/store', headline: 'One more pair?', buttonColor: '#FF6B6B' },
    audio: { bgm: true, sfx: true, volume: 0.5 },
    gameplay: { moves: 18, timer: 45 },
    layout: { logo: { x: 18, y: 5 }, hud: { x: 50, y: 11 }, hint: { x: 50, y: 19 }, cta: { x: 50, y: 91 } },
    lang: 'en'
  },
  rpg: {
    brand: { primary: '#8B5CF6', secondary: '#F59E0B', accent: '#22D3EE', bg: '#0B0A10', text: '#F7F3EA', logo: 'HERO SIEGE' },
    cta: { text: 'Summon now', iosUrl: 'https://apps.apple.com/', androidUrl: 'https://play.google.com/store', headline: 'Your party is waiting', buttonColor: '#F59E0B' },
    audio: { bgm: true, sfx: true, volume: 0.5 },
    gameplay: { hero: 'Knight', skill: 'Flame', attack: 14, enemyHp: 120 },
    layout: { logo: { x: 18, y: 5 }, enemy: { x: 50, y: 18 }, hero: { x: 50, y: 72 }, actions: { x: 50, y: 85 }, cta: { x: 50, y: 94 } },
    lang: 'en'
  }
};

const PROJECTS = {
  hyper: { name: 'Neon Runner', slug: 'neon_runner', label: 'Hyper' },
  puzzle: { name: 'Pair Pop', slug: 'pair_pop', label: 'Puzzle' },
  rpg: { name: 'Hero Siege', slug: 'hero_siege', label: 'RPG' }
};

const ACCESS_ITEMS = [
  { key: 'brand', label: 'Brand & logo', desc: 'Colors, theme presets, wordmark' },
  { key: 'gameplay', label: 'Gameplay', desc: 'Genre-specific game knobs' },
  { key: 'audio', label: 'Audio', desc: 'BGM, SFX, volume' },
  { key: 'cta', label: 'CTA & store links', desc: 'Button copy, end card, store URLs' },
  { key: 'layout', label: 'Layout', desc: 'Drag and position every element' },
  { key: 'language', label: 'Language', desc: 'EN / VI / ZH runtime labels' }
];

const defaultAccess = () => ({ brand: true, gameplay: true, audio: true, cta: true, layout: true, language: true });

const VERSION_STATUS = {
  published: { label: 'Published', pill: 'pill-ok' },
  testing: { label: 'Testing', pill: 'pill-warn' },
  draft: { label: 'Draft', pill: '' }
};

const LAYOUT_ELEMENTS = {
  hyper: [
    { key: 'logo', label: 'Logo / wordmark' },
    { key: 'hud', label: 'Score' },
    { key: 'hint', label: 'Tap hint' },
    { key: 'cta', label: 'CTA button' }
  ],
  puzzle: [
    { key: 'logo', label: 'Logo / wordmark' },
    { key: 'hud', label: 'Moves / pairs / time' },
    { key: 'hint', label: 'Hint' },
    { key: 'cta', label: 'CTA button' }
  ],
  rpg: [
    { key: 'logo', label: 'Logo / wordmark' },
    { key: 'enemy', label: 'Enemy + HP' },
    { key: 'hero', label: 'Hero + HP' },
    { key: 'actions', label: 'Attack / skill' },
    { key: 'cta', label: 'CTA button' }
  ]
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                      */
/* ------------------------------------------------------------------ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escAttr = (v) => esc(v).replace(/`/g, '&#96;');

function getPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}
function setPath(obj, path, value) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null) cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}
function formatMB(mb) {
  if (mb < 1) return `${Math.round(mb * 1024)} KB`;
  return `${mb.toFixed(1)} MB`;
}
function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function todayStamp() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}
function contrastInk(hex) {
  const h = String(hex || '#000').replace('#', '');
  if (h.length !== 6) return '#fff';
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#111' : '#fff';
}
function mixHex(a, b, amount) {
  const parse = (h) => {
    const s = String(h || '#000').replace('#', '');
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  };
  const ca = parse(a), cb = parse(b);
  const out = ca.map((v, i) => Math.round(v + (cb[i] - v) * amount));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------------ */
/* Playable runtime (stringified into the preview + export)           */
/* ------------------------------------------------------------------ */

function playableRuntime() {
  'use strict';
  var cfg = window.__PLAYABLE_CONFIG__ || {};
  var root = document.getElementById('playable-root');
  if (!root) return;

  var genre = cfg.genre || 'hyper';
  var brand = cfg.brand || {};
  var cta = cfg.cta || {};
  var audioCfg = cfg.audio || {};
  var gp = cfg.gameplay || {};
  var lang = cfg.lang || 'en';
  var network = cfg.network || 'preview';

  var STR = {
    en: { tap: 'TAP TO JUMP', score: 'SCORE', best: 'BEST', moves: 'MOVES', time: 'TIME', pairs: 'PAIRS', attack: 'Attack', skill: 'Skill', win: 'You win!', lose: 'Game over', replay: 'Replay', ready: 'Ready to play?', hint: 'Match pairs', hero: 'Hero', enemy: 'Enemy', combo: 'Combo' },
    vi: { tap: 'CHẠM ĐỂ NHẢY', score: 'ĐIỂM', best: 'KỶ LỤC', moves: 'LƯỢT', time: 'THỜI GIAN', pairs: 'CẶP', attack: 'Tấn công', skill: 'Kỹ năng', win: 'Bạn thắng!', lose: 'Kết thúc', replay: 'Chơi lại', ready: 'Sẵn sàng chơi?', hint: 'Ghép cặp', hero: 'Anh hùng', enemy: 'Quái vật', combo: 'Chuỗi' },
    zh: { tap: '点击跳跃', score: '得分', best: '最佳', moves: '步数', time: '时间', pairs: '配对', attack: '攻击', skill: '技能', win: '胜利！', lose: '游戏结束', replay: '再玩一次', ready: '准备好玩了吗？', hint: '配对消除', hero: '英雄', enemy: '敌人', combo: '连击' }
  };
  var t = STR[lang] || STR.en;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* audio */
  var actx = null, bgmTimer = null, muted = false;
  var bgmOn = !!audioCfg.bgm;
  var sfxOn = audioCfg.sfx !== false;
  var volume = clamp(Number(audioCfg.volume == null ? 0.5 : audioCfg.volume), 0, 1);

  function audio() {
    if (!actx) {
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function beep(freq, dur, type, gain) {
    if (!sfxOn || muted) return;
    var a = audio(); if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      o.connect(g); g.connect(a.destination);
      var now = a.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, (gain || 0.05) * volume), now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.start(now); o.stop(now + dur + 0.02);
    } catch (e) {}
  }
  function startBgm() {
    if (!bgmOn || muted || bgmTimer) return;
    var notes = [220, 277.18, 329.63, 277.18, 246.94, 293.66, 349.23, 293.66];
    var i = 0;
    bgmTimer = setInterval(function () {
      if (!bgmOn || muted) return;
      beep(notes[i % notes.length], 0.42, 'triangle', 0.016);
      i++;
    }, 520);
  }
  function stopBgm() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }
  function updateSoundBtn() {
    var b = root.querySelector('#p-sound');
    if (b) { b.textContent = muted ? '×' : '♪'; b.setAttribute('aria-label', muted ? 'Unmute' : 'Mute'); }
  }
  function setMuted(m) {
    muted = !!m;
    if (muted) stopBgm(); else startBgm();
    updateSoundBtn();
  }

  function track(event, data) {
    try {
      window.parent.postMessage({ type: 'playable-event', event: event, data: data || {}, genre: genre, network: network, ts: Date.now() }, '*');
    } catch (e) {}
  }

  function detectPlatform() {
    if (cfg.previewPlatform === 'ios' || cfg.previewPlatform === 'android') return cfg.previewPlatform;
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
    if (/Android/.test(ua)) return 'android';
    return 'ios';
  }
  function storeUrl() {
    var platform = detectPlatform();
    return platform === 'android' ? (cta.androidUrl || cta.iosUrl || 'https://example.com') : (cta.iosUrl || cta.androidUrl || 'https://example.com');
  }
  function openStore() {
    var platform = detectPlatform();
    var url = storeUrl();
    track('cta', { platform: platform, url: url });
    if (network === 'preview') return;
    try {
      if ((network === 'applovin' || network === 'unity' || network === 'liftoff') && window.mraid && window.mraid.open) {
        window.mraid.open(url); return;
      }
      if (network === 'google' && window.ExitApi && window.ExitApi.exit) { window.ExitApi.exit(); return; }
      if (network === 'mintegral' && typeof window.install === 'function') { window.install(); return; }
      if (network === 'meta' && window.FbPlayableAd && window.FbPlayableAd.onCTAClick) { window.FbPlayableAd.onCTAClick(); return; }
      if (network === 'tiktok' && typeof window.openAppStore === 'function') { window.openAppStore(); return; }
    } catch (e) {}
    try { window.open(url, '_blank'); } catch (e) {}
  }

  window.gameReady = function () { track('ready'); };
  window.gameStart = function () { track('game_start'); };
  window.gameEnd = function () { track('game_end'); };
  window.gameRetry = function () { track('game_retry'); };
  window.gameClose = function () { track('game_close'); };

  var restartGame = null;
  var layout = cfg.layout || {};

  function pos(key, fallbackX, fallbackY) {
    var p = layout[key] || {};
    var x = p.x == null ? fallbackX : p.x;
    var y = p.y == null ? fallbackY : p.y;
    return 'left:' + x + '%;top:' + y + '%';
  }
  function addOverlay(className, dragKey, fallbackX, fallbackY, html) {
    var el = document.createElement('div');
    el.className = 'p-abs ' + className;
    el.dataset.drag = dragKey;
    el.style.cssText = pos(dragKey, fallbackX, fallbackY);
    el.innerHTML = html;
    root.appendChild(el);
    return el;
  }

  root.innerHTML =
    '<button class="p-sound" id="p-sound" aria-label="Mute">♪</button>' +
    '<div class="p-abs p-logo" data-drag="logo" style="' + pos('logo', 18, 7) + '">' + esc(brand.logo || 'PLAY') + '</div>' +
    '<div class="p-stage" id="p-stage"></div>' +
    '<div class="p-abs p-cta-wrap" data-drag="cta" style="' + pos('cta', 50, 91) + '"><button class="p-cta" id="p-cta">' + esc(cta.text || 'Play now') + '</button></div>' +
    '<div class="p-overlay" id="p-overlay" hidden></div>';
  if (cfg.layoutEdit) root.classList.add('layout-edit');
  updateSoundBtn();

  function showOverlay(kind, detail) {
    var overlay = root.querySelector('#p-overlay');
    var title = kind === 'win' ? t.win : (kind === 'lose' ? t.lose : t.ready);
    var kicker = kind === 'win' ? 'VICTORY' : (kind === 'lose' ? 'RUN ENDED' : 'PLAYABLE');
    var card =
      '<div class="p-card">' +
        '<div class="p-kicker">' + esc(kicker) + '</div>' +
        '<h2>' + esc(title) + '</h2>' +
        '<p>' + esc(detail || cta.headline || '') + '</p>' +
        '<button class="p-cta p-overlay-cta" id="p-overlay-cta">' + esc(cta.text || 'Play now') + '</button>' +
        '<button class="p-replay" id="p-replay">' + esc(t.replay) + '</button>' +
      '</div>';
    overlay.innerHTML = card;
    overlay.hidden = false;
    if (kind !== 'ready') {
      try { if (typeof window.gameEnd === 'function') window.gameEnd(); } catch (e) {}
    }
  }

  root.addEventListener('click', function (e) {
    if (cfg.layoutEdit) { e.preventDefault(); e.stopPropagation(); return; }
    var ctaEl = e.target.closest('#p-cta, #p-overlay-cta, .p-cta');
    if (ctaEl) { openStore(); return; }
    var replayEl = e.target.closest('#p-replay');
    if (replayEl) {
      track('retry');
      if (typeof window.gameRetry === 'function') { try { window.gameRetry(); } catch (e) {} }
      if (restartGame) restartGame();
      return;
    }
    var soundEl = e.target.closest('#p-sound');
    if (soundEl) { setMuted(!muted); }
  });

  window.addEventListener('message', function (e) {
    if (!e.data || !e.data.type) return;
    if (e.data.type === 'demo-test-sound') {
      beep(660, 0.12, 'sine', 0.09);
      setTimeout(function () { beep(880, 0.16, 'sine', 0.06); }, 130);
    }
    if (e.data.type === 'demo-test-bgm') { startBgm(); }
    if (e.data.type === 'demo-set-mute') { setMuted(!!e.data.value); }
  });

  root.addEventListener('pointerdown', function () {
    audio();
    if (bgmOn) startBgm();
  }, { once: true });

  function initDrag() {
    if (!cfg.layoutEdit) return;
    var active = null, startX = 0, startY = 0, startL = 0, startT = 0;
    root.querySelectorAll('[data-drag]').forEach(function (el) {
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        active = el;
        startX = e.clientX; startY = e.clientY;
        startL = parseFloat(el.style.left) || 50;
        startT = parseFloat(el.style.top) || 50;
        el.classList.add('dragging');
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
      });
      el.addEventListener('pointermove', function (e) {
        if (active !== el) return;
        var dx = (e.clientX - startX) / Math.max(1, root.clientWidth) * 100;
        var dy = (e.clientY - startY) / Math.max(1, root.clientHeight) * 100;
        var x = clamp(startL + dx, 4, 96);
        var y = clamp(startT + dy, 4, 96);
        el.style.left = x + '%';
        el.style.top = y + '%';
        window.parent.postMessage({ type: 'playable-layout', element: el.dataset.drag, x: +x.toFixed(2), y: +y.toFixed(2), phase: 'move' }, '*');
      });
      function finish() {
        if (active !== el) return;
        active = null;
        el.classList.remove('dragging');
        window.parent.postMessage({ type: 'playable-layout', element: el.dataset.drag, x: parseFloat(el.style.left), y: parseFloat(el.style.top), phase: 'end' }, '*');
      }
      el.addEventListener('pointerup', finish);
      el.addEventListener('pointercancel', finish);
    });
  }

  /* ---------------------------------------------------------------- */
  /* HYPER                                                             */
  /* ---------------------------------------------------------------- */
  if (genre === 'hyper') {
    var stage = root.querySelector('#p-stage');
    stage.innerHTML = '<canvas id="p-canvas"></canvas>';

    var canvas = stage.querySelector('#p-canvas');
    var ctx = canvas.getContext('2d');
    var hintEl = addOverlay('p-hint', 'hint', 50, 62, esc(t.tap));
    var hudEl = addOverlay('p-hud-card', 'hud', 16, 13, '<b id="p-score">00</b><span>' + esc(t.score) + '</span>');
    var scoreEl = hudEl.querySelector('#p-score');
    var W = 0, H = 0, DPR = 1;
    var player = { x: 0, y: 0, vy: 0, r: 10, onGround: true };
    var obstacles = [], score = 0, best = 0, running = false, over = false, started = false;
    var spawnT = 0, lastTs = 0, speedFactor = Number(gp.speed || 1.15);
    var target = Math.max(3, Number(gp.target || 15));

    function resize() {
      var r = canvas.getBoundingClientRect();
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function groundY() { return H * 0.79; }
    function reset() {
      player.x = W * 0.22;
      player.r = Math.max(8, W * 0.034);
      player.y = groundY() - player.r;
      player.vy = 0; player.onGround = true;
      obstacles = []; score = 0; running = false; over = false; started = false; spawnT = 0.7;
      if (hintEl) hintEl.style.opacity = '1';
      if (scoreEl) scoreEl.textContent = '00';
    }
    function start() {
      if (over) return;
      running = true; started = true;
      if (hintEl) hintEl.style.opacity = '0';
      startBgm();
      track('start');
      if (typeof window.gameStart === 'function') { try { window.gameStart(); } catch (e) {} }
      jump();
    }
    function jump() {
      if (!running && !over) { start(); return; }
      if (player.onGround) {
        player.vy = -Math.sqrt(2 * 2600 * (H * 0.17));
        player.onGround = false;
        beep(520, 0.09, 'square', 0.05);
        track('jump', { score: score });
      }
    }
    function end(kind) {
      running = false; over = true;
      if (kind === 'win') { beep(880, 0.2, 'triangle', 0.08); showOverlay('win', 'Score ' + score + ' · target ' + target); }
      else { beep(160, 0.28, 'sawtooth', 0.06); showOverlay('lose', 'Score ' + score + ' · best ' + best); }
      best = Math.max(best, score);
      track(kind === 'win' ? 'win' : 'lose', { score: score });
    }
    function spawn() {
      var h = rand(H * 0.055, H * 0.13);
      obstacles.push({ x: W + 20, w: W * 0.06, h: h, y: groundY() - h, passed: false });
      spawnT = rand(1.05, 1.55) / Math.max(0.8, speedFactor);
    }
    function loop(ts) {
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (running) {
        var speed = W * 0.36 * speedFactor;
        player.vy += 2600 * dt;
        player.y += player.vy * dt;
        if (player.y >= groundY() - player.r) { player.y = groundY() - player.r; player.vy = 0; player.onGround = true; }
        spawnT -= dt;
        if (spawnT <= 0) spawn();
        for (var i = obstacles.length - 1; i >= 0; i--) {
          var o = obstacles[i];
          o.x -= speed * dt;
          if (!o.passed && o.x + o.w < player.x - player.r) {
            o.passed = true; score++;
            beep(740, 0.06, 'sine', 0.04);
            if (score >= target) { end('win'); break; }
          }
          var px = clamp(player.x, o.x, o.x + o.w);
          var py = clamp(player.y, o.y, o.y + o.h);
          var dx = player.x - px, dy = player.y - py;
          if (dx * dx + dy * dy < player.r * player.r) { end('lose'); break; }
          if (o.x + o.w < -30) obstacles.splice(i, 1);
        }
      }
      draw();
      requestAnimationFrame(loop);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(255,255,255,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0.18)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (var s = 0; s < 14; s++) {
        var sx = ((s * 97 + 23) % W);
        var sy = ((s * 53 + 41) % Math.max(1, H * 0.55)) + H * 0.06;
        ctx.beginPath(); ctx.arc(sx, sy, s % 3 === 0 ? 1.4 : 0.8, 0, Math.PI * 2); ctx.fill();
      }

      var gy = groundY();
      for (var b = 0; b < 9; b++) {
        var bw = W / 9;
        var bh = (0.04 + (b % 4) * 0.032) * H;
        ctx.fillStyle = b % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.028)';
        ctx.fillRect(b * bw, gy - bh, bw - 2, bh);
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        for (var w = 0; w < 3; w++) {
          ctx.fillRect(b * bw + 8 + w * 12, gy - bh + 10, 3, 3);
        }
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, gy + 1); ctx.lineTo(W, gy + 1); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(0, gy + 1, W, H - gy);

      for (var i = 0; i < obstacles.length; i++) {
        var o = obstacles[i];
        ctx.fillStyle = brand.secondary || '#FF6B6B';
        ctx.beginPath();
        ctx.moveTo(o.x, o.y + o.h);
        ctx.lineTo(o.x + o.w * 0.5, o.y);
        ctx.lineTo(o.x + o.w, o.y + o.h);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(o.x + o.w * 0.35, o.y + o.h * 0.35, o.w * 0.3, o.h * 0.55);
      }

      var r = player.r;
      ctx.fillStyle = brand.primary || '#C8FF4D';
      ctx.beginPath(); ctx.arc(player.x, player.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      ctx.beginPath(); ctx.arc(player.x + r * 0.32, player.y - r * 0.2, Math.max(1.2, r * 0.18), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(player.x - r * 0.3, player.y - r * 0.35, Math.max(1, r * 0.12), 0, Math.PI * 2); ctx.fill();

      if (scoreEl) scoreEl.textContent = String(score).padStart(2, '0');
    }

    restartGame = function () {
      var overlay = root.querySelector('#p-overlay'); if (overlay) overlay.hidden = true;
      reset(); lastTs = 0;
    };
    window.addEventListener('resize', function () { resize(); reset(); });
    canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!running && !over) start(); else jump(); });
    window.addEventListener('keydown', function (e) { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!running && !over) start(); else jump(); } });
    resize(); reset();
    requestAnimationFrame(loop);
    if (typeof window.gameReady === 'function') { try { window.gameReady(); } catch (e) {} }
  }

  /* ---------------------------------------------------------------- */
  /* PUZZLE                                                            */
  /* ---------------------------------------------------------------- */
  if (genre === 'puzzle') {
    var pstage = root.querySelector('#p-stage');
    var symbols = ['◆', '●', '▲', '★', '✚', '✦', '◼', '♥'];
    var palette = [
      brand.primary || '#FF6B6B', brand.secondary || '#2ED3B7', brand.accent || '#FFC857',
      '#7C5CFF', '#FFB020', '#4EA8FF', '#FF6B9A', '#9BE564'
    ];
    var totalPairs = 8;
    var deck = [], flipped = [], matched = 0, moves = Number(gp.moves || 18), timeLeft = Number(gp.timer || 45);
    var locked = false, pOver = false, pStarted = false, timerId = null;

    function shuffle(arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    }
    function buildDeck() {
      deck = [];
      for (var i = 0; i < totalPairs; i++) {
        deck.push({ symbol: symbols[i], color: palette[i % palette.length], matched: false });
        deck.push({ symbol: symbols[i], color: palette[i % palette.length], matched: false });
      }
      return shuffle(deck);
    }
    function renderGrid() {
      var grid = pstage.querySelector('.p-grid');
      if (!grid) return;
      grid.innerHTML = deck.map(function (tile, i) {
        return '<button class="p-tile" data-i="' + i + '" style="--tile-color:' + esc(tile.color) + '">' +
          '<span>' + (tile.matched ? tile.symbol : '✦') + '</span></button>';
      }).join('');
      deck.forEach(function (tile, i) {
        var el = grid.querySelector('[data-i="' + i + '"]');
        if (tile.matched) el.classList.add('matched');
        if (tile.matched || flipped.indexOf(i) >= 0) el.classList.add('flipped');
      });
    }
    function updateHud() {
      var m = root.querySelector('#p-moves'); if (m) m.textContent = moves;
      var tm = root.querySelector('#p-time'); if (tm) tm.textContent = Math.max(0, timeLeft) + 's';
      var pr = root.querySelector('#p-pairs'); if (pr) pr.textContent = matched + '/' + totalPairs;
    }
    function startTimer() {
      if (timerId || pOver) return;
      pStarted = true;
      timerId = setInterval(function () {
        if (pOver) return;
        timeLeft--;
        updateHud();
        if (timeLeft <= 0) { pOver = true; clearInterval(timerId); timerId = null; showOverlay('lose', 'Pairs ' + matched + '/' + totalPairs); track('lose', { pairs: matched }); }
      }, 1000);
    }
    function checkWin() {
      if (matched >= totalPairs) {
        pOver = true;
        if (timerId) { clearInterval(timerId); timerId = null; }
        beep(880, 0.18, 'triangle', 0.08);
        showOverlay('win', 'Pairs ' + matched + '/' + totalPairs + ' · moves left ' + moves);
        track('win', { pairs: matched, moves: moves });
      } else if (moves <= 0) {
        pOver = true;
        if (timerId) { clearInterval(timerId); timerId = null; }
        showOverlay('lose', 'Pairs ' + matched + '/' + totalPairs);
        track('lose', { pairs: matched });
      }
    }
    function onTile(e) {
      var btn = e.target.closest('.p-tile');
      if (!btn || locked || pOver) return;
      var i = Number(btn.dataset.i);
      if (deck[i].matched || flipped.indexOf(i) >= 0) return;
      startTimer();
      flipped.push(i);
      btn.classList.add('flipped');
      btn.querySelector('span').textContent = deck[i].symbol;
      beep(520 + i * 18, 0.06, 'sine', 0.04);
      track('flip', { index: i });
      if (flipped.length === 2) {
        moves--;
        updateHud();
        var a = deck[flipped[0]], b = deck[flipped[1]];
        if (a.symbol === b.symbol) {
          a.matched = b.matched = true;
          matched++;
          var els = pstage.querySelectorAll('.p-tile');
          els[flipped[0]].classList.add('matched');
          els[flipped[1]].classList.add('matched');
          flipped = [];
          beep(760, 0.1, 'triangle', 0.06);
          track('match', { pairs: matched });
          updateHud();
          setTimeout(checkWin, 120);
        } else {
          locked = true;
          setTimeout(function () {
            var els2 = pstage.querySelectorAll('.p-tile');
            flipped.forEach(function (idx) {
              if (els2[idx]) { els2[idx].classList.remove('flipped'); els2[idx].querySelector('span').textContent = '✦'; }
            });
            flipped = []; locked = false;
            checkWin();
          }, 620);
        }
      }
    }

    pstage.innerHTML = '<div class="p-puzzle"><div class="p-grid"></div></div>';
    addOverlay('p-stats', 'hud', 50, 11,
      '<div class="p-stat"><b id="p-moves">' + moves + '</b><span>' + esc(t.moves) + '</span></div>' +
      '<div class="p-stat center"><b id="p-pairs">0/' + totalPairs + '</b><span>' + esc(t.pairs) + '</span></div>' +
      '<div class="p-stat right"><b id="p-time">' + timeLeft + 's</b><span>' + esc(t.time) + '</span></div>');
    addOverlay('p-hint', 'hint', 50, 19, esc(t.hint));
    buildDeck(); renderGrid(); updateHud();
    pstage.querySelector('.p-grid').addEventListener('click', onTile);
    restartGame = function () {
      var overlay = root.querySelector('#p-overlay'); if (overlay) overlay.hidden = true;
      if (timerId) { clearInterval(timerId); timerId = null; }
      flipped = []; matched = 0; moves = Number(gp.moves || 18); timeLeft = Number(gp.timer || 45);
      locked = false; pOver = false; pStarted = false;
      buildDeck(); renderGrid(); updateHud();
    };
    if (typeof window.gameReady === 'function') { try { window.gameReady(); } catch (e) {} }
  }

  /* ---------------------------------------------------------------- */
  /* RPG                                                               */
  /* ---------------------------------------------------------------- */
  if (genre === 'rpg') {
    var rstage = root.querySelector('#p-stage');
    var heroName = gp.hero || 'Knight';
    var skillName = gp.skill || 'Flame';
    var heroMax = 100, heroHp = 100;
    var enemyMax = Math.max(40, Number(gp.enemyHp || 120)), enemyHp = enemyMax;
    var baseAttack = Math.max(4, Number(gp.attack || 14));
    var cooldown = 0, busy = false, rOver = false;

    function rHud() {
      var eh = root.querySelector('#p-enemy-hp'); if (eh) eh.style.width = Math.max(0, enemyHp / enemyMax * 100) + '%';
      var hh = root.querySelector('#p-hero-hp'); if (hh) hh.style.width = Math.max(0, heroHp / heroMax * 100) + '%';
      var en = root.querySelector('#p-enemy-num'); if (en) en.textContent = Math.max(0, Math.ceil(enemyHp)) + '/' + enemyMax;
      var hn = root.querySelector('#p-hero-num'); if (hn) hn.textContent = Math.max(0, Math.ceil(heroHp)) + '/' + heroMax;
      var sk = root.querySelector('#p-skill'); if (sk) { sk.textContent = cooldown > 0 ? skillName + ' · ' + cooldown : skillName; sk.disabled = cooldown > 0 || busy || rOver; }
      var at = root.querySelector('#p-attack'); if (at) at.disabled = busy || rOver;
    }
    function floatDamage(text, side) {
      var target = root.querySelector('[data-drag="' + side + '"]');
      var x = target ? parseFloat(target.style.left) || 50 : 50;
      var y = target ? parseFloat(target.style.top) || 50 : 50;
      var el = document.createElement('span');
      el.className = 'p-damage ' + side;
      el.style.left = x + '%';
      el.style.top = (y - 6) + '%';
      el.textContent = text;
      root.appendChild(el);
      setTimeout(function () { el.remove(); }, 750);
    }
    function endRpg(win) {
      rOver = true; rHud();
      if (win) { beep(880, 0.18, 'triangle', 0.08); showOverlay('win', heroName + ' cleared the room'); track('win', { hero: heroName }); }
      else { beep(150, 0.25, 'sawtooth', 0.06); showOverlay('lose', heroName + ' fell in battle'); track('lose', { hero: heroName }); }
    }
    function heroTurn(mult) {
      if (busy || rOver) return;
      if (mult > 1 && cooldown > 0) return;
      busy = true;
      if (mult > 1) cooldown = 3;
      var dmg = Math.round(baseAttack * (mult || 1) * rand(0.86, 1.14));
      enemyHp -= dmg;
      floatDamage('-' + dmg, 'enemy');
      beep(mult > 1 ? 440 : 300, 0.1, mult > 1 ? 'sawtooth' : 'square', 0.07);
      track('attack', { dmg: dmg, skill: mult > 1 });
      rHud();
      if (enemyHp <= 0) { setTimeout(function () { endRpg(true); }, 420); return; }
      setTimeout(function () {
        if (rOver) return;
        var edmg = Math.round(rand(6, 12) * (1 + (1 - heroHp / heroMax) * 0.3));
        heroHp -= edmg;
        floatDamage('-' + edmg, 'hero');
        beep(180, 0.08, 'square', 0.05);
        cooldown = Math.max(0, cooldown - 1);
        busy = false;
        rHud();
        if (heroHp <= 0) endRpg(false);
      }, 520);
    }

    rstage.innerHTML = '<div class="p-arena"></div>';
    addOverlay('p-rpg-group p-enemy-group', 'enemy', 50, 18,
      '<div class="p-rpg-label">' + esc(t.enemy) + ' · ' + esc(enemyMax) + ' HP</div>' +
      '<div class="p-bar"><span id="p-enemy-hp" style="width:100%"></span></div>' +
      '<div class="p-rpg-num" id="p-enemy-num">' + enemyMax + '/' + enemyMax + '</div>' +
      '<svg class="p-monster" viewBox="0 0 140 110" aria-hidden="true">' +
        '<path d="M22 88 Q8 34 70 20 Q132 34 118 88 Z" fill="var(--p-secondary)"/>' +
        '<path d="M34 30 L22 8 L52 20 Z" fill="var(--p-accent)"/>' +
        '<path d="M106 30 L118 8 L88 20 Z" fill="var(--p-accent)"/>' +
        '<circle cx="52" cy="58" r="8" fill="#121212"/><circle cx="88" cy="58" r="8" fill="#121212"/>' +
        '<circle cx="54" cy="56" r="2.4" fill="#fff"/><circle cx="90" cy="56" r="2.4" fill="#fff"/>' +
        '<path d="M56 78 Q70 88 84 78" stroke="#121212" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '</svg>');
    addOverlay('p-rpg-group p-hero-group', 'hero', 50, 72,
      '<div class="p-rpg-label">' + esc(heroName) + ' · ' + esc(t.hero) + '</div>' +
      '<div class="p-bar hero"><span id="p-hero-hp" style="width:100%"></span></div>' +
      '<div class="p-rpg-num" id="p-hero-num">' + heroHp + '/' + heroMax + '</div>' +
      '<svg class="p-hero" viewBox="0 0 120 130" aria-hidden="true">' +
        '<circle cx="60" cy="29" r="20" fill="var(--p-primary)"/>' +
        '<rect x="42" y="48" width="36" height="44" rx="14" fill="var(--p-primary)"/>' +
        '<rect x="49" y="92" width="10" height="28" rx="5" fill="#1a1a1a"/><rect x="61" y="92" width="10" height="28" rx="5" fill="#1a1a1a"/>' +
        '<rect x="82" y="18" width="7" height="58" rx="3.5" fill="var(--p-accent)" transform="rotate(18 85 47)"/>' +
        '<rect x="75" y="47" width="22" height="7" rx="3.5" fill="var(--p-secondary)" transform="rotate(18 85 50)"/>' +
      '</svg>');
    addOverlay('p-actions-group', 'actions', 50, 85,
      '<button class="p-action" id="p-attack">' + esc(t.attack) + '</button>' +
      '<button class="p-action skill" id="p-skill">' + esc(skillName) + '</button>');
    root.querySelector('#p-attack').addEventListener('click', function () { heroTurn(1); });
    root.querySelector('#p-skill').addEventListener('click', function () { heroTurn(2.3); });
    restartGame = function () {
      var overlay = root.querySelector('#p-overlay'); if (overlay) overlay.hidden = true;
      heroHp = heroMax; enemyHp = enemyMax; cooldown = 0; busy = false; rOver = false;
      rHud();
    };
    rHud();
    if (typeof window.gameReady === 'function') { try { window.gameReady(); } catch (e) {} }
  }

  initDrag();
}

const RUNTIME_SOURCE = '(' + playableRuntime.toString() + ')();';

const PLAYABLE_CSS = `
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html,body{margin:0;width:100%;height:100%;overflow:hidden;background:var(--p-bg);color:var(--p-text);font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;user-select:none}
  #playable-root{position:relative;width:100%;height:100dvh;overflow:hidden;background:
    radial-gradient(420px 320px at 50% -10%, color-mix(in srgb, var(--p-primary) 18%, transparent), transparent 70%),
    radial-gradient(380px 300px at 100% 100%, color-mix(in srgb, var(--p-accent) 12%, transparent), transparent 70%),
    var(--p-bg)}
  .p-stage{position:absolute;inset:0;z-index:1;overflow:hidden}
  .p-abs{position:absolute;transform:translate(-50%,-50%);z-index:6}
  .p-logo{font-weight:800;letter-spacing:.14em;font-size:11px;color:var(--p-text);opacity:.92;max-width:80vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
  .p-sound{position:absolute;top:max(14px, env(safe-area-inset-top));right:14px;z-index:12;width:28px;height:28px;border-radius:50%;border:1px solid var(--p-line);background:var(--p-panel);color:var(--p-text);font-size:12px;line-height:1;display:grid;place-items:center}
  .p-cta-wrap{width:84%;max-width:330px;z-index:9}
  .p-cta{width:100%;border:0;border-radius:999px;background:var(--p-cta);color:var(--p-cta-ink);font-weight:800;font-size:12px;letter-spacing:.02em;padding:13px 18px;box-shadow:0 8px 24px rgba(0,0,0,.28)}
  .p-overlay{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.58);backdrop-filter:blur(8px)}
  .p-overlay[hidden]{display:none}
  .p-card{width:100%;max-width:300px;border:1px solid var(--p-line);border-radius:24px;background:var(--p-bg);padding:22px 18px;text-align:center;box-shadow:0 30px 70px rgba(0,0,0,.42)}
  .p-kicker{font-size:9px;letter-spacing:.18em;font-weight:800;color:var(--p-accent);margin-bottom:8px}
  .p-card h2{margin:0 0 6px;font-size:22px;line-height:1.1}
  .p-card p{margin:0 0 14px;color:var(--p-muted);font-size:11px;line-height:1.45}
  .p-card .p-cta{max-width:none;margin-bottom:8px}
  .p-replay{border:0;background:transparent;color:var(--p-muted);font-size:11px;padding:7px;text-decoration:underline;text-underline-offset:3px}
  .p-hint{font-size:9px;letter-spacing:.16em;font-weight:800;color:var(--p-muted);text-align:center;white-space:nowrap;z-index:7;transition:opacity .2s;text-transform:uppercase}
  .p-hud-card{display:flex;flex-direction:column;gap:2px;align-items:flex-start;z-index:7}
  .p-hud-card b{font-size:20px;line-height:1;font-weight:800;letter-spacing:.02em}
  .p-hud-card span{font-size:7px;letter-spacing:.14em;color:var(--p-muted);font-weight:700}
  .p-stats{display:flex;justify-content:space-between;align-items:flex-end;width:84%;max-width:320px;z-index:7}
  .p-stat{display:flex;flex-direction:column;gap:1px;min-width:48px}
  .p-stat b{font-size:15px;line-height:1;font-weight:800}
  .p-stat span{font-size:7px;letter-spacing:.14em;color:var(--p-muted);font-weight:700}
  .p-stat.center{text-align:center;align-items:center}
  .p-stat.right{text-align:right;align-items:flex-end}
  .p-puzzle{position:absolute;inset:0;padding:118px 12px 98px}
  .p-grid{width:100%;height:100%;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);gap:7px}
  .p-tile{border:1px solid var(--p-line);border-radius:14px;background:var(--p-panel);color:var(--p-text);font-size:clamp(18px,9vw,30px);line-height:1;display:grid;place-items:center;transition:transform .16s ease,background .16s ease,opacity .2s;padding:0;overflow:hidden}
  .p-tile span{opacity:.42}
  .p-tile.flipped{background:var(--tile-color);border-color:transparent;color:#111;transform:scale(1.02)}
  .p-tile.flipped span{opacity:1}
  .p-tile.matched{opacity:.28;transform:scale(.94);background:var(--tile-color);color:#111}
  .p-tile.matched span{opacity:1}
  .p-arena{position:absolute;left:50%;top:55%;width:76%;height:140px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse, color-mix(in srgb, var(--p-primary) 18%, transparent), transparent 68%);pointer-events:none}
  .p-rpg-group{width:100%;display:flex;flex-direction:column;align-items:center;gap:4px;z-index:6}
  .p-rpg-label{font-size:8px;letter-spacing:.12em;color:var(--p-muted);font-weight:700;text-transform:uppercase}
  .p-bar{width:100%;max-width:250px;height:7px;border-radius:999px;background:var(--p-panel);border:1px solid var(--p-line);overflow:hidden}
  .p-bar span{display:block;height:100%;background:var(--p-secondary);border-radius:inherit;transition:width .25s ease}
  .p-bar.hero span{background:var(--p-primary)}
  .p-rpg-num{font-size:8px;color:var(--p-muted)}
  .p-monster{width:min(180px,56vw);height:auto;margin-top:4px;filter:drop-shadow(0 12px 22px rgba(0,0,0,.25))}
  .p-hero{width:min(140px,42vw);height:auto;margin-top:4px;filter:drop-shadow(0 12px 22px rgba(0,0,0,.25))}
  .p-actions-group{display:flex;gap:7px;justify-content:center;width:84%;max-width:300px;z-index:8}
  .p-action{flex:1;border:1px solid var(--p-line);background:var(--p-panel);color:var(--p-text);border-radius:10px;padding:10px 8px;font-size:10px;font-weight:800;letter-spacing:.03em}
  .p-action.skill{background:var(--p-accent);color:#111;border-color:transparent}
  .p-action:disabled{opacity:.45}
  .p-damage{position:absolute;z-index:15;font-weight:900;font-size:18px;pointer-events:none;transform:translate(-50%,0);animation:p-float .75s ease-out forwards;text-shadow:0 2px 8px rgba(0,0,0,.4)}
  .p-damage.enemy{color:var(--p-accent)}
  .p-damage.hero{color:var(--p-secondary)}
  .layout-edit [data-drag]{outline:1px dashed rgba(255,255,255,.5);outline-offset:4px;cursor:grab;touch-action:none}
  .layout-edit [data-drag].dragging{outline-color:var(--p-accent);cursor:grabbing;opacity:.92;z-index:30}
  @keyframes p-float{0%{opacity:0;transform:translate(-50%,8px) scale(.8)}20%{opacity:1;transform:translate(-50%,0) scale(1.08)}100%{opacity:0;transform:translate(-50%,-34px) scale(1)}}
`;

/* ------------------------------------------------------------------ */
/* Build HTML / export                                                 */
/* ------------------------------------------------------------------ */

function buildPlayableHTML(genre, cfg, network, opts = {}) {
  const config = deepClone(cfg);
  config.genre = genre;
  config.network = network;
  config.mode = opts.mode || 'preview';
  config.previewPlatform = opts.previewPlatform || 'auto';
  config.layoutEdit = !!opts.layoutEdit;
  const json = JSON.stringify(config).replace(/</g, '\\u003c');
  const brand = config.brand || {};
  const cta = config.cta || {};
  const panel = mixHex(brand.bg || '#101418', brand.text || '#ffffff', 0.10);
  const line = mixHex(brand.bg || '#101418', brand.text || '#ffffff', 0.24);
  const muted = mixHex(brand.bg || '#101418', brand.text || '#ffffff', 0.58);
  const ctaInk = contrastInk(cta.buttonColor || brand.primary || '#ffffff');
  const vars = `:root{--p-primary:${brand.primary || '#C8FF4D'};--p-secondary:${brand.secondary || '#FF6B6B'};--p-accent:${brand.accent || '#57E3FF'};--p-bg:${brand.bg || '#0B0D12'};--p-text:${brand.text || '#F5F7FA'};--p-panel:${panel};--p-line:${line};--p-muted:${muted};--p-cta:${cta.buttonColor || brand.primary || '#C8FF4D'};--p-cta-ink:${ctaInk}}`;
  const netComment = {
    applovin: 'MRAID 2.0 host. No external requests. CTA calls mraid.open().',
    unity: 'MRAID 3.0 host. Single inlined HTML. CTA calls mraid.open(storeUrl).',
    google: 'Google Ads ZIP build. CTA calls ExitApi.exit(). Up to 512 files.',
    mintegral: 'Mintegral ZIP build. CTA calls window.install(). gameReady/gameEnd/gameRetry included.',
    meta: 'Meta build. No MRAID. CTA calls FbPlayableAd.onCTAClick(). 2 MB HTML / 5 MB ZIP.',
    tiktok: 'TikTok/Pangle ZIP build. CTA calls window.openAppStore().',
    preview: 'Dashboard preview build. CTA is captured by the parent frame.'
  }[network] || 'Preview build.';
  let html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>${esc(config.brand.logo || 'Playable')} — playable</title>
<!-- ${netComment} -->
<style>${vars}${PLAYABLE_CSS}</style>
</head>
<body>
<div id="playable-root"></div>
<script>window.__PLAYABLE_CONFIG__=${json};${RUNTIME_SOURCE}<\/script>
</body>
</html>`;
  if (opts.padMB) html = padHTML(html, opts.padMB);
  return html;
}

function padHTML(html, targetMB) {
  const target = Math.round(Math.min(targetMB, 8) * 1024 * 1024);
  const current = new Blob([html]).size;
  if (current >= target) return html;
  const pad = '<!--' + 'x'.repeat(Math.max(0, target - current - 20)) + '-->';
  return html.replace('</body>', pad + '</body>');
}

function sizeFor(build, cfg) {
  const cfgBytes = new Blob([JSON.stringify(cfg || {})]).size;
  return (Number(build && build.baseMB) || 0) + (build && build.heavy ? 3.2 : 0) + cfgBytes / 1048576;
}

function estimateSizeMB() {
  return sizeFor(currentBuild(), currentCfg());
}

function networkStatus(net, sizeMB) {
  if (net.id === 'meta') {
    if (sizeMB <= net.limit) return 'pass';
    if (sizeMB <= net.altLimit) return 'warn';
    return 'fail';
  }
  return sizeMB <= net.limit ? 'pass' : 'fail';
}

function versionReadiness(version) {
  const cfg = version.cfg || {};
  const build = version.build || { baseMB: 0, heavy: false };
  const sizeMB = sizeFor(build, cfg);
  const results = NETWORKS.map((net) => ({ net, status: networkStatus(net, sizeMB) }));
  const pass = results.filter((r) => r.status === 'pass').length;
  const warn = results.filter((r) => r.status === 'warn').length;
  const fail = results.filter((r) => r.status === 'fail').length;
  const cta = cfg.cta || {};
  const ctaOk = /^https?:\/\//.test(cta.iosUrl || '') && /^https?:\/\//.test(cta.androidUrl || '');
  const issues = [];
  results.forEach(({ net, status }) => {
    if (status === 'warn') issues.push(net.id === 'meta' ? 'Meta needs ZIP' : `${net.name} warning`);
    if (status === 'fail') issues.push(`${net.name} over ${net.limit} MB`);
  });
  if (!ctaOk) issues.push('Store URLs incomplete');
  if (!version.variants || !version.variants.length) issues.push('No variants');
  if (build.heavy) issues.push('Heavy assets +3.2 MB');
  return { sizeMB, results, pass, warn, fail, ctaOk, issues };
}

/* ------------------------------------------------------------------ */
/* ZIP writer (store method)                                           */
/* ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function createZip(files) {
  const encoder = new TextEncoder();
  const entries = files.map((f) => ({
    name: f.name,
    data: typeof f.data === 'string' ? encoder.encode(f.data) : f.data
  }));
  const chunks = [];
  const central = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = crc32(entry.data);
    const local = new Uint8Array(30 + nameBytes.length);
    const dv = new DataView(local.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0x0800, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, entry.data.length, true);
    dv.setUint32(22, entry.data.length, true);
    dv.setUint16(26, nameBytes.length, true);
    dv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    chunks.push(local, entry.data);

    const cent = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cent.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, entry.data.length, true);
    cv.setUint32(24, entry.data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cent.set(nameBytes, 46);
    central.push(cent);

    offset += local.length + entry.data.length;
  }

  const centralSize = central.reduce((sum, c) => sum + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...chunks, ...central, eocd], { type: 'application/zip' });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 40000);
}

function readmeFor(net, filename, sizeMB, cfg) {
  return [
    'PLAYABLE STUDIO — DEMO EXPORT',
    '',
    `Network: ${net.name}`,
    `Package: ${net.package}`,
    `File: ${filename}`,
    `Estimated production size: ${formatMB(sizeMB)}`,
    `API / CTA: ${net.api} · ${net.cta}`,
    '',
    'Store URLs:',
    `- iOS: ${(cfg.cta && cfg.cta.iosUrl) || 'not set'}`,
    `- Android: ${(cfg.cta && cfg.cta.androidUrl) || 'not set'}`,
    'The runtime chooses iOS or Android from the device user agent.',
    '',
    'Upload:',
    `1. Open ${net.name} ads manager.`,
    `2. Choose the playable / interactive creative format.`,
    `3. Upload ${net.package.includes('ZIP') ? 'this ZIP' : 'this HTML file'}.`,
    `4. Use the store URL set in the dashboard.`,
    '',
    'Notes:',
    net.note,
    '',
    'This demo export contains the runtime and inline config. Production exports include compressed art/audio assets',
    'packed to the network size budget. The dashboard validates size, package type, CTA hook and file count.',
    ''
  ].join('\n');
}

async function buildNetworkPackage(net, opts = {}) {
  const sizeMB = estimateSizeMB();
  const pad = opts.pad === false ? 0 : Math.min(sizeMB, 8);
  const cfg = state.configs[state.genre];
  const html = buildPlayableHTML(state.genre, cfg, net.id, { padMB: pad, previewPlatform: 'auto', layoutEdit: false });
  const base = `${net.id}_${PROJECTS[state.genre].slug}_${state.variants[state.genre][state.activeVariant[state.genre]].name.replace(/[^a-z0-9]+/gi, '_')}`;
  const isZip = net.package.includes('ZIP') || (net.id === 'meta' && sizeMB > 2);
  if (!isZip) {
    return { blob: new Blob([html], { type: 'text/html' }), filename: `${base}.html`, sizeMB };
  }
  const files = [{ name: 'index.html', data: html }];
  if (net.id === 'tiktok') files.push({ name: 'config.json', data: JSON.stringify({ orientation: 1 }) });
  files.push({ name: 'README.txt', data: readmeFor(net, `${base}.zip`, sizeMB, cfg) });
  return { blob: createZip(files), filename: `${base}.zip`, sizeMB };
}

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

function defaultVersions() {
  const now = Date.now();
  const out = {};
  GENRES.forEach((g) => {
    const base = deepClone(DEFAULT_CONFIGS[g]);
    const altA = deepClone(base);
    const altB = deepClone(base);
    if (g === 'hyper') {
      altA.gameplay.speed = 1.05;
      altB.gameplay.target = 20;
    }
    if (g === 'puzzle') {
      altA.cta.text = 'Try it free';
      altB.gameplay.timer = 30;
    }
    if (g === 'rpg') {
      altA.cta.text = 'Summon free';
      altB.gameplay.enemyHp = 90;
    }
    const build = { ...SAMPLE_BUILDS[g], heavy: false };
    out[g] = [
      {
        id: 'v1.0',
        name: 'v1.0 · Launch',
        status: 'published',
        notes: 'Master build approved for the first network run.',
        updated: now - 72 * 3600e3,
        build: { ...build },
        cfg: deepClone(base),
        variants: [{ name: 'v1.0 · Hook A', cfg: deepClone(base) }],
        activeVariant: 0
      },
      {
        id: 'v1.1',
        name: 'v1.1 · Hook test',
        status: 'testing',
        notes: g === 'rpg'
          ? 'Shorter battle and new summon copy.'
          : (g === 'puzzle' ? 'CTA and timer test for paid social.' : 'Speed and target test for the second hook.'),
        updated: now - 2 * 3600e3,
        build: { ...build },
        cfg: deepClone(altA),
        variants: [
          { name: 'v1.1 · Hook A', cfg: deepClone(altA) },
          { name: 'v1.1 · Hook B', cfg: deepClone(altB) }
        ],
        activeVariant: 0
      }
    ];
  });
  return out;
}

function defaultState() {
  const versions = defaultVersions();
  const activeVersion = {};
  const configs = {};
  const builds = {};
  const variants = {};
  const activeVariant = {};
  GENRES.forEach((g) => {
    const v = versions[g][1];
    activeVersion[g] = v.id;
    configs[g] = deepClone(v.cfg);
    builds[g] = { ...v.build };
    variants[g] = deepClone(v.variants);
    activeVariant[g] = v.activeVariant || 0;
  });
  return {
    view: 'overview',
    genre: 'hyper',
    role: 'agency',
    tab: 'brand',
    versions,
    activeVersion,
    configs,
    builds,
    variants,
    activeVariant,
    access: defaultAccess(),
    previewPlatform: 'auto',
    layoutEdit: false,
    audit: [],
    exports: [],
    events: []
  };
}

let state = defaultState();
let previewTimer = null;
let auditTimer = null;
let toastTimer = null;
let lastFocused = null;

function currentBuild() { return state.builds[state.genre]; }
function currentCfg() { return state.configs[state.genre]; }
function currentVariant() { return state.variants[state.genre][state.activeVariant[state.genre]]; }

function currentVersion() {
  const list = state.versions[state.genre] || [];
  return list.find((v) => v.id === state.activeVersion[state.genre]) || list[0] || null;
}

function loadVersionForGenre(genre, id) {
  const list = state.versions[genre] || [];
  const version = list.find((v) => v.id === id) || list[0];
  if (!version) return;
  const variants = version.variants && version.variants.length
    ? version.variants
    : [{ name: version.name, cfg: version.cfg }];
  const index = clamp(Number(version.activeVariant) || 0, 0, variants.length - 1);
  state.activeVersion[genre] = version.id;
  state.activeVariant[genre] = index;
  state.variants[genre] = deepClone(variants);
  state.configs[genre] = deepClone(variants[index].cfg || version.cfg);
  state.builds[genre] = { ...version.build };
}

function syncActiveVersion() {
  const version = currentVersion();
  if (!version) return;
  saveActiveVariant();
  version.cfg = deepClone(currentCfg());
  version.build = { ...currentBuild() };
  version.variants = deepClone(state.variants[state.genre]);
  version.activeVariant = state.activeVariant[state.genre];
  version.updated = Date.now();
}

function versionNumber(version) {
  const raw = String((version && (version.id || version.name)) || '0').replace(/^v/, '').split(' ')[0];
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : 0;
}

function nextVersionId(list) {
  const max = Math.max(0, ...list.map(versionNumber));
  return `v${(max + 0.1).toFixed(1)}`;
}

function timeAgo(ts) {
  if (!ts) return 'just now';
  const seconds = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/* ------------------------------------------------------------------ */
/* DOM refs                                                            */
/* ------------------------------------------------------------------ */

const refs = {
  crumbs: $('#crumbs'),
  projectPicker: $('#projectPicker'),
  projectSelect: $('#projectSelect'),
  variantChips: $('#variantChips'),
  roleToggle: $('#roleToggle'),
  saveBtn: $('#saveBtn'),
  shareBtn: $('#shareBtn'),
  resetBtn: $('#resetBtn'),
  overviewView: $('#overviewView'),
  versionsView: $('#versionsView'),
  workspaceView: $('#workspaceView'),
  bottombar: $('#bottombar'),
  overviewStats: $('#overviewStats'),
  overviewSub: $('#overviewSub'),
  overviewActivity: $('#overviewActivity'),
  overviewNetworks: $('#overviewNetworks'),
  overviewExportCount: $('#overviewExportCount'),
  overviewNewVariant: $('#overviewNewVariant'),
  overviewNewVersion: $('#overviewNewVersion'),
  gameGrid: $('#gameGrid'),
  gamesMeta: $('#gamesMeta'),
  versionStats: $('#versionStats'),
  versionGrid: $('#versionGrid'),
  versionGameName: $('#versionGameName'),
  versionGameLabel: $('#versionGameLabel'),
  versionGameSub: $('#versionGameSub'),
  versionGameAvatar: $('#versionGameAvatar'),
  versionsBackBtn: $('#versionsBackBtn'),
  newVersionBtn: $('#newVersionBtn'),
  stageVersion: $('#stageVersion'),
  backVersionsBtn: $('#backVersionsBtn'),
  uploadLabel: $('#uploadLabel'),
  buildFile: $('#buildFile'),
  buildMeta: $('#buildMeta'),
  heavyToggle: $('#heavyToggle'),
  manifestPill: $('#manifestPill'),
  networkList: $('#networkList'),
  readinessMini: $('#readinessMini'),
  variantList: $('#variantList'),
  addVariantBtn: $('#addVariantBtn'),
  auditList: $('#auditList'),
  previewFrame: $('#previewFrame'),
  stageTitle: $('#stageTitle'),
  stageGenre: $('#stageGenre'),
  stageSub: $('#stageSub'),
  reloadBtn: $('#reloadBtn'),
  fullscreenBtn: $('#fullscreenBtn'),
  eventLog: $('#eventLog'),
  eventCount: $('#eventCount'),
  customTabs: $('#customTabs'),
  customBody: $('#customBody'),
  rolePill: $('#rolePill'),
  readinessText: $('#readinessText'),
  sizeText: $('#sizeText'),
  progressBar: $('#progressBar'),
  readinessNote: $('#readinessNote'),
  exportsBtn: $('#exportsBtn'),
  exportCount: $('#exportCount'),
  validateBtn: $('#validateBtn'),
  exportAllBtn: $('#exportAllBtn'),
  modal: $('#modal'),
  modalTitle: $('#modalTitle'),
  modalBody: $('#modalBody'),
  modalActions: $('#modalActions'),
  toast: $('#toast')
};

/* ------------------------------------------------------------------ */
/* Persistence / share                                                 */
/* ------------------------------------------------------------------ */

function encodeState() {
  const payload = {
    genre: state.genre,
    role: state.role,
    view: state.view,
    versions: state.versions,
    activeVersion: state.activeVersion,
    access: state.access,
    previewPlatform: state.previewPlatform
  };
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}

function decodeState(hash) {
  if (!hash || !hash.startsWith('#s=')) return null;
  try {
    const raw = decodeURIComponent(escape(atob(hash.slice(3))));
    const payload = JSON.parse(raw);
    if (!payload || (!payload.configs && !payload.versions) || !payload.genre) return null;
    return payload;
  } catch (e) { return null; }
}

function applyPayload(payload) {
  state = defaultState();
  state.genre = GENRES.includes(payload.genre) ? payload.genre : 'hyper';
  state.role = payload.role === 'client' ? 'client' : 'agency';
  state.view = ['overview', 'versions', 'workspace'].includes(payload.view) ? payload.view : 'workspace';

  if (payload.versions && typeof payload.versions === 'object') {
    GENRES.forEach((g) => {
      if (Array.isArray(payload.versions[g]) && payload.versions[g].length) {
        state.versions[g] = deepClone(payload.versions[g]);
      }
    });
  }
  if (payload.activeVersion) {
    GENRES.forEach((g) => {
      if (typeof payload.activeVersion[g] === 'string') state.activeVersion[g] = payload.activeVersion[g];
    });
  }
  GENRES.forEach((g) => {
    const list = state.versions[g] || [];
    if (!list.some((v) => v.id === state.activeVersion[g])) {
      state.activeVersion[g] = list[list.length - 1].id;
    }
  });

  if (payload.versions) {
    loadVersionForGenre(state.genre, state.activeVersion[state.genre]);
  } else {
    if (payload.configs) {
      GENRES.forEach((g) => {
        if (payload.configs[g]) state.configs[g] = Object.assign(deepClone(DEFAULT_CONFIGS[g]), payload.configs[g]);
      });
    }
    if (payload.builds) {
      GENRES.forEach((g) => {
        if (payload.builds[g]) state.builds[g] = Object.assign({ ...SAMPLE_BUILDS[g], heavy: false }, payload.builds[g]);
      });
    }
    if (payload.variants) state.variants = payload.variants;
    if (payload.activeVariant) state.activeVariant = Object.assign({ hyper: 0, puzzle: 0, rpg: 0 }, payload.activeVariant);
    syncActiveVersion();
  }

  const incoming = payload.access && typeof payload.access === 'object' ? payload.access : {};
  ACCESS_ITEMS.forEach(({ key }) => {
    if (typeof incoming[key] === 'boolean') state.access[key] = incoming[key];
  });
  if (payload.brandLocked) state.access.brand = false;
  if (state.role === 'client' && state.tab === 'access') state.tab = 'brand';
  state.previewPlatform = ['auto', 'ios', 'android'].includes(payload.previewPlatform) ? payload.previewPlatform : 'auto';
  state.layoutEdit = false;
}

/* ------------------------------------------------------------------ */
/* Audit / events / toast                                              */
/* ------------------------------------------------------------------ */

function pushAudit(action, detail) {
  state.audit.unshift({ action, detail, time: nowTime() });
  state.audit = state.audit.slice(0, 12);
  renderAudit();
  if (state.view === 'overview') renderOverview();
}

function renderAudit() {
  if (!refs.auditList) return;
  if (!state.audit.length) {
    refs.auditList.innerHTML = '<div class="audit-item">No activity yet. Edit a field or export a build.</div>';
    return;
  }
  refs.auditList.innerHTML = state.audit.map((a) =>
    `<div class="audit-item"><span><b>${esc(a.action)}</b> ${esc(a.detail || '')}<br><span class="muted">${esc(a.time)}</span></span></div>`
  ).join('');
}

function showToast(message) {
  refs.toast.textContent = message;
  refs.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => refs.toast.classList.remove('show'), 2400);
}

function renderEventLog() {
  if (!refs.eventLog) return;
  if (!state.events.length) {
    refs.eventLog.textContent = 'waiting for interaction…';
    refs.eventCount.textContent = '0 events';
    return;
  }
  const last = state.events[0];
  let detail = '';
  if (last.event === 'cta' && last.data && last.data.platform) detail = ` · ${last.data.platform}`;
  else if (last.data && last.data.score != null) detail = ` · score ${last.data.score}`;
  else if (last.data && last.data.pairs != null) detail = ` · ${last.data.pairs} pairs`;
  refs.eventLog.textContent = `${last.event}${detail} · ${last.genre} · just now`;
  refs.eventCount.textContent = `${state.events.length} event${state.events.length === 1 ? '' : 's'}`;
}

/* ------------------------------------------------------------------ */
/* Render: topbar / genre / build / variants                           */
/* ------------------------------------------------------------------ */

function crumbsHtml() {
  const project = PROJECTS[state.genre];
  const version = currentVersion();
  const link = (label, view) => `<button class="crumb-link" data-nav="${view}">${esc(label)}</button>`;
  if (state.view === 'overview') return '<span class="crumb-current">Workspace / Overview</span>';
  if (state.view === 'versions') {
    return `${link('Overview', 'overview')}<span class="crumb-sep">/</span><span class="crumb-current">${esc(project.name)}</span>`;
  }
  return `${link('Overview', 'overview')}<span class="crumb-sep">/</span>${link(project.name, 'versions')}<span class="crumb-sep">/</span><span class="crumb-current">${esc(version ? version.name : '—')}</span>`;
}

function renderTopbar() {
  const isWorkspace = state.view === 'workspace';
  refs.projectSelect.value = state.genre;
  refs.crumbs.hidden = isWorkspace;
  refs.projectPicker.hidden = !isWorkspace;
  refs.variantChips.hidden = !isWorkspace;
  refs.saveBtn.hidden = !isWorkspace;
  if (!isWorkspace) refs.crumbs.innerHTML = crumbsHtml();
  $$('#roleToggle button').forEach((b) => b.classList.toggle('active', b.dataset.role === state.role));
  const lockedCount = ACCESS_ITEMS.filter(({ key }) => !state.access[key]).length;
  refs.rolePill.textContent = state.role === 'agency' ? 'Agency' : (lockedCount ? `Client · ${lockedCount} locked` : 'Client');
  refs.rolePill.title = state.role === 'agency'
    ? 'Agency view: full controls'
    : `${ACCESS_ITEMS.length - lockedCount} of ${ACCESS_ITEMS.length} sections editable`;
  refs.rolePill.className = 'pill ' + (state.role === 'agency' ? 'pill-ok' : 'pill-warn');
  refs.buildFile.disabled = state.role === 'client';
  refs.heavyToggle.disabled = state.role === 'client';
  document.body.classList.toggle('role-client', state.role === 'client');
  refs.variantChips.innerHTML = state.variants[state.genre].map((v, i) =>
    `<button class="variant-chip ${i === state.activeVariant[state.genre] ? 'active' : ''}" data-variant="${i}">${esc(v.name)}</button>`
  ).join('');
}

function renderCustomTabs() {
  $$('#customTabs button').forEach((b) => {
    const item = ACCESS_ITEMS.find((a) => a.key === b.dataset.tab);
    const locked = state.role === 'client' && item && !state.access[item.key];
    b.classList.toggle('active', b.dataset.tab === state.tab);
    b.classList.toggle('tab-locked', !!locked);
    if (item) b.title = locked ? 'Read-only: locked by the agency' : 'Client can edit this section';
  });
}

function renderProjectHeader() {
  const project = PROJECTS[state.genre];
  const version = currentVersion();
  refs.stageTitle.textContent = project.name;
  refs.stageGenre.textContent = project.label;
  refs.stageSub.textContent = '390 × 844 · HTML5';
  refs.stageVersion.textContent = version ? version.name : '—';
  refs.stageVersion.title = version ? `${VERSION_STATUS[version.status] ? VERSION_STATUS[version.status].label : 'Draft'} · ${version.notes || ''}` : '';
  refs.projectSelect.value = state.genre;
  refs.projectSelect.disabled = state.role === 'client';
}

function renderBuildPanel() {
  const b = currentBuild();
  refs.heavyToggle.checked = !!b.heavy;
  refs.buildMeta.innerHTML =
    `<div class="build-file">
      <div class="file-icon">ZIP</div>
      <div style="min-width:0"><strong title="${escAttr(b.name)}">${esc(b.name)}</strong><small>manifest detected · ${b.files} files</small></div>
    </div>
    <div class="build-stats"><span><b>${formatMB(estimateSizeMB())}</b> estimated</span><span><b>${b.heavy ? 'heavy' : 'lean'}</b> assets</span><span><b>HTML5</b></span></div>`;
  refs.manifestPill.textContent = b.name.endsWith('.zip') ? 'Manifest ✓' : 'HTML ✓';
}

function renderVariantList() {
  refs.variantList.innerHTML = state.variants[state.genre].map((v, i) =>
    `<div class="variant-row ${i === state.activeVariant[state.genre] ? 'active' : ''}" data-variant="${i}">
      <span class="v-icon">${i + 1}</span><strong>${esc(v.name)}</strong><small>${i === state.activeVariant[state.genre] ? 'active' : 'saved'}</small>
    </div>`
  ).join('');
}

/* ------------------------------------------------------------------ */
/* Render: custom panel                                                */
/* ------------------------------------------------------------------ */

function colorField(label, key, value) {
  return `<div class="field"><label>${esc(label)}</label><div class="color-row"><input type="color" data-cfg="${key}" value="${escAttr(value)}"><code data-color-label="${key}">${esc(value)}</code></div></div>`;
}

function rangeField(label, key, value, min, max, step, suffix = '') {
  return `<div class="range-field"><label>${esc(label)} <b data-range-label="${key}">${esc(value)}${suffix}</b></label><input type="range" data-cfg="${key}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
}

function switchRow(label, help, key, checked) {
  return `<label class="switch-row"><span><strong>${esc(label)}</strong><small>${esc(help)}</small></span><input type="checkbox" data-cfg="${key}" ${checked ? 'checked' : ''}></label>`;
}

function renderCustomPanel() {
  const cfg = currentCfg();
  const item = ACCESS_ITEMS.find((a) => a.key === state.tab);
  const locked = state.role === 'client' && !!item && !state.access[item.key];
  let html = '';

  if (state.tab === 'brand') {
    html += `<div class="preset-row">${PRESETS.map((p, i) => `
      <button class="preset" data-preset="${i}"><span class="preset-swatches">${['primary', 'secondary', 'accent', 'bg'].map((k) => `<i style="background:${p.colors[k]}"></i>`).join('')}</span>${esc(p.name)}</button>
    `).join('')}</div>`;
    html += `<div>
      ${colorField('Primary', 'brand.primary', cfg.brand.primary)}
      ${colorField('Secondary', 'brand.secondary', cfg.brand.secondary)}
      ${colorField('Accent', 'brand.accent', cfg.brand.accent)}
      ${colorField('Background', 'brand.bg', cfg.brand.bg)}
      ${colorField('Text', 'brand.text', cfg.brand.text)}
      <div class="field"><label>Logo / wordmark</label><input type="text" data-cfg="brand.logo" value="${escAttr(cfg.brand.logo)}" maxlength="24"></div>
    </div>`;
    if (state.role === 'agency') {
      const brandLocked = !state.access.brand;
      html += `<div class="lock-row"><div class="access-summary"><span><strong>Client access</strong><small>${brandLocked ? 'Brand is read-only for this client.' : 'Client can edit brand fields.'}</small></span><button class="link-btn" data-goto-access>Manage →</button></div></div>`;
    }
  }

  if (state.tab === 'gameplay') {
    if (state.genre === 'hyper') {
      html += rangeField('Game speed', 'gameplay.speed', cfg.gameplay.speed, 0.8, 1.6, 0.05, '×');
      html += rangeField('Score target', 'gameplay.target', cfg.gameplay.target, 5, 30, 1);
      html += `<div class="help">Hyper template exposes only the knobs that change the hook: speed and target. Character/obstacle colors come from Brand.</div>`;
    }
    if (state.genre === 'puzzle') {
      html += rangeField('Moves', 'gameplay.moves', cfg.gameplay.moves, 10, 30, 1);
      html += rangeField('Timer', 'gameplay.timer', cfg.gameplay.timer, 20, 90, 1, 's');
      html += `<div class="help">Puzzle template exposes move and timer pressure. Tile palette uses Primary / Secondary / Accent plus a fixed support palette.</div>`;
    }
    if (state.genre === 'rpg') {
      html += `<div class="field-row">
        <div class="field"><label>Hero</label><select data-cfg="gameplay.hero">
          ${['Knight', 'Mage', 'Ranger'].map((v) => `<option ${cfg.gameplay.hero === v ? 'selected' : ''}>${v}</option>`).join('')}
        </select></div>
        <div class="field"><label>Skill</label><select data-cfg="gameplay.skill">
          ${['Flame', 'Frost', 'Storm'].map((v) => `<option ${cfg.gameplay.skill === v ? 'selected' : ''}>${v}</option>`).join('')}
        </select></div>
      </div>`;
      html += rangeField('Attack', 'gameplay.attack', cfg.gameplay.attack, 6, 25, 1);
      html += rangeField('Enemy HP', 'gameplay.enemyHp', cfg.gameplay.enemyHp, 60, 200, 5);
      html += `<div class="help">RPG template exposes hero, skill, attack and enemy HP. Skill color is the Brand accent; hero color is Brand primary.</div>`;
    }
  }

  if (state.tab === 'audio') {
    html += switchRow('Background music', 'Looping BGM. Starts after the first interaction.', 'audio.bgm', cfg.audio.bgm);
    html += switchRow('Sound effects', 'Jump, flip, hit, win and lose cues.', 'audio.sfx', cfg.audio.sfx);
    html += rangeField('Volume', 'audio.volume', cfg.audio.volume, 0, 1, 0.05);
    html += `<div class="audio-test-row"><button class="btn btn-soft" data-action="test-sfx">Test SFX</button><button class="btn btn-soft" data-action="test-bgm">Test BGM</button></div>`;
    html += `<div class="help">Audio is generated in the demo so there are no external files. In production, this panel maps to your audio slots and license checks.</div>`;
  }

  if (state.tab === 'cta') {
    const iosOk = /^https?:\/\//.test(cfg.cta.iosUrl || '');
    const androidOk = /^https?:\/\//.test(cfg.cta.androidUrl || '');
    html += `<div class="field"><label>CTA text</label><input type="text" data-cfg="cta.text" value="${escAttr(cfg.cta.text)}" maxlength="18"></div>`;
    html += `<div class="field"><label>App Store URL <span id="iosUrlState">${iosOk ? 'valid' : 'check'}</span></label><input type="url" data-cfg="cta.iosUrl" value="${escAttr(cfg.cta.iosUrl || '')}" placeholder="https://apps.apple.com/…"></div>`;
    html += `<div class="field"><label>Google Play URL <span id="androidUrlState">${androidOk ? 'valid' : 'check'}</span></label><input type="url" data-cfg="cta.androidUrl" value="${escAttr(cfg.cta.androidUrl || '')}" placeholder="https://play.google.com/store/apps/…"></div>`;
    html += `<div class="field"><label>Preview device</label><div class="segmented" id="platformSegmented">
      ${[['auto', 'Auto'], ['ios', 'iOS'], ['android', 'Android']].map(([k, label]) => `<button data-platform="${k}" class="${state.previewPlatform === k ? 'active' : ''}">${label}</button>`).join('')}
    </div></div>`;
    html += `<div class="field"><label>End-card headline</label><textarea data-cfg="cta.headline" maxlength="80">${esc(cfg.cta.headline)}</textarea></div>`;
    html += colorField('Button color', 'cta.buttonColor', cfg.cta.buttonColor);
    html += `<div class="help ${iosOk && androidOk ? '' : 'bad'}" id="urlHelp">${iosOk && androidOk ? 'Both store URLs ship in the build. The runtime picks iOS or Android from the device; preview uses the device toggle above.' : 'Add both an App Store URL and a Google Play URL. The runtime selects one by device.'}</div>`;
  }

  if (state.tab === 'layout') {
    html += `<div class="lock-row"><label class="switch-row"><span><strong>Drag mode</strong><small>Drag outlined elements directly on the phone.</small></span><input type="checkbox" id="layoutEditToggle" ${state.layoutEdit ? 'checked' : ''}></label></div>`;
    html += `<div class="help">Positions are percentages of the playable canvas, so they scale from 320 px to tablet. Drag the outlined element or use the sliders.</div>`;
    LAYOUT_ELEMENTS[state.genre].forEach(({ key, label }) => {
      const p = (cfg.layout && cfg.layout[key]) || { x: 50, y: 50 };
      html += `<div class="layout-block">
        <div class="layout-head"><strong>${esc(label)}</strong><button class="link-btn" data-reset-layout="${key}">Reset</button></div>
        ${rangeField('X', `layout.${key}.x`, p.x, 4, 96, 1, '%')}
        ${rangeField('Y', `layout.${key}.y`, p.y, 4, 96, 1, '%')}
      </div>`;
    });
    html += `<button class="btn btn-soft" data-action="reset-layout">Reset all positions</button>`;
  }
  if (state.tab === 'language') {
    html += `<div class="field"><label>Preview language</label><div class="segmented" id="langSegmented">
      ${[['en', 'English'], ['vi', 'Tiếng Việt'], ['zh', '中文']].map(([k, label]) => `<button data-lang="${k}" class="${cfg.lang === k ? 'active' : ''}">${label}</button>`).join('')}
    </div></div>`;
    html += `<div class="help">Localizes runtime labels: tap hint, score, moves, time, attack, skill, replay. CTA text stays as the copy you set.</div>`;
    html += `<div class="field"><label>Suggested CTA variants</label><div class="variant-list">
      ${[['Play now', 'Direct'], ['Try it free', 'Soft'], ['Beat my score', 'Challenge'], ['Summon now', 'RPG']].map(([t, n]) => `<div class="variant-row" data-cta-preset="${escAttr(t)}"><span class="v-icon">Aa</span><strong>${esc(t)}</strong><small>${esc(n)}</small></div>`).join('')}
    </div></div>`;
  }

  if (state.tab === 'access') {
    if (state.role === 'client') {
      html += `<div class="help warn">Access controls are agency-only.</div>`;
    } else {
      const editable = ACCESS_ITEMS.filter((a) => state.access[a.key]).length;
      html += `<div class="help">Choose what this client can change. Locked sections stay visible but read-only.</div>`;
      html += `<div class="access-grid">${ACCESS_ITEMS.map((a) => `
        <label class="access-row ${state.access[a.key] ? 'on' : 'off'}">
          <span><strong>${esc(a.label)}</strong><small>${esc(a.desc)}</small></span>
          <span class="access-state">${state.access[a.key] ? 'Editable' : 'Locked'}</span>
          <input type="checkbox" data-access="${a.key}" ${state.access[a.key] ? 'checked' : ''}>
        </label>`).join('')}</div>`;
      html += `<div class="access-actions"><button class="btn btn-soft" data-access-bulk="all">Allow all</button><button class="btn btn-soft" data-access-bulk="none">Lock all</button></div>`;
      html += `<div class="help">${editable} of ${ACCESS_ITEMS.length} sections editable. Switch to Client to see the result.</div>`;
    }
  }

  refs.customBody.innerHTML = html;
  refs.customBody.classList.toggle('access-readonly', !!locked);
  if (locked) {
    const banner = document.createElement('div');
    banner.className = 'access-banner';
    banner.innerHTML = `<strong>Read-only</strong><span>${esc(item.label)} is locked by the agency for this project.</span>`;
    refs.customBody.prepend(banner);
    refs.customBody.querySelectorAll('input, select, textarea, button').forEach((el) => { el.disabled = true; });
  }
}

/* ------------------------------------------------------------------ */
/* Render: validation, network list                                    */
/* ------------------------------------------------------------------ */

function renderValidation() {
  const size = estimateSizeMB();
  const results = NETWORKS.map((n) => ({ net: n, status: networkStatus(n, size), size }));
  const pass = results.filter((r) => r.status === 'pass').length;
  const warn = results.filter((r) => r.status === 'warn').length;
  const fail = results.filter((r) => r.status === 'fail').length;
  const pct = Math.round((pass / NETWORKS.length) * 100);

  refs.sizeText.textContent = `${formatMB(size)} estimated`;
  refs.readinessText.textContent = `${pass}/${NETWORKS.length} ready${warn ? ` · ${warn} warning${warn === 1 ? '' : 's'}` : ''}`;
  refs.readinessMini.textContent = `${pass}/${NETWORKS.length}`;
  refs.progressBar.style.width = `${pct}%`;
  refs.progressBar.style.background = fail ? 'var(--error)' : (warn ? 'var(--warning)' : 'linear-gradient(90deg, var(--success), #52c79d)');
  refs.readinessNote.textContent = fail
    ? 'Reduce assets or choose a network with a higher cap. Export still downloads for review, but the network will reject it.'
    : (warn ? 'Meta needs 2 MB HTML or 5 MB ZIP. The export adapter will choose the ZIP path.' : 'All primary networks pass. Export is ready.');

  refs.networkList.innerHTML = results.map(({ net, status }) => {
    const label = status === 'pass' ? 'pass' : (status === 'warn' ? 'warn' : 'fail');
    const meta = net.id === 'meta' ? `${formatMB(size)} / 2 MB` : `${formatMB(size)} / ${net.limit} MB`;
    return `<button class="network-row" data-network="${net.id}">
      <span class="status-dot status-${label}"></span>
      <span class="network-name">${esc(net.name)}</span>
      <span class="network-meta"><b>${label}</b>${esc(meta)}</span>
    </button>`;
  }).join('');

  refs.exportCount.textContent = state.exports.length;
}

/* ------------------------------------------------------------------ */
/* Preview / export actions                                            */
/* ------------------------------------------------------------------ */

function renderPreview() {
  saveActiveVariant();
  const canDrag = state.role !== 'client' || state.access.layout;
  const html = buildPlayableHTML(state.genre, currentCfg(), 'preview', { mode: 'preview', previewPlatform: state.previewPlatform, layoutEdit: state.layoutEdit && canDrag });
  refs.previewFrame.srcdoc = html;
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(renderPreview, 120);
}

function scheduleValidation() {
  clearTimeout(auditTimer);
  auditTimer = setTimeout(() => {
    renderValidation();
  }, 80);
}

function saveActiveVariant() {
  const v = currentVariant();
  if (v) v.cfg = deepClone(currentCfg());
}

function switchGenre(genre) {
  if (!GENRES.includes(genre) || genre === state.genre) return;
  syncActiveVersion();
  state.genre = genre;
  loadVersionForGenre(genre, state.activeVersion[genre]);
  state.view = 'workspace';
  state.tab = 'brand';
  state.layoutEdit = false;
  state.events = [];
  renderAll();
  pushAudit('Project switched', PROJECTS[genre].name);
  showToast(`${PROJECTS[genre].name} loaded`);
}

function applyPreset(index) {
  if (state.role === 'client' && !state.access.brand) {
    showToast('Brand is locked by the agency');
    return;
  }
  const preset = PRESETS[index];
  if (!preset) return;
  Object.assign(currentCfg().brand, preset.colors);
  renderCustomPanel();
  schedulePreview();
  scheduleValidation();
  pushAudit('Theme preset', preset.name);
  showToast(`${preset.name} palette applied`);
}

function setRole(role) {
  state.role = role === 'client' ? 'client' : 'agency';
  if (state.role === 'client' && state.tab === 'access') state.tab = 'brand';
  if (state.role === 'client' && !state.access.layout) state.layoutEdit = false;
  if (state.view !== 'workspace') {
    renderAll();
  } else {
    renderTopbar();
    renderProjectHeader();
    renderCustomTabs();
    renderCustomPanel();
  }
  pushAudit('Role switched', state.role);
  showToast(state.role === 'client' ? 'Client view: agency access rules apply' : 'Agency view: full controls');
}

function addVariant() {
  if (state.role === 'client') return;
  saveActiveVariant();
  const list = state.variants[state.genre];
  const version = currentVersion();
  const prefix = version ? version.id : 'v1.0';
  const next = list.length + 1;
  list.push({ name: `${prefix} · Variant ${String.fromCharCode(64 + next)}`, cfg: deepClone(currentCfg()) });
  state.activeVariant[state.genre] = list.length - 1;
  syncActiveVersion();
  if (state.view === 'workspace') {
    renderTopbar();
    renderVariantList();
  } else {
    renderAll();
  }
  pushAudit('Variant created', list[list.length - 1].name);
  showToast('Variant created from current build');
}

function switchVariant(index) {
  const list = state.variants[state.genre];
  if (!list[index] || index === state.activeVariant[state.genre]) return;
  saveActiveVariant();
  state.activeVariant[state.genre] = index;
  state.configs[state.genre] = deepClone(list[index].cfg);
  renderAll();
  pushAudit('Variant opened', list[index].name);
}

async function exportNetwork(netId) {
  const net = NETWORKS.find((n) => n.id === netId);
  if (!net) return;
  syncActiveVersion();
  const pkg = await buildNetworkPackage(net, { pad: true });
  downloadBlob(pkg.blob, pkg.filename);
  state.exports.unshift({ network: net.name, filename: pkg.filename, sizeMB: pkg.sizeMB, time: nowTime() });
  state.exports = state.exports.slice(0, 20);
  renderValidation();
  pushAudit('Exported', `${net.name} · ${pkg.filename}`);
  closeModal();
  showToast(`${net.name} export downloaded`);
}

async function exportAll() {
  syncActiveVersion();
  const files = [];
  for (const net of NETWORKS) {
    const pkg = await buildNetworkPackage(net, { pad: false });
    const bytes = new Uint8Array(await pkg.blob.arrayBuffer());
    files.push({ name: `${net.id}/${pkg.filename}`, data: bytes });
  }
  files.push({
    name: 'README.txt',
    data: [
      'PLAYABLE STUDIO — ALL-NETWORK DEMO EXPORT',
      '',
      `Game: ${PROJECTS[state.genre].name}`,
      `Variant: ${currentVariant().name}`,
      `Estimated production size: ${formatMB(estimateSizeMB())}`,
      '',
      'Folders:',
      ...NETWORKS.map((n) => `- ${n.id}/ — ${n.name} (${n.package})`),
      '',
      'Note: demo exports contain the runtime and inline config. Production exports include compressed art/audio',
      'assets packed to each network size budget. Open each folder README for upload steps.',
      ''
    ].join('\n')
  });
  const zip = createZip(files);
  const filename = `playable_export_${PROJECTS[state.genre].slug}_${todayStamp()}.zip`;
  downloadBlob(zip, filename);
  state.exports.unshift({ network: 'All networks', filename, sizeMB: estimateSizeMB(), time: nowTime() });
  state.exports = state.exports.slice(0, 20);
  renderValidation();
  pushAudit('Exported all', `${NETWORKS.length} networks · ${filename}`);
  showToast('All-network ZIP downloaded');
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

function openModal(title, body, actions = '') {
  lastFocused = document.activeElement;
  refs.modalTitle.textContent = title;
  refs.modalBody.innerHTML = body;
  refs.modalActions.innerHTML = actions;
  refs.modal.hidden = false;
  setTimeout(() => { const el = refs.modal.querySelector('button, [href]'); if (el) el.focus(); }, 20);
}

function closeModal() {
  refs.modal.hidden = true;
  if (lastFocused) { try { lastFocused.focus(); } catch (e) {} }
}

function openNetworkModal(netId) {
  const net = NETWORKS.find((n) => n.id === netId);
  if (!net) return;
  const size = estimateSizeMB();
  const status = networkStatus(net, size);
  const label = status === 'pass' ? 'Ready' : (status === 'warn' ? 'Needs attention' : 'Blocked');
  const color = status === 'pass' ? 'var(--success)' : (status === 'warn' ? 'var(--warning)' : 'var(--error)');
  openModal(net.name, `
    <p><strong style="color:${color}">${label}</strong> · ${formatMB(size)} estimated · ${esc(net.package)} · ${net.limit} MB${net.altLimit ? ` (${net.altLimit} MB ZIP)` : ''}</p>
    <table>
      <tr><th>Package</th><td>${esc(net.package)}</td></tr>
      <tr><th>API</th><td>${esc(net.api)}</td></tr>
      <tr><th>Store click</th><td><code>${esc(net.cta)}</code></td></tr>
      <tr><th>iOS URL</th><td><code>${esc((currentCfg().cta.iosUrl || '').slice(0, 54))}</code></td></tr>
      <tr><th>Android URL</th><td><code>${esc((currentCfg().cta.androidUrl || '').slice(0, 54))}</code></td></tr>
      <tr><th>Size</th><td>${formatMB(size)} / ${net.limit} MB</td></tr>
    </table>
    <h3>What the adapter does</h3>
    <p>${esc(net.note)}</p>
    <h3>Source</h3>
    <p><a href="${escAttr(net.source)}" target="_blank" rel="noreferrer">Open network documentation ↗</a></p>
  `, `<button class="btn btn-ghost" data-close-modal>Close</button><button class="btn btn-primary" data-action="export-network" data-network="${net.id}">Export this network</button>`);
}

function openExportsModal() {
  const body = state.exports.length
    ? `<table><tr><th>When</th><th>Network</th><th>File</th><th>Size</th></tr>${state.exports.map((e) => `<tr><td>${esc(e.time)}</td><td>${esc(e.network)}</td><td><code>${esc(e.filename)}</code></td><td>${formatMB(e.sizeMB)}</td></tr>`).join('')}</table>`
    : '<p>No exports yet. Click <strong>Export all</strong> or open a network and export it.</p>';
  openModal('Export history', body, '<button class="btn btn-ghost" data-close-modal>Close</button>');
}

/* ------------------------------------------------------------------ */
/* Event handlers                                                      */
/* ------------------------------------------------------------------ */

function onCfgInput(e) {
  const el = e.target;
  if (el.dataset && el.dataset.access) {
    if (e.type !== 'change') return;
    const accessKey = el.dataset.access;
    state.access[accessKey] = el.checked;
    renderCustomTabs();
    renderCustomPanel();
    pushAudit('Client access', `${ACCESS_ITEMS.find((a) => a.key === accessKey).label} ${el.checked ? 'editable' : 'locked'}`);
    showToast(el.checked ? 'Client can edit this section' : 'Section locked for client');
    return;
  }
  const key = el.dataset && el.dataset.cfg;
  if (!key) return;
  const section = key.split('.')[0];
  if (state.role === 'client' && ACCESS_ITEMS.some((a) => a.key === section) && !state.access[section]) {
    renderCustomPanel();
    return;
  }
  let value = el.type === 'checkbox' ? el.checked : el.value;
  if (el.type === 'range') value = Number(value);
  setPath(currentCfg(), key, value);
  if (el.type === 'color') {
    const code = el.closest('.color-row') && el.closest('.color-row').querySelector('code');
    if (code) code.textContent = value;
  }
  if (el.type === 'range') {
    const label = refs.customBody.querySelector(`[data-range-label="${key}"]`);
    if (label) {
      const suffix = key === 'gameplay.speed' ? '×' : (key === 'gameplay.timer' ? 's' : (key.startsWith('layout.') ? '%' : ''));
      label.textContent = `${value}${suffix}`;
    }
  }
  if (key === 'cta.iosUrl' || key === 'cta.androidUrl') {
    const iosOk = /^https?:\/\//.test(String(currentCfg().cta.iosUrl || ''));
    const androidOk = /^https?:\/\//.test(String(currentCfg().cta.androidUrl || ''));
    const iosEl = $('#iosUrlState');
    const androidEl = $('#androidUrlState');
    const helpEl = $('#urlHelp');
    if (iosEl) iosEl.textContent = iosOk ? 'valid' : 'check';
    if (androidEl) androidEl.textContent = androidOk ? 'valid' : 'check';
    if (helpEl) {
      helpEl.className = 'help ' + (iosOk && androidOk ? '' : 'bad');
      helpEl.textContent = iosOk && androidOk
        ? 'Both store URLs ship in the build. The runtime picks iOS or Android from the device; preview uses the device toggle above.'
        : 'Add both an App Store URL and a Google Play URL. The runtime selects one by device.';
    }
  }
  schedulePreview();
  scheduleValidation();
  renderBuildMetaOnly();
  if (e.type === 'change') pushAudit('Field updated', key);
}

function renderBuildMetaOnly() {
  const b = currentBuild();
  if (!refs.buildMeta) return;
  const stats = refs.buildMeta.querySelector('.build-stats');
  if (stats) stats.innerHTML = `<span><b>${formatMB(estimateSizeMB())}</b> estimated</span><span><b>${b.heavy ? 'heavy' : 'lean'}</b> assets</span><span><b>HTML5</b></span>`;
}

function handleUpload(file) {
  if (!file) return;
  const mb = file.size / 1048576;
  const b = currentBuild();
  b.name = file.name;
  b.baseMB = Math.max(0.05, mb);
  b.files = file.name.endsWith('.zip') ? Math.max(1, Math.round(mb * 18)) : 1;
  b.heavy = mb > 2;
  renderBuildPanel();
  renderValidation();
  syncActiveVersion();
  pushAudit('Build uploaded', `${file.name} · ${formatMB(mb)}`);
  showToast('Build metadata loaded — demo runtime stays active');
}

/* ------------------------------------------------------------------ */
/* Overview / versions                                                 */
/* ------------------------------------------------------------------ */

function readinessDots(results) {
  return results.map(({ net, status }) =>
    `<span class="rdot ${status}" title="${escAttr(net.name)} · ${status}"></span>`
  ).join('');
}

function statusBadge(status) {
  const meta = VERSION_STATUS[status] || VERSION_STATUS.draft;
  return `<span class="status-badge ${status}">${meta.label}</span>`;
}

function allVersionEntries() {
  const out = [];
  GENRES.forEach((genre) => {
    (state.versions[genre] || []).forEach((version) => out.push({ genre, version }));
  });
  return out;
}

function overviewStatsHtml(entries) {
  const totalVariants = entries.reduce((n, e) => n + ((e.version.variants || []).length), 0);
  const readiness = entries.reduce((acc, e) => {
    const r = versionReadiness(e.version);
    acc.pass += r.pass;
    acc.warn += r.warn;
    acc.fail += r.fail;
    acc.total += r.results.length;
    return acc;
  }, { pass: 0, warn: 0, fail: 0, total: 0 });
  const testing = entries.filter((e) => e.version.status === 'testing').length;
  return [
    { label: 'Games', value: GENRES.length, sub: 'in the workspace' },
    { label: 'Versions', value: entries.length, sub: `${testing} testing` },
    { label: 'Variants', value: totalVariants, sub: 'across versions' },
    { label: 'Network ready', value: `${readiness.pass}/${readiness.total}`, sub: readiness.fail ? `${readiness.fail} blocked` : (readiness.warn ? `${readiness.warn} warning${readiness.warn === 1 ? '' : 's'}` : 'all checks pass') },
    { label: 'Exports', value: state.exports.length, sub: 'this session' }
  ].map((s) => `<div class="stat-card"><span>${s.label}</span><b>${s.value}</b><small>${esc(s.sub)}</small></div>`).join('');
}

function gameCardHtml(genre) {
  const versions = state.versions[genre] || [];
  const active = versions.find((v) => v.id === state.activeVersion[genre]) || versions[0];
  if (!active) return '';
  const r = versionReadiness(active);
  const variants = versions.reduce((n, v) => n + ((v.variants || []).length), 0);
  const brand = (active.cfg && active.cfg.brand) || DEFAULT_CONFIGS[genre].brand;
  const style = `--game-primary:${escAttr(brand.primary)};--game-bg:${escAttr(brand.bg)};--game-text:${escAttr(brand.text)};`;
  return `<article class="game-card" data-game="${genre}" tabindex="0" role="button" aria-label="Open ${escAttr(PROJECTS[genre].name)} versions">
    <div class="game-thumb" style="${style}">
      <span class="game-thumb-tag">${esc(PROJECTS[genre].label)}</span>
      <span class="game-thumb-logo">${esc(brand.logo || PROJECTS[genre].name)}</span>
      <span class="game-thumb-meta">${versions.length} versions · ${variants} variants</span>
    </div>
    <div class="game-card-body">
      <div class="game-card-head">
        <h3>${esc(PROJECTS[genre].name)}</h3>
        ${statusBadge(active.status)}
      </div>
      <p class="game-card-sub">Updated ${timeAgo(active.updated)} · ${esc(active.name)}</p>
      <div class="game-readiness">
        <span class="readiness-dots">${readinessDots(r.results)}</span>
        <b>${r.pass}/${NETWORKS.length}</b><span>ready</span>
      </div>
      <div class="game-issue ${r.issues.length ? '' : 'ok'}">${r.issues.length ? esc(r.issues[0]) + (r.issues.length > 1 ? ` +${r.issues.length - 1}` : '') : 'No blockers'}</div>
      <span class="game-open">Versions <span aria-hidden="true">→</span></span>
    </div>
  </article>`;
}

function renderOverview() {
  const entries = allVersionEntries();
  const totalVariants = entries.reduce((n, e) => n + ((e.version.variants || []).length), 0);
  const totalReady = entries.reduce((n, e) => n + versionReadiness(e.version).pass, 0);
  refs.overviewSub.textContent = `${GENRES.length} games · ${entries.length} versions · ${totalVariants} variants · ${totalReady} network checks passing`;
  refs.gamesMeta.textContent = `${GENRES.length} projects`;
  refs.overviewStats.innerHTML = overviewStatsHtml(entries);
  refs.gameGrid.innerHTML = GENRES.map(gameCardHtml).join('');
  refs.overviewExportCount.textContent = `${state.exports.length} file${state.exports.length === 1 ? '' : 's'}`;
  refs.overviewActivity.innerHTML = state.audit.length
    ? state.audit.slice(0, 7).map((a) => `<div class="feed-item"><span class="feed-dot"></span><div><b>${esc(a.action)}</b><span>${esc(a.detail || '')}</span><small>${esc(a.time)}</small></div></div>`).join('')
    : '<div class="empty-state">No activity yet. Open a game or export a build.</div>';
  refs.overviewNetworks.innerHTML = NETWORKS.map((net) => {
    let pass = 0;
    entries.forEach((entry) => {
      const row = versionReadiness(entry.version).results.find((r) => r.net.id === net.id);
      if (row && row.status === 'pass') pass++;
    });
    return `<div class="network-summary-row"><span class="status-dot status-${pass === entries.length ? 'pass' : 'warn'}"></span><span>${esc(net.name)}</span><b>${pass}/${entries.length}</b></div>`;
  }).join('');
}

function versionCardHtml(version, active) {
  const r = versionReadiness(version);
  const statusControl = state.role === 'agency'
    ? `<select class="status-select ${version.status}" data-version-status="${escAttr(version.id)}" aria-label="Version status">
        ${Object.entries(VERSION_STATUS).map(([key, meta]) => `<option value="${key}" ${version.status === key ? 'selected' : ''}>${meta.label}</option>`).join('')}
      </select>`
    : statusBadge(version.status);
  const issues = r.issues.slice(0, 3);
  const more = r.issues.length - issues.length;
  return `<article class="version-card ${active ? 'active' : ''}">
    <div class="version-card-head">
      <div>
        <h3>${esc(version.name)}</h3>
        <p>${esc(version.notes || 'No description')}</p>
      </div>
      ${statusControl}
    </div>
    <div class="version-meta">
      <span>${(version.variants || []).length} variants</span>
      <span>Updated ${timeAgo(version.updated)}</span>
      <span>${formatMB(r.sizeMB)}</span>
      <span>HTML5</span>
    </div>
    <div class="version-readiness">
      <div class="version-readiness-top">
        <span class="readiness-dots">${readinessDots(r.results)}</span>
        <b>${r.pass}/${NETWORKS.length} ready</b>
        ${r.warn ? `<span class="muted">${r.warn} warning</span>` : ''}
        ${r.fail ? `<span class="text-error">${r.fail} blocked</span>` : ''}
      </div>
      <div class="net-chips">${r.results.map(({ net, status }) => `<span class="net-chip ${status}">${esc(net.name)}</span>`).join('')}</div>
    </div>
    <div class="version-issues ${issues.length ? '' : 'ok'}">
      ${issues.length ? issues.map((issue) => `<span>${esc(issue)}</span>`).join('') + (more > 0 ? `<span>+${more} more</span>` : '') : '<span>No blockers</span>'}
    </div>
    <div class="version-actions">
      <button class="btn btn-primary" data-open-version="${escAttr(version.id)}">Open workspace</button>
      <button class="btn btn-ghost agency-only" data-duplicate-version="${escAttr(version.id)}">Duplicate</button>
      ${active ? '<span class="current-tag">Active</span>' : ''}
    </div>
  </article>`;
}

function renderVersionsView() {
  const project = PROJECTS[state.genre];
  const versions = state.versions[state.genre] || [];
  const active = currentVersion();
  const activeReadiness = active ? versionReadiness(active) : null;
  const variants = versions.reduce((n, v) => n + ((v.variants || []).length), 0);
  const testing = versions.filter((v) => v.status === 'testing').length;
  refs.versionGameName.textContent = project.name;
  refs.versionGameLabel.textContent = `${project.label} · ${versions.length} versions`;
  refs.versionGameSub.textContent = `${variants} variants · ${active ? active.name : 'No active version'}`;
  refs.versionGameAvatar.textContent = project.name.slice(0, 1);
  if (active) {
    const brand = (active.cfg && active.cfg.brand) || DEFAULT_CONFIGS[state.genre].brand;
    refs.versionGameAvatar.style.background = brand.primary;
    refs.versionGameAvatar.style.color = contrastInk(brand.primary);
  }
  refs.versionStats.innerHTML = [
    { label: 'Versions', value: versions.length, sub: `${testing} testing` },
    { label: 'Variants', value: variants, sub: 'across versions' },
    { label: 'Active readiness', value: activeReadiness ? `${activeReadiness.pass}/${NETWORKS.length}` : '—', sub: activeReadiness && activeReadiness.fail ? `${activeReadiness.fail} blocked` : (activeReadiness && activeReadiness.warn ? `${activeReadiness.warn} warning` : 'all checks pass') },
    { label: 'Active size', value: activeReadiness ? formatMB(activeReadiness.sizeMB) : '—', sub: active && active.build ? active.build.name : '' }
  ].map((s) => `<div class="stat-card"><span>${s.label}</span><b>${s.value}</b><small>${esc(s.sub)}</small></div>`).join('');
  refs.versionGrid.innerHTML = versions
    .slice()
    .sort((a, b) => versionNumber(b) - versionNumber(a))
    .map((version) => versionCardHtml(version, !!active && version.id === active.id))
    .join('');
}

/* ------------------------------------------------------------------ */
/* Navigation / versions                                               */
/* ------------------------------------------------------------------ */

function setView(view) {
  if (!['overview', 'versions', 'workspace'].includes(view)) return;
  if (state.view === 'workspace' || view !== 'workspace') syncActiveVersion();
  state.view = view;
  if (view !== 'workspace') state.layoutEdit = false;
  renderAll();
}

function openOverview() {
  syncActiveVersion();
  state.view = 'overview';
  state.layoutEdit = false;
  renderAll();
}

function openVersions(genre) {
  if (genre && genre !== state.genre) {
    syncActiveVersion();
    state.genre = genre;
  } else {
    syncActiveVersion();
  }
  loadVersionForGenre(state.genre, state.activeVersion[state.genre]);
  state.tab = 'brand';
  state.layoutEdit = false;
  state.events = [];
  state.view = 'versions';
  renderAll();
}

function openWorkspaceVersion(versionId) {
  syncActiveVersion();
  loadVersionForGenre(state.genre, versionId);
  state.view = 'workspace';
  state.tab = 'brand';
  state.layoutEdit = false;
  state.events = [];
  renderAll();
  pushAudit('Version opened', currentVersion() ? currentVersion().name : versionId);
  showToast(`${currentVersion() ? currentVersion().name : versionId} opened`);
}

function createVersion() {
  if (state.role === 'client') return;
  syncActiveVersion();
  const list = state.versions[state.genre];
  const source = currentVersion() || list[0];
  if (!source) return;
  const id = nextVersionId(list);
  const copy = deepClone(source);
  copy.id = id;
  copy.name = `${id} · Draft`;
  copy.status = 'draft';
  copy.notes = `Duplicated from ${source.name}`;
  copy.updated = Date.now();
  copy.activeVariant = 0;
  list.push(copy);
  pushAudit('Version created', copy.name);
  renderAll();
  showToast(`${copy.name} created as a draft`);
}

function duplicateVersion(versionId) {
  if (state.role === 'client') return;
  syncActiveVersion();
  const list = state.versions[state.genre];
  const source = list.find((v) => v.id === versionId);
  if (!source) return;
  const id = nextVersionId(list);
  const suffix = String(source.name).split('·')[1];
  const copy = deepClone(source);
  copy.id = id;
  copy.name = `${id} · ${suffix ? suffix.trim() : 'Copy'}`;
  copy.status = 'draft';
  copy.notes = `Duplicated from ${source.name}`;
  copy.updated = Date.now();
  copy.activeVariant = 0;
  list.push(copy);
  pushAudit('Version duplicated', copy.name);
  renderAll();
  showToast(`${copy.name} created as a draft`);
}

function setVersionStatus(versionId, status) {
  if (state.role === 'client' || !VERSION_STATUS[status]) return;
  const version = (state.versions[state.genre] || []).find((v) => v.id === versionId);
  if (!version) return;
  version.status = status;
  version.updated = Date.now();
  pushAudit('Version status', `${version.name} · ${VERSION_STATUS[status].label}`);
  renderAll();
  showToast(`${version.name} marked ${VERSION_STATUS[status].label.toLowerCase()}`);
}

function validateAllVersions() {
  const entries = allVersionEntries();
  let pass = 0;
  let warn = 0;
  let total = 0;
  entries.forEach((entry) => {
    const r = versionReadiness(entry.version);
    pass += r.pass;
    warn += r.warn;
    total += r.results.length;
  });
  pushAudit('Validated all', `${pass}/${total} checks pass`);
  showToast(`${pass}/${total} checks pass${warn ? ` · ${warn} warning${warn === 1 ? '' : 's'}` : ''}`);
}

/* ------------------------------------------------------------------ */
/* Render all / init                                                   */
/* ------------------------------------------------------------------ */

function renderAll() {
  const view = ['overview', 'versions', 'workspace'].includes(state.view) ? state.view : 'overview';
  state.view = view;
  refs.overviewView.hidden = view !== 'overview';
  refs.versionsView.hidden = view !== 'versions';
  refs.workspaceView.hidden = view !== 'workspace';
  refs.bottombar.hidden = view !== 'workspace';
  document.body.dataset.view = view;
  renderTopbar();
  if (view === 'overview') {
    renderOverview();
    return;
  }
  if (view === 'versions') {
    renderVersionsView();
    return;
  }
  renderProjectHeader();
  renderCustomTabs();
  renderBuildPanel();
  renderVariantList();
  renderAudit();
  renderCustomPanel();
  renderValidation();
  renderEventLog();
  renderPreview();
  refs.exportCount.textContent = state.exports.length;
}

function init() {
  const payload = decodeState(location.hash);
  if (payload) {
    applyPayload(payload);
  } else {
    const params = new URLSearchParams(location.search);
    const projectParam = params.get('project')
      || (location.hash.startsWith('#project=') ? location.hash.slice(9) : null)
      || (typeof window.__DEMO_PROJECT__ === 'string' ? window.__DEMO_PROJECT__ : null);
    if (projectParam && GENRES.includes(projectParam)) {
      state.genre = projectParam;
      loadVersionForGenre(projectParam, state.activeVersion[projectParam]);
      state.view = 'workspace';
    } else {
      state.view = 'overview';
    }
  }
  if (!state.audit.length) {
    pushAudit('Demo opened', `${PROJECTS[state.genre].name} · ${state.role}`);
  }
  document.body.classList.toggle('role-client', state.role === 'client');
  renderAll();

  refs.projectSelect.addEventListener('change', (e) => switchGenre(e.target.value));
  refs.roleToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-role]');
    if (btn) setRole(btn.dataset.role);
  });
  refs.crumbs.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (!nav) return;
    if (nav.dataset.nav === 'overview') openOverview();
    if (nav.dataset.nav === 'versions') openVersions();
  });
  refs.saveBtn.addEventListener('click', () => {
    syncActiveVersion();
    const version = currentVersion();
    pushAudit('Version saved', version ? version.name : 'workspace');
    showToast('Version saved');
  });
  refs.backVersionsBtn.addEventListener('click', () => openVersions());
  refs.versionsBackBtn.addEventListener('click', openOverview);
  refs.newVersionBtn.addEventListener('click', createVersion);
  refs.overviewNewVersion.addEventListener('click', createVersion);
  refs.overviewNewVariant.addEventListener('click', () => {
    const versionId = state.activeVersion[state.genre];
    addVariant();
    openWorkspaceVersion(versionId);
  });
  refs.gameGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-game]');
    if (card) openVersions(card.dataset.game);
  });
  refs.gameGrid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-game]');
    if (!card) return;
    e.preventDefault();
    openVersions(card.dataset.game);
  });
  refs.versionGrid.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open-version]');
    if (open) { openWorkspaceVersion(open.dataset.openVersion); return; }
    const duplicate = e.target.closest('[data-duplicate-version]');
    if (duplicate) duplicateVersion(duplicate.dataset.duplicateVersion);
  });
  refs.versionGrid.addEventListener('change', (e) => {
    const select = e.target.closest('[data-version-status]');
    if (select) setVersionStatus(select.dataset.versionStatus, select.value);
  });
  refs.overviewView.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]');
    if (!action) return;
    const kind = action.dataset.action;
    if (kind === 'open-workspace') {
      openWorkspaceVersion(state.activeVersion[state.genre]);
    } else if (kind === 'validate-all') {
      validateAllVersions();
    } else if (kind === 'overview-exports') {
      openExportsModal();
    } else if (kind === 'new-variant') {
      const versionId = state.activeVersion[state.genre];
      addVariant();
      openWorkspaceVersion(versionId);
    } else if (kind === 'overview-versions') {
      openVersions();
    }
  });
  refs.customTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    const wasLayout = state.tab === 'layout';
    state.tab = btn.dataset.tab;
    if (wasLayout && state.tab !== 'layout' && state.layoutEdit) {
      state.layoutEdit = false;
      renderPreview();
    }
    $$('#customTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    renderCustomPanel();
  });
  refs.customBody.addEventListener('input', onCfgInput);
  refs.customBody.addEventListener('change', onCfgInput);
  refs.customBody.addEventListener('click', (e) => {
    const bulk = e.target.closest('[data-access-bulk]');
    if (bulk) {
      const allow = bulk.dataset.accessBulk === 'all';
      ACCESS_ITEMS.forEach(({ key }) => { state.access[key] = allow; });
      renderCustomTabs();
      renderCustomPanel();
      pushAudit('Client access', allow ? 'all sections editable' : 'all sections locked');
      showToast(allow ? 'Client can edit every section' : 'Every section locked for client');
      return;
    }
    const goAccess = e.target.closest('[data-goto-access]');
    if (goAccess) {
      state.tab = 'access';
      renderCustomTabs();
      renderCustomPanel();
      return;
    }
    const preset = e.target.closest('[data-preset]');
    if (preset) { applyPreset(Number(preset.dataset.preset)); return; }
    const lang = e.target.closest('[data-lang]');
    if (lang) {
      if (state.role === 'client' && !state.access.language) return;
      currentCfg().lang = lang.dataset.lang;
      $$('#customTabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
      renderCustomPanel();
      schedulePreview();
      pushAudit('Language changed', lang.dataset.lang.toUpperCase());
      return;
    }
    const ctaPreset = e.target.closest('[data-cta-preset]');
    if (ctaPreset) {
      if (state.role === 'client' && !state.access.cta) return;
      currentCfg().cta.text = ctaPreset.dataset.ctaPreset;
      renderCustomPanel();
      schedulePreview();
      pushAudit('CTA preset', ctaPreset.dataset.ctaPreset);
      return;
    }
    const platform = e.target.closest('[data-platform]');
    if (platform) {
      state.previewPlatform = platform.dataset.platform;
      renderCustomPanel();
      renderPreview();
      pushAudit('Preview platform', state.previewPlatform);
      return;
    }
    const layoutToggle = e.target.closest('#layoutEditToggle');
    if (layoutToggle) {
      if (state.role === 'client' && !state.access.layout) return;
      state.layoutEdit = layoutToggle.checked;
      renderCustomPanel();
      renderPreview();
      pushAudit('Drag mode', state.layoutEdit ? 'on' : 'off');
      return;
    }
    const resetOne = e.target.closest('[data-reset-layout]');
    if (resetOne) {
      if (state.role === 'client' && !state.access.layout) return;
      const key = resetOne.dataset.resetLayout;
      const defaults = DEFAULT_CONFIGS[state.genre].layout || {};
      currentCfg().layout = currentCfg().layout || {};
      currentCfg().layout[key] = deepClone(defaults[key] || { x: 50, y: 50 });
      renderCustomPanel();
      renderPreview();
      pushAudit('Layout reset', key);
      return;
    }
    const action = e.target.closest('[data-action]');
    if (action && action.dataset.action === 'test-sfx') {
      if (state.role === 'client' && !state.access.audio) return;
      refs.previewFrame.contentWindow.postMessage({ type: 'demo-test-sound' }, '*');
      return;
    }
    if (action && action.dataset.action === 'test-bgm') {
      if (state.role === 'client' && !state.access.audio) return;
      refs.previewFrame.contentWindow.postMessage({ type: 'demo-test-bgm' }, '*');
      return;
    }
    if (action && action.dataset.action === 'reset-layout') {
      if (state.role === 'client' && !state.access.layout) return;
      currentCfg().layout = deepClone(DEFAULT_CONFIGS[state.genre].layout || {});
      renderCustomPanel();
      renderPreview();
      pushAudit('Layout reset', 'all elements');
      showToast('Layout reset to defaults');
      return;
    }
  });
  refs.buildFile.addEventListener('change', (e) => {
    if (state.role === 'client') return;
    handleUpload(e.target.files && e.target.files[0]);
  });
  refs.heavyToggle.addEventListener('change', (e) => {
    if (state.role === 'client') return;
    currentBuild().heavy = e.target.checked;
    renderBuildPanel();
    renderValidation();
    pushAudit('Heavy assets', e.target.checked ? 'on (+3.2 MB)' : 'off');
    showToast(e.target.checked ? 'Heavy asset simulation on' : 'Heavy asset simulation off');
  });
  refs.networkList.addEventListener('click', (e) => {
    const row = e.target.closest('[data-network]');
    if (row) openNetworkModal(row.dataset.network);
  });
  refs.variantList.addEventListener('click', (e) => {
    const row = e.target.closest('[data-variant]');
    if (row) switchVariant(Number(row.dataset.variant));
  });
  refs.variantChips.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-variant]');
    if (chip) switchVariant(Number(chip.dataset.variant));
  });
  refs.addVariantBtn.addEventListener('click', addVariant);
  refs.reloadBtn.addEventListener('click', () => { renderPreview(); showToast('Preview reloaded'); });
  refs.fullscreenBtn.addEventListener('click', () => {
    saveActiveVariant();
    const html = buildPlayableHTML(state.genre, currentCfg(), 'preview', { mode: 'fullscreen', previewPlatform: state.previewPlatform, layoutEdit: false });
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const win = window.open(url, '_blank');
    if (!win) showToast('Popup blocked — allow popups for fullscreen preview');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
  refs.validateBtn.addEventListener('click', () => {
    renderValidation();
    showToast('Validation complete');
    pushAudit('Validated', `${NETWORKS.length} networks`);
  });
  refs.exportAllBtn.addEventListener('click', exportAll);
  refs.exportsBtn.addEventListener('click', openExportsModal);
  refs.shareBtn.addEventListener('click', async () => {
    syncActiveVersion();
    const url = location.href.split('#')[0] + '#s=' + encodeState();
    try {
      await navigator.clipboard.writeText(url);
      showToast('Share link copied');
    } catch (e) {
      window.prompt('Copy this share link', url);
    }
  });
  refs.resetBtn.addEventListener('click', () => {
    if (state.role === 'client') return;
    if (!confirm('Reset the demo to default builds and variants?')) return;
    history.replaceState(null, '', location.pathname);
    state = defaultState();
    pushAudit('Demo reset', 'default state');
    renderAll();
    showToast('Demo reset');
  });
  refs.modal.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-modal]')) { closeModal(); return; }
    const exp = e.target.closest('[data-action="export-network"]');
    if (exp) exportNetwork(exp.dataset.network);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  window.addEventListener('message', (e) => {
    if (!e.data) return;
    if (e.data.type === 'playable-layout') {
      const element = e.data.element;
      if (!element) return;
      currentCfg().layout = currentCfg().layout || {};
      currentCfg().layout[element] = Object.assign({}, currentCfg().layout[element], {
        x: Math.round(Number(e.data.x) || 50),
        y: Math.round(Number(e.data.y) || 50)
      });
      if (e.data.phase === 'end') {
        renderCustomPanel();
        pushAudit('Layout moved', element);
      }
      return;
    }
    if (e.data.type !== 'playable-event') return;
    state.events.unshift({
      event: e.data.event,
      data: e.data.data || {},
      genre: e.data.genre || state.genre,
      ts: e.data.ts || Date.now()
    });
    state.events = state.events.slice(0, 24);
    renderEventLog();
  });

  refs.previewFrame.addEventListener('load', () => {
    // keep the current mute/audio state after a preview reload
    try { refs.previewFrame.contentWindow.postMessage({ type: 'demo-set-mute', value: false }, '*'); } catch (e) {}
  });
}

init();
