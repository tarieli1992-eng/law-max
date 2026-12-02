"use strict";

(() => {
  const art = document.querySelector(".hearing");
  if (!art) return;
  const video = art.querySelector("video");
  const photo = art.querySelector(".hero-photo");
  const wings = art.querySelector("canvas");
  const ctx = wings.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const connection = navigator.connection;
  const opening = photo.getAttribute("src");
  const hero = art.closest(".hero");
  // The replacement movie records the gaze and the hearing on one timeline.
  // An unmarked movie uses its ordinary playback from frame one.
  const marker = Number(video.dataset.introEnd);
  const introEnd = Number.isFinite(marker) && marker > 0 ? marker : 0;
  const deepLink = Boolean(location.hash && location.hash !== "#top");
  const destination = deepLink && document.getElementById(location.hash.slice(1));
  // A fresh native anchor jump can briefly report the top artwork as visible.
  let awaitingAnchor = Boolean(introEnd && destination && destination.getBoundingClientRect().top > innerHeight);
  let intro = introEnd ? "pending" : "complete";
  let hasPlayed = false;
  let visible = false;
  let finished = false;

  function skipPrelude() {
    if (intro === "complete") return;
    intro = "skipped";
    hero.classList.remove("is-entering");
    hero.classList.add("prelude-bypassed");
    if (video.readyState < 1 || motion.matches || connection?.saveData) return;
    if (Number.isFinite(video.duration) && introEnd < video.duration && video.currentTime < introEnd) {
      video.currentTime = introEnd;
    }
    intro = "complete";
  }

  function updatePrelude() {
    if (intro === "skipped") return skipPrelude();
    if (intro === "complete") return;
    if (video.currentTime >= introEnd || video.ended) {
      intro = "complete";
      hero.classList.remove("is-entering");
    } else if (hasPlayed && visible && !document.hidden && !video.paused && !video.seeking && video.readyState >= 3) {
      hero.classList.add("is-entering");
    }
  }

  if (introEnd) {
    if (deepLink || scrollY > 16 || motion.matches || connection?.saveData) skipPrelude();
    window.addEventListener("hashchange", () => {
      awaitingAnchor = false;
      skipPrelude();
      sync();
    });
    window.addEventListener("scroll", () => { if (scrollY > 16) skipPrelude(); }, { passive: true });
    document.addEventListener("focusin", skipPrelude);
    document.addEventListener("click", event => {
      if (event.target.closest("a, button")) skipPrelude();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") skipPrelude();
    });
    video.addEventListener("loadedmetadata", updatePrelude);
    video.addEventListener("waiting", () => hero.classList.remove("is-entering"));
    video.addEventListener("pause", () => hero.classList.remove("is-entering"));
  }

  // Extend only the two outer pixel columns into the desktop margins.
  // The full-resolution sculpture plays on the native video surface.
  function paintEdges() {
    if (!ctx || art.clientWidth >= innerWidth) return;
    const useMovie = video.classList.contains("is-ready") && video.readyState >= 2;
    const frame = useMovie ? video : photo;
    const w = useMovie ? video.videoWidth : photo.naturalWidth;
    const h = useMovie ? video.videoHeight : photo.naturalHeight;
    if (!w || !h) return;
    ctx.drawImage(frame, 0, 0, 1, h, 0, 0, 1, wings.height);
    ctx.drawImage(frame, w - 1, 0, 1, h, 1, 0, 1, wings.height);
  }

  function poster(src) {
    if (photo.getAttribute("src") !== src) photo.src = src;
  }

  function still() {
    video.classList.remove("is-ready");
    skipPrelude();
    poster(video.dataset.still);
    paintEdges();
  }

  function sync() {
    if (motion.matches || connection?.saveData || video.error) {
      video.pause();
      still();
      return;
    }
    if (finished || video.ended) return;
    if (!visible || document.hidden || awaitingAnchor) {
      video.pause();
      return;
    }
    if (!video.hasAttribute("src")) video.src = video.dataset.src;
    if (!video.currentTime) poster(opening);
    video.play().catch(error => {
      if (error.name !== "AbortError") still();
    });
  }

  video.addEventListener("playing", () => {
    hasPlayed = true;
    video.classList.add("is-ready");
    updatePrelude();
    paintEdges();
  });
  video.addEventListener("timeupdate", () => {
    updatePrelude();
    paintEdges();
  });
  video.addEventListener("ended", () => {
    finished = true;
    updatePrelude();
    // Keep the decoded final frame visible while its matching still loads.
    poster(video.dataset.still);
    paintEdges();
  });
  video.addEventListener("error", still);
  photo.addEventListener("load", paintEdges);
  window.addEventListener("resize", paintEdges);
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  connection?.addEventListener("change", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) awaitingAnchor = false;
    sync();
  }).observe(art);
  paintEdges();
})();
