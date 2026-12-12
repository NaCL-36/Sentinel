(function () {
  "use strict";

  var footer = document.getElementById("motionFooter");
  var foreground = document.getElementById("main");
  if (!footer || !foreground) return;

  var root = document.documentElement;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var allowed = function () {
    return root.dataset.motion === "on" || (!reducedMotion.matches && root.dataset.motion !== "off");
  };
  var curtain = footer.querySelector(".footer-curtain");
  var content = footer.querySelector(".footer-content");
  var marquee = footer.querySelector(".footer-marquee-track");

  // Recreate the reference's curtain reveal: the content stack stays above a
  // sticky footer, and its last scroll length drives the reveal progress.
  if (allowed() && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    footer.classList.add("gsap-active");
    footer.inert = true;
    window.gsap.set(curtain, { clipPath: "inset(100% 0% 0%)" });
    window.gsap.set(content, { autoAlpha: 0, y: 28 });
    window.gsap.timeline({
      scrollTrigger: {
        trigger: foreground,
        start: "bottom bottom",
        end: "bottom top",
        scrub: 0.9,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          footer.inert = self.progress < 0.68;
        }
      }
    })
      .to(curtain, { clipPath: "inset(0% 0% 0%)", ease: "none" }, 0)
      .to(content, { autoAlpha: 1, y: 0, ease: "none" }, 0.3)
      .fromTo(marquee, { xPercent: 3 }, { xPercent: -3, ease: "none" }, 0);
    window.addEventListener("load", function () { window.ScrollTrigger.refresh(); }, { once: true });
  } else if (!allowed()) {
    footer.classList.add("is-revealed");
    footer.inert = false;
  } else if ("IntersectionObserver" in window) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          footer.classList.add("is-revealed");
          footer.inert = false;
          reveal.disconnect();
        }
      });
    }, { threshold: 0.12 });
    footer.inert = true;
    reveal.observe(footer);
  } else {
    footer.classList.add("is-revealed");
    footer.inert = false;
  }

  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  footer.querySelectorAll(".magnetic-button").forEach(function (button) {
    button.addEventListener("pointermove", function (event) {
      if (!allowed()) return;
      var rect = button.getBoundingClientRect();
      var x = (event.clientX - rect.left - rect.width / 2) * 0.12;
      var y = (event.clientY - rect.top - rect.height / 2) * 0.16;
      button.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    });
    button.addEventListener("pointerleave", function () { button.style.transform = ""; });
  });
}());
