/* Scroll-linked 3D arrival, isolated to the Dataset section. */
(function () {
  'use strict';

  var section = document.getElementById('dataset');
  var card = document.getElementById('datasetScrollCard');
  var heading = section && section.querySelector('.dataset-scroll-copy');
  var cue = section && section.querySelector('.dataset-scroll-cue');
  if (!section || !card) return;

  var root = document.documentElement;
  var queued = false;
  var clamp = function (value, min, max) { return Math.max(min, Math.min(max, value)); };

  function update() {
    queued = false;
    var progress = clamp((window.innerHeight * 0.92 - section.getBoundingClientRect().top) / (window.innerHeight * 0.92), 0, 1);
    if (root.dataset.motion === 'off') progress = 1;

    var remaining = 1 - progress;
    card.style.transform = 'translate3d(-50%, ' + (remaining * 38).toFixed(1) + 'px, 0) rotateX(' + (remaining * 18).toFixed(2) + 'deg) scale(' + (0.87 + progress * 0.13).toFixed(3) + ')';
    card.style.opacity = (0.72 + progress * 0.28).toFixed(3);
    if (heading) {
      heading.style.transform = 'translate3d(0, ' + (remaining * 12).toFixed(1) + 'px, 0)';
      heading.style.opacity = (0.86 + progress * 0.14).toFixed(3);
    }
    if (cue) {
      cue.style.opacity = remaining.toFixed(3);
      cue.style.transform = 'translate3d(0, ' + (remaining * 5).toFixed(1) + 'px, 0)';
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  update();
}());
