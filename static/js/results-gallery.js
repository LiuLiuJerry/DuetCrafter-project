(() => {
  "use strict";
  const gallery = document.querySelector(".results-gallery");
  const viewport = gallery.querySelector(".gallery-viewport");
  const track = gallery.querySelector(".gallery-track");
  const cards = [...gallery.querySelectorAll(".render-card")];
  const previous = gallery.querySelector(".gallery-prev");
  const next = gallery.querySelector(".gallery-next");
  const rotationToggle = gallery.querySelector(".rotation-toggle");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let rotationPaused = motion.matches;
  let page = 0;
  let perPage = 2;

  // Each video packs matching part/textured frames side by side. One decoder
  // keeps both appearances exactly synchronized throughout the rotation.
  const states = cards.map(card => {
    const slider = card.querySelector(".render-compare");
    const video = card.querySelector("video");
    const canvas = card.querySelector("canvas");
    const context = canvas.getContext("2d");
    const state = { card, slider, video, canvas, context, split: .5, visible: false, onPage: false, frame: null };
    function draw() {
      if (video.readyState < 2 || !video.videoWidth) return;
      const width = video.videoWidth / 2;
      const height = video.videoHeight;
      const cut = width * state.split;
      context.drawImage(video, 0, 0, width, height, 0, 0, 480, 480);
      if (cut < width) context.drawImage(video, width + cut, 0, width - cut, height, state.split * 480, 0, (1 - state.split) * 480, 480);
    }
    function frame() {
      state.frame = null;
      draw();
      if (!video.paused && state.visible && state.onPage) scheduleFrame();
    }
    function scheduleFrame() {
      if (state.frame !== null) return;
      state.frame = video.requestVideoFrameCallback ? video.requestVideoFrameCallback(frame) : requestAnimationFrame(frame);
    }
    function setSplit(value) {
      state.split = Math.max(0, Math.min(1, value));
      const percent = Math.round(state.split * 100);
      slider.style.setProperty("--split", `${state.split * 100}%`);
      slider.setAttribute("aria-valuenow", String(percent));
      slider.setAttribute("aria-valuetext", `${percent}% part render, ${100 - percent}% textured render`);
      draw();
    }
    function pointer(event) {
      const bounds = slider.getBoundingClientRect();
      setSplit((event.clientX - bounds.left) / bounds.width);
    }
    slider.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      slider.focus({ preventScroll: true });
      slider.setPointerCapture(event.pointerId);
      pointer(event);
    });
    slider.addEventListener("pointermove", event => {
      if (slider.hasPointerCapture(event.pointerId)) pointer(event);
    });
    slider.addEventListener("pointerup", event => {
      if (slider.hasPointerCapture(event.pointerId)) slider.releasePointerCapture(event.pointerId);
    });
    slider.addEventListener("keydown", event => {
      let value;
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") value = state.split - .05;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") value = state.split + .05;
      if (event.key === "Home") value = 0;
      if (event.key === "End") value = 1;
      if (value !== undefined) {
        event.preventDefault();
        setSplit(value);
      }
    });
    video.addEventListener("loadeddata", draw);
    video.addEventListener("seeked", draw);
    video.addEventListener("play", scheduleFrame);
    video.addEventListener("pause", () => {
      if (state.frame === null) return;
      if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(state.frame);
      else cancelAnimationFrame(state.frame);
      state.frame = null;
    });
    return state;
  });

  function updatePlayback(state) {
    const { video } = state;
    if (state.visible && state.onPage) {
      if (!video.hasAttribute("src")) {
        video.muted = true;
        video.src = video.dataset.src;
        video.preload = "auto";
        video.load();
      }
      if (!rotationPaused && !document.hidden) {
        video.play().then(() => {
          if (!state.visible || !state.onPage || rotationPaused || document.hidden) video.pause();
        }).catch(() => {});
        return;
      }
    }
    video.pause();
  }
  function updatePage() {
    const oldFirst = page * perPage;
    const count = Number(getComputedStyle(gallery).getPropertyValue("--gallery-count"));
    if (count !== perPage) page = Math.floor(oldFirst / count);
    perPage = count;
    page = Math.max(0, Math.min(page, Math.ceil(cards.length / perPage) - 1));
    const start = page * perPage;
    const gap = parseFloat(getComputedStyle(track).gap);
    track.style.transform = `translateX(-${start * (cards[0].getBoundingClientRect().width + gap)}px)`;
    previous.disabled = page === 0;
    next.disabled = page >= Math.ceil(cards.length / perPage) - 1;
    gallery.querySelector(".gallery-position").textContent = `Showing ${start + 1}–${Math.min(start + perPage, cards.length)} of ${cards.length}`;
    states.forEach((state, index) => {
      state.onPage = index >= start && index < start + perPage;
      state.card.inert = !state.onPage;
      state.card.setAttribute("aria-hidden", String(!state.onPage));
      updatePlayback(state);
    });
  }
  previous.addEventListener("click", () => { page--; updatePage(); });
  next.addEventListener("click", () => { page++; updatePage(); });
  function updateToggle() {
    rotationToggle.textContent = rotationPaused ? "Play rotation" : "Pause rotation";
    rotationToggle.setAttribute("aria-pressed", String(!rotationPaused));
    states.forEach(updatePlayback);
  }
  rotationToggle.addEventListener("click", () => {
    rotationPaused = !rotationPaused;
    updateToggle();
  });
  motion.addEventListener("change", () => {
    rotationPaused = motion.matches;
    updateToggle();
  });
  document.addEventListener("visibilitychange", () => states.forEach(updatePlayback));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const state = states[cards.indexOf(entry.target)];
      state.visible = entry.isIntersecting;
      updatePlayback(state);
    }
  }, { threshold: .1 });
  states.forEach(state => observer.observe(state.card));
  new ResizeObserver(updatePage).observe(viewport);
  updatePage();
  updateToggle();
})();
