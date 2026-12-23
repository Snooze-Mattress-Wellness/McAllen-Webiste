/* =====================================================================
   Snooze Mattress – Orion Sleep System brand page
   Two small behaviours, both scoped to .orion-wrapper and attached once
   to the document, so they keep working after client-side navigation:
     1. Temperature picker: each side steps 1°F between 50 and 113.
     2. Video: the poster and play button are replaced by the player on
        the first click, so the video file is not requested before then.
   No dependencies.
   ===================================================================== */
(function () {
  "use strict";
  if (typeof document === "undefined" || window.__orionPage) return;
  window.__orionPage = true;

  var MIN = 50, MAX = 113;
  function word(t) { return t < 68 ? "Cooler" : t > 76 ? "Warmer" : "Neutral"; }

  document.addEventListener("click", function (e) {
    var target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    /* 1. temperature picker */
    var step = target.closest(".orion-wrapper [data-or-step]");
    if (step) {
      var side = step.closest("[data-or-side]");
      var out = side && side.querySelector("[data-or-temp]");
      if (!out) return;
      var t = Math.max(MIN, Math.min(MAX, (parseInt(out.textContent, 10) || 70) + Number(step.getAttribute("data-or-step"))));
      out.textContent = String(t);
      var w = side.querySelector("[data-or-word]");
      if (w) w.textContent = word(t);
      return;
    }

    /* 2. video */
    var play = target.closest(".orion-wrapper .or-play");
    if (play) {
      var box = play.closest("[data-or-video]");
      if (!box) return;
      var poster = box.querySelector("img");
      var video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "auto";
      if (poster) video.poster = poster.currentSrc || poster.src;
      video.src = box.getAttribute("data-or-video");
      video.setAttribute("aria-label", "Orion Sleep System feature overview video");
      box.innerHTML = "";
      box.appendChild(video);
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* the visitor can press play */ });
      video.focus();
    }
  });
})();
