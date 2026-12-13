import { LiquidEngine, hexToRgb } from './liquid-engine.js';

const stage = document.getElementById('sculptureStage');
const canvas = document.getElementById('liquidSculpture');
const image = document.getElementById('sculptureImage');
if (!stage || !canvas || !image) throw new Error('Liquid sculpture stage is incomplete.');

let engine;
let disposed = false;
let inView = false;
let motionOff = document.documentElement.dataset.motion === 'off';

function fail() {
  stage.dataset.gl = 'off';
  engine?.destroy();
  engine = null;
}

function fitImage() {
  if (!engine || !image.naturalWidth || !image.naturalHeight) return;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const aspect = image.naturalWidth / image.naturalHeight;
  let drawHeight = height * 0.98;
  let drawWidth = drawHeight * aspect;
  if (drawWidth > width) {
    drawWidth = width;
    drawHeight = drawWidth / aspect;
  }
  engine.resize(width, height, {
    x: (width - drawWidth) / 2,
    y: (height - drawHeight) / 2,
    w: drawWidth,
    h: drawHeight
  });
}

function start() {
  if (engine || disposed || !image.complete || !image.naturalWidth) return;
  try {
    engine = new LiquidEngine(canvas, {
      interactive: true,
      strength: 1,
      radius: 220,
      density: 1,
      dotSize: 1,
      spread: 1,
      turbulence: 1,
      liquid: 1,
      streaks: true,
      restStyle: 'image',
      returnSpeed: 1,
      ambient: false,
      ambientIntensity: 1,
      speed: 1,
      intro: false,
      reducedMotion: motionOff,
      // Keep the engine's canvas tone aligned with the warm beige hero.
      bg: hexToRgb('#e4d8c6', [0.894, 0.847, 0.776]),
      imgBg: null
    }, fail);

    engine.onFirstFrame = () => {
      if (!disposed && engine && stage.dataset.gl !== 'off') stage.dataset.gl = 'on';
    };
    engine.setImage(image);
    fitImage();
    engine.setVisible(inView && !document.hidden);
  } catch (error) {
    console.error('Sentinel liquid sculpture could not start:', error);
    fail();
  }
}

function sendPointer(type) {
  return (event) => {
    if (!engine || motionOff) return;
    const touch = event.pointerType === 'touch';
    if (type === 'move' && touch && event.buttons === 0 && event.pressure === 0) return;
    const bounds = stage.getBoundingClientRect();
    engine.pointer(type, event.clientX - bounds.left, event.clientY - bounds.top, touch);
  };
}

const pointerHandlers = {
  pointermove: sendPointer('move'),
  pointerdown: sendPointer('down'),
  pointerup: sendPointer('up'),
  pointercancel: sendPointer('up'),
  pointerleave: sendPointer('leave')
};
Object.entries(pointerHandlers).forEach(([name, handler]) => {
  stage.addEventListener(name, handler, { passive: true });
});

const resizeObserver = new ResizeObserver(fitImage);
resizeObserver.observe(stage);
const visibilityObserver = new IntersectionObserver((entries) => {
  inView = entries.some((entry) => entry.isIntersecting);
  if (engine) engine.setVisible(inView && !document.hidden);
  else if (inView) start();
}, { rootMargin: '100px 0px' });
visibilityObserver.observe(stage);

document.addEventListener('visibilitychange', () => {
  if (engine) engine.setVisible(inView && !document.hidden);
});

const motionObserver = new MutationObserver(() => {
  motionOff = document.documentElement.dataset.motion === 'off';
  if (engine) engine.setOptions({ reducedMotion: motionOff || reducedMotion.matches });
});
motionObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-motion']
});

image.addEventListener('load', start, { once: true });
image.addEventListener('error', fail, { once: true });
if (image.complete && image.naturalWidth) start();

window.addEventListener('pagehide', () => {
  disposed = true;
  resizeObserver.disconnect();
  visibilityObserver.disconnect();
  motionObserver.disconnect();
  Object.entries(pointerHandlers).forEach(([name, handler]) => {
    stage.removeEventListener(name, handler);
  });
  engine?.destroy();
  engine = null;
});
