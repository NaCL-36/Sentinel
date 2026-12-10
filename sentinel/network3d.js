(function () {
  'use strict';

  var host = document.getElementById('net3d');
  var canvas = document.getElementById('net3dCanvas');
  if (!host || !canvas || typeof canvas.getContext !== 'function') return;

  var ctx;
  try {
    ctx = canvas.getContext('2d');
    if (!ctx) return;
  } catch (error) {
    console.warn('Sentinel network illustration is unavailable.', error);
    return;
  }

  var root = document.documentElement;
  var help = document.getElementById('net3dHelp');
  var tip = document.getElementById('net3dTip');
  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var themePreference = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var width = 0;
  var height = 0;
  var pixelRatio = 1;
  var rotateX = -0.18;
  var rotateY = 0.28;
  var zoom = 1;
  var dragging = null;
  var frameId = 0;
  var previousTime = 0;
  var projected = [];
  var colors = readColors();
  var labels = [
    { key: 'n', en: 'Normal traffic', ar: 'حركة طبيعية' },
    { key: 'g', en: 'Generic attack', ar: 'هجوم عام (Generic)' },
    { key: 'e', en: 'Exploits attack', ar: 'استغلال ثغرات (Exploits)' },
    { key: 'f', en: 'Fuzzers attack', ar: 'هجوم Fuzzers' },
    { key: 'd', en: 'DoS attack', ar: 'حجب الخدمة (DoS)' },
    { key: 'r', en: 'Reconnaissance', ar: 'استطلاع (Reconnaissance)' },
    { key: 'a', en: 'Analysis attack', ar: 'تحليل (Analysis)' },
    { key: 'b', en: 'Backdoor attack', ar: 'باب خلفي (Backdoor)' },
    { key: 's', en: 'Shellcode attack', ar: 'هجوم Shellcode' },
    { key: 'w', en: 'Worms attack', ar: 'ديدان الشبكة (Worms)' }
  ];
  var nodes = makeNodes(76);
  var edges = makeEdges(nodes);

  function readColors() {
    var style = window.getComputedStyle(root);
    return [
      style.getPropertyValue('--cn').trim() || '#4E6B3E',
      style.getPropertyValue('--cg').trim() || '#9A3B26',
      style.getPropertyValue('--ce').trim() || '#B45309',
      style.getPropertyValue('--cf').trim() || '#8A5F12',
      style.getPropertyValue('--cd').trim() || '#B8422C',
      style.getPropertyValue('--cr').trim() || '#3F5D70',
      style.getPropertyValue('--ca').trim() || '#7A4668',
      style.getPropertyValue('--cb').trim() || '#4B4E8C',
      style.getPropertyValue('--cs').trim() || '#2E6F6D',
      style.getPropertyValue('--cw').trim() || '#7C5841'
    ];
  }

  function makeNodes(count) {
    var result = [];
    for (var i = 0; i < count; i++) {
      var sample = Math.random();
      var type = sample < 0.36 ? 0 : sample < 0.59 ? 1 : sample < 0.76 ? 2 : sample < 0.86 ? 3 : sample < 0.92 ? 4 : sample < 0.96 ? 5 : sample < 0.975 ? 6 : sample < 0.985 ? 7 : sample < 0.995 ? 8 : 9;
      result.push({
        x: (Math.random() - 0.5) * 2.5,
        y: (Math.random() - 0.5) * 1.9,
        z: (Math.random() - 0.5) * 2.4,
        type: type,
        phase: Math.random() * Math.PI * 2
      });
    }
    return result;
  }

  function makeEdges(points) {
    var result = [];
    for (var i = 0; i < points.length; i++) {
      for (var j = i + 1; j < points.length; j++) {
        var dx = points[i].x - points[j].x;
        var dy = points[i].y - points[j].y;
        var dz = points[i].z - points[j].z;
        var distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (distance < 0.76 && result.length < 430) result.push({ from: i, to: j, strength: 1 - distance / 0.76 });
      }
    }
    return result;
  }

  function motionEnabled() {
    if (root.dataset.motion === 'off') return false;
    if (root.dataset.motion === 'on') return true;
    return !reduced.matches;
  }

  function isVisible() {
    var home = document.getElementById('home');
    return !document.hidden && !!home && home.classList.contains('on');
  }

  function updateHelp() {
    var arabic = root.lang === 'ar';
    canvas.setAttribute('aria-label', arabic
      ? 'رسم ثلاثي الأبعاد لحركة شبكة توضيحية. اسحب للتدوير واستخدم عجلة الفأرة للتكبير أو الأسهم للتدوير.'
      : '3D illustrative network traffic. Drag to rotate, scroll to zoom, or use the arrow keys.');
    if (help) help.textContent = arabic
      ? 'اسحب للتدوير · مرّر للتكبير · مرّر على العقد للتفاصيل'
      : 'Drag to rotate · Scroll to zoom · Hover nodes for details';
  }

  function refreshColors() {
    colors = readColors();
    draw();
  }

  function resize() {
    var rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    draw();
  }

  function project(node) {
    var cy = Math.cos(rotateY);
    var sy = Math.sin(rotateY);
    var cx = Math.cos(rotateX);
    var sx = Math.sin(rotateX);
    var x = node.x * cy - node.z * sy;
    var z = node.x * sy + node.z * cy;
    var y = node.y * cx - z * sx;
    z = node.y * sx + z * cx;
    var depth = 3.65 - z;
    var scale = Math.min(width, height) * 1.18 * zoom / depth;
    return {
      x: width * 0.5 + x * scale,
      y: height * 0.5 + y * scale,
      depth: depth,
      radius: Math.max(2.2, Math.min(6.4, 4.1 * 3.65 / depth * zoom)),
      type: node.type
    };
  }

  function draw() {
    if (!width || !height) return;
    try {
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      projected = nodes.map(project);

      ctx.lineWidth = 0.8;
      for (var i = 0; i < edges.length; i++) {
        var edge = edges[i];
        var a = projected[edge.from];
        var b = projected[edge.to];
        if (a.x < -12 && b.x < -12 || a.x > width + 12 && b.x > width + 12 || a.y < -12 && b.y < -12 || a.y > height + 12 && b.y > height + 12) continue;
        ctx.globalAlpha = Math.max(0.035, Math.min(0.22, edge.strength * (1.05 - (a.depth + b.depth) / 10)));
        ctx.strokeStyle = colors[(nodes[edge.from].type + nodes[edge.to].type) % colors.length];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      var order = projected.map(function (point, index) { return { point: point, index: index }; });
      order.sort(function (a, b) { return b.point.depth - a.point.depth; });
      for (var j = 0; j < order.length; j++) {
        var item = order[j];
        var point = item.point;
        var node = nodes[item.index];
        var alpha = Math.max(0.38, Math.min(0.94, 1.12 - point.depth / 8));
        ctx.globalAlpha = alpha * 0.17;
        ctx.fillStyle = colors[node.type];
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.radius * 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, alpha + 0.12);
        ctx.strokeStyle = colors[node.type];
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.radius + 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } catch (error) {
      stop();
      console.warn('Sentinel network illustration stopped safely.', error);
    }
  }

  function stop() {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    previousTime = 0;
  }

  function animate(time) {
    if (!isVisible() || !motionEnabled()) {
      frameId = 0;
      draw();
      return;
    }
    if (previousTime) {
      var elapsed = Math.min(40, time - previousTime);
      rotateY += elapsed * 0.00013;
      rotateX += Math.sin(time * 0.0002) * 0.000012;
    }
    previousTime = time;
    draw();
    frameId = window.requestAnimationFrame(animate);
  }

  function start() {
    draw();
    if (frameId || !isVisible() || !motionEnabled()) return;
    previousTime = 0;
    frameId = window.requestAnimationFrame(animate);
  }

  function showTip(event) {
    if (!tip || dragging || !projected.length) return;
    var rect = host.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    var nearest = null;
    var minDistance = 13;
    for (var i = 0; i < projected.length; i++) {
      var dx = projected[i].x - x;
      var dy = projected[i].y - y;
      var distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = projected[i];
      }
    }
    if (!nearest) {
      tip.hidden = true;
      return;
    }
    var entry = labels[nearest.type];
    tip.textContent = (root.lang === 'ar' ? entry.ar : entry.en) + ' · illustrative';
    tip.style.left = Math.max(8, Math.min(width - 145, x + 12)) + 'px';
    tip.style.top = Math.max(8, Math.min(height - 34, y + 12)) + 'px';
    tip.hidden = false;
  }

  canvas.addEventListener('pointerdown', function (event) {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = { x: event.clientX, y: event.clientY };
    tip && (tip.hidden = true);
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', function (event) {
    if (dragging) {
      var dx = event.clientX - dragging.x;
      var dy = event.clientY - dragging.y;
      rotateY += dx * 0.008;
      rotateX = Math.max(-1.1, Math.min(1.1, rotateX + dy * 0.008));
      dragging.x = event.clientX;
      dragging.y = event.clientY;
      draw();
    } else {
      showTip(event);
    }
  });

  function endDrag(event) {
    dragging = null;
    if (canvas.releasePointerCapture && event && canvas.hasPointerCapture && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', function () { if (!dragging && tip) tip.hidden = true; });
  canvas.addEventListener('wheel', function (event) {
    event.preventDefault();
    zoom = Math.max(0.72, Math.min(1.7, zoom * (event.deltaY < 0 ? 1.08 : 0.92)));
    draw();
  }, { passive: false });
  canvas.addEventListener('keydown', function (event) {
    var changed = true;
    if (event.key === 'ArrowLeft') rotateY -= 0.12;
    else if (event.key === 'ArrowRight') rotateY += 0.12;
    else if (event.key === 'ArrowUp') rotateX = Math.max(-1.1, rotateX - 0.12);
    else if (event.key === 'ArrowDown') rotateX = Math.min(1.1, rotateX + 0.12);
    else if (event.key === '+' || event.key === '=') zoom = Math.min(1.7, zoom * 1.08);
    else if (event.key === '-') zoom = Math.max(0.72, zoom * 0.92);
    else if (event.key === 'Home') { rotateX = -0.18; rotateY = 0.28; zoom = 1; }
    else changed = false;
    if (changed) { event.preventDefault(); draw(); }
  });

  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', function () {
    stop();
    window.setTimeout(start, 320);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });
  if (window.MutationObserver) {
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].attributeName === 'lang') updateHelp();
        if (records[i].attributeName === 'data-theme') refreshColors();
        if (records[i].attributeName === 'data-motion') {
          if (motionEnabled()) start();
          else { stop(); draw(); }
        }
      }
    }).observe(root, { attributes: true, attributeFilter: ['data-motion', 'data-theme', 'lang'] });
  }
  if (themePreference && themePreference.addEventListener) themePreference.addEventListener('change', refreshColors);
  else if (themePreference && themePreference.addListener) themePreference.addListener(refreshColors);
  if (reduced.addEventListener) reduced.addEventListener('change', function () { if (motionEnabled()) start(); else { stop(); draw(); } });
  else if (reduced.addListener) reduced.addListener(function () { if (motionEnabled()) start(); else { stop(); draw(); } });

  updateHelp();
  resize();
  start();
})();
