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
  let visible = false;
  let finished = false;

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
    if (!visible || document.hidden) {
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
    video.classList.add("is-ready");
    paintEdges();
  });
  video.addEventListener("timeupdate", paintEdges);
  video.addEventListener("ended", () => {
    finished = true;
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
    sync();
  }).observe(art);
  paintEdges();
})();
