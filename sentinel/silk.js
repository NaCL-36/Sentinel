(function () {
  'use strict';

  var canvas = document.getElementById('silkCanvas');
  var stage = canvas && canvas.closest('.stage');
  var home = document.getElementById('home');
  var root = document.documentElement;
  if (!canvas || !stage || !home) return;

  var gl;
  try {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
  } catch (error) {
    return;
  }
  if (!gl) return;

  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var themePreference = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var pointer = [0, 0];
  var pointerPresent = false;
  var width = 1;
  var height = 1;
  var ratio = 1;
  var frame = 0;
  var running = false;
  var inView = true;
  var program;
  var uniforms = {};
  var buffer;

  function compile(type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      var message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(message || 'Silk shader compilation failed.');
    }
    return shader;
  }

  function colorToRgb(value) {
    var match = value.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i);
    if (match) {
      var hex = match[1];
      if (hex.length === 3) hex = hex.replace(/(.)/g, '$1$1');
      return [0, 2, 4].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; });
    }
    var rgb = value.match(/[\d.]+/g);
    return rgb && rgb.length >= 3 ? rgb.slice(0, 3).map(function (n) { return Number(n) / 255; }) : [0.2, 0.15, 0.12];
  }

  function updatePalette() {
    var style = getComputedStyle(root);
    var palette = [
      colorToRgb(style.getPropertyValue('--bg')),
      colorToRgb(style.getPropertyValue('--surf')),
      colorToRgb(style.getPropertyValue('--br2')),
      colorToRgb(style.getPropertyValue('--br'))
    ];
    var packed = new Float32Array(24);
    palette.forEach(function (color, index) { packed.set(color, index * 3); });
    gl.useProgram(program);
    gl.uniform3fv(uniforms.colors, packed);
    draw(0);
  }

  function resize() {
    var rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    ratio = Math.min(window.devicePixelRatio || 1, 1.25);
    width = Math.round(rect.width * ratio);
    height = Math.round(rect.height * ratio);
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    gl.viewport(0, 0, width, height);
    draw(0);
  }

  function draw(milliseconds) {
    if (!program || !width || !height) return;
    gl.useProgram(program);
    gl.uniform4f(uniforms.scene, width, height, milliseconds * 0.00018, 4);
    gl.uniform4f(uniforms.space, 0.08, -0.07, pointer[0], pointer[1]);
    gl.uniform4f(uniforms.cursor, pointerPresent && !reduced.matches ? 1 : 0, 2, 0.65, 0.46);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function animate(milliseconds) {
    frame = 0;
    draw(milliseconds);
    if (running) frame = requestAnimationFrame(animate);
  }

  function motionAllowed() {
    if (root.dataset.motion === 'off') return false;
    if (root.dataset.motion === 'on') return true;
    return !reduced.matches;
  }

  function syncMotion() {
    var shouldRun = motionAllowed() && inView && !document.hidden && home.classList.contains('on');
    if (shouldRun && !running) {
      running = true;
      frame = requestAnimationFrame(animate);
    } else if (!shouldRun && running) {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      pointerPresent = false;
      draw(0);
    }
  }

  function initialize(fragment) {
    var vertex = [
      'attribute vec2 a_position;',
      'void main(){gl_Position=vec4(a_position,0.0,1.0);}'
    ].join('\n');
    var vertexShader = compile(gl.VERTEX_SHADER, vertex);
    var fragmentShader = compile(gl.FRAGMENT_SHADER, fragment);
    program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Silk shader link failed.');

    gl.useProgram(program);
    var locations = ['u_colors[0]', 'u_scene', 'u_shape', 'u_surface', 'u_finish', 'u_transform', 'u_space', 'u_cursor'];
    var keys = ['colors', 'scene', 'shape', 'surface', 'finish', 'transform', 'space', 'cursor'];
    locations.forEach(function (name, index) { uniforms[keys[index]] = gl.getUniformLocation(program, name); });
    gl.uniform4f(uniforms.shape, 1.38, 0.43, 0.80, 0.02);
    gl.uniform4f(uniforms.surface, 1.57, 0.96, 0.00, 1.00);
    gl.uniform4f(uniforms.finish, 0.00, 0.28, 0.00, 0.00);
    gl.uniform4f(uniforms.transform, 5293.0, 5.25, 0.01, 0.0);

    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    updatePalette();
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
    else window.addEventListener('resize', resize);
    stage.addEventListener('pointermove', function (event) {
      if (!motionAllowed()) return;
      var rect = stage.getBoundingClientRect();
      pointer[0] = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer[1] = 1 - ((event.clientY - rect.top) / rect.height) * 2;
      pointerPresent = true;
      if (!running) draw(0);
    });
    stage.addEventListener('pointerleave', function () { pointerPresent = false; if (!running) draw(0); });
    document.addEventListener('visibilitychange', syncMotion);
    new MutationObserver(function () { updatePalette(); syncMotion(); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
    new MutationObserver(syncMotion).observe(home, { attributes: true, attributeFilter: ['class'] });
    if (reduced.addEventListener) reduced.addEventListener('change', syncMotion);
    else if (reduced.addListener) reduced.addListener(syncMotion);
    if (themePreference && themePreference.addEventListener) themePreference.addEventListener('change', updatePalette);
    else if (themePreference && themePreference.addListener) themePreference.addListener(updatePalette);
    syncMotion();
  }

  fetch(new URL('silk.frag', document.currentScript.src))
    .then(function (response) { if (!response.ok) throw new Error('Silk shader file could not be loaded.'); return response.text(); })
    .then(initialize)
    .catch(function (error) { console.warn('Sentinel Silk background unavailable; using the original scene.', error); });
})();
