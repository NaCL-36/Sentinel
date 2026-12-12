/*
 * Wave Mesh background, adapted from ham7a311/Vitrine.
 * Original React component: https://github.com/ham7a311/Vitrine
 * Copyright (c) 2026 Hamza Al-Bulushi — MIT License.
 * This vanilla Canvas version keeps the perspective field, pointer hill,
 * click rings, crest accents, reduced-motion handling, and visibility pause.
 */
(function () {
  'use strict';

  var canvas = document.getElementById('waveMesh');
  if (!canvas) return;
  var ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  var root = document.documentElement;
  // Keep the mesh low in the frame so its horizon does not read as a bar
  // crossing the middle of every section.
  var CAM = 0.46, NEAR = 0.35, FAR = 3.4;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var themePreference = matchMedia('(prefers-color-scheme: dark)');
  var W = 0, H = 0, cols = 0, rows = 0, f = 0, hz = 0, dpr = 1;
  var raf = 0, visible = true, last = 0, t0 = performance.now();
  var bg = '#090A0C', dot = '240,241,242', accent = '137,143,150';
  var ptr = { x: 0, z: 1.4, s: 0, tx: 0, tz: 1.4, ts: 0 };
  var rings = [];

  function rgb(hex) {
    var h = hex.trim().replace('#', '');
    if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
    var n = parseInt(h, 16);
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }

  function readTheme() {
    var s = getComputedStyle(root);
    bg = s.getPropertyValue('--bg').trim() || '#090A0C';
    dot = rgb(s.getPropertyValue('--ink').trim() || '#F0F1F2');
    // Use the brighter neutral accent for the luminous crests while keeping
    // the mesh monochrome in both themes.
    accent = rgb(s.getPropertyValue('--br').trim() || '#D4D4D4');
    canvas.style.backgroundColor = 'transparent';
    render(reduced.matches || root.dataset.motion === 'off' ? 3 : (performance.now() - t0) / 1000);
  }

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    if (w === W && h === H) return;
    W = w; H = h;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    f = Math.max(W, H * 1.2) * 0.55;
    hz = H * 0.52;
    cols = Math.round(Math.min(150, Math.max(56, W / 9)));
    rows = Math.round(Math.min(90, Math.max(48, H / 9.5)));
  }

  function heightAt(x, z, t) {
    var y = 0.085 * Math.sin(x * 2.2 + t * 0.7)
      + 0.07 * Math.sin(z * 2.9 - t * 0.9 + x * 0.8)
      + 0.03 * Math.sin((x + z) * 6.1 + t * 1.6);
    if (ptr.s > 0.01) {
      var d2 = (x - ptr.x) ** 2 + (z - ptr.z) ** 2;
      y += 0.24 * ptr.s * Math.exp(-d2 / 0.07);
    }
    for (var r = 0; r < rings.length; r++) {
      var age = t - rings[r].t;
      var d = Math.hypot(x - rings[r].x, z - rings[r].z);
      var front = age * 1.15;
      y += 0.2 * Math.exp(-((d - front) ** 2) / 0.014) * Math.exp(-age * 0.75);
    }
    return y;
  }

  function render(t) {
    if (!W || !H) resize();
    ctx.clearRect(0, 0, W, H);
    ptr.x += (ptr.tx - ptr.x) * 0.1;
    ptr.z += (ptr.tz - ptr.z) * 0.1;
    ptr.s += (ptr.ts - ptr.s) * 0.06;
    while (rings.length && t - rings[0].t > 5) rings.shift();

    var half = (W / 2 / f) * FAR * 1.05;
    var crests = [];
    for (var j = 0; j < rows; j++) {
      var z = FAR * Math.pow(NEAR / FAR, j / (rows - 1));
      var fog = Math.pow(1 - (z - NEAR) / (FAR - NEAR), 1.25);
      var size = Math.max(0.8, Math.min(3.2, 2.3 / z));
      ctx.fillStyle = 'rgba(' + dot + ',' + (0.10 + fog * 0.72).toFixed(3) + ')';
      for (var i = 0; i < cols; i++) {
        var x = -half + (i / (cols - 1)) * half * 2;
        var y = heightAt(x, z, t);
        var sx = W / 2 + (x / z) * f;
        if (sx < -4 || sx > W + 4) continue;
        var sy = hz + ((CAM - y) / z) * f;
        if (y > 0.12) { crests.push(sx, sy, size, fog); continue; }
        ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
      }
    }
    for (var k = 0; k < crests.length; k += 4) {
      ctx.fillStyle = 'rgba(' + accent + ',' + (0.24 + crests[k + 3] * 0.68).toFixed(3) + ')';
      var crestSize = crests[k + 2] * 1.12;
      ctx.fillRect(crests[k] - crestSize / 2, crests[k + 1] - crestSize / 2, crestSize, crestSize);
    }
  }

  function motionAllowed() {
    if (root.dataset.motion === 'off') return false;
    if (root.dataset.motion === 'on') return true;
    return !reduced.matches;
  }

  function loop(ms) {
    if (!visible || document.hidden || !motionAllowed()) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    if (ms - last < 30) return;
    last = ms;
    resize();
    render((performance.now() - t0) / 1000);
  }

  function wake() {
    if (motionAllowed() && visible && !document.hidden && !raf) raf = requestAnimationFrame(loop);
    else if (!motionAllowed() && raf) { cancelAnimationFrame(raf); raf = 0; render(3); }
  }

  function ground(e) {
    var sx = e.clientX, sy = e.clientY;
    if (sx < 0 || sy < 0 || sx > W || sy > H || sy <= hz + 4) return null;
    var z = Math.min(FAR, Math.max(NEAR, (CAM * f) / (sy - hz)));
    return { x: ((sx - W / 2) * z) / f, z: z };
  }

  function onMove(e) {
    if (!motionAllowed()) return;
    var g = ground(e);
    if (g) {
      ptr.tx = g.x; ptr.tz = g.z;
      if (ptr.s < 0.05) { ptr.x = g.x; ptr.z = g.z; }
    }
    ptr.ts = g ? 1 : 0;
  }

  function onDown(e) {
    if (!motionAllowed()) return;
    var g = ground(e);
    if (g) { rings.push({ x: g.x, z: g.z, t: (performance.now() - t0) / 1000 }); if (rings.length > 8) rings.shift(); }
  }

  resize();
  readTheme();
  render(3);
  var io = new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; wake(); });
  io.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('resize', function () { resize(); render(3); });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  new MutationObserver(function () { readTheme(); wake(); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  if (reduced.addEventListener) reduced.addEventListener('change', wake);
  if (themePreference.addEventListener) themePreference.addEventListener('change', readTheme);
  wake();
})();
