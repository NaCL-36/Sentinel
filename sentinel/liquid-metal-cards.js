/*
 * Lightweight glass-rim adaptation of the Liquid Metal Button visual by johuniq.
 * The original React/WebGL button is MIT-licensed and uses @paper-design/shaders;
 * this static HTML version recreates its moving metallic rim without a shader
 * context per card. https://jolyui.dev/docs/components/buttons/liquid-metal-button
 */
(function () {
  'use strict';
  // Apply the glass-metal rim only to the first four product views:
  // Overview, Problems, and Dataset (Welcome has no cards).
  var selector = '#home .deal-card,#problems .arc-item,#datasetScrollCard,#datasetScrollCard .dataset-breakdown,#datasetScrollCard .dataset-metrics>div';
  var cards = document.querySelectorAll(selector);
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  cards.forEach(function (card) {
    card.classList.add('metal-card', 'liquid-glass-card');
    if (!finePointer) return;
    card.addEventListener('pointermove', function (event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--metal-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
      card.style.setProperty('--metal-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
      card.classList.add('metal-active');
    }, { passive: true });
    card.addEventListener('pointerleave', function () { card.classList.remove('metal-active'); });
  });
})();
