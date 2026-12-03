"use strict";

const citationButton = document.querySelector('.copy-bibtex');
if (citationButton) citationButton.addEventListener('click', async () => {
  const code = document.getElementById('bibtex-code');
  const feedback = document.querySelector('.citation-feedback');
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(code.textContent);
    feedback.textContent = 'Copied!';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* Keep citation selected for manual copying. */ }
    feedback.textContent = copied ? 'Copied!' : 'Citation selected. Copy it with your keyboard.';
    if (copied) selection.removeAllRanges();
  }
});

// Each tab group manages its own panels and keyboard navigation.
document.querySelectorAll('[role="tablist"]').forEach(tablist => {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  function selectTab(tab, focus = false) {
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute("aria-controls"));
      panel.hidden = !selected;
      if (!selected) panel.querySelectorAll("video").forEach(video => video.pause());
    }
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", event => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        selectTab(tabs[next], true);
      }
    });
  });
});

// Keep the floating navigation aligned with the section currently in view.
const links = [...document.querySelectorAll('.side-nav a')];
const sections = links.map((link) => document.querySelector(link.getAttribute("href")));
function updateNavigation() {
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= window.innerHeight * .35) current = section;
  }
  for (const link of links) {
    if (link.getAttribute("href") === `#${current.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
let scheduled = false;
window.addEventListener("scroll", () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { updateNavigation(); scheduled = false; });
}, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();

// Load and loop silent demonstrations only while they are on screen.
// Reduced-motion visitors start each demonstration with the native controls.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const showcaseVideos = [...document.querySelectorAll(".showcase-video")];
const videoObserver = new IntersectionObserver(entries => {
  for (const { target: video, isIntersecting } of entries) {
    if (isIntersecting && !motionPreference.matches && !video.closest("[hidden]") && !document.hidden) {
      video.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ });
    } else {
      video.pause();
    }
  }
}, { threshold: .25 });
showcaseVideos.forEach(video => {
  video.muted = true;
  videoObserver.observe(video);
});
motionPreference.addEventListener("change", () => {
  if (motionPreference.matches) showcaseVideos.forEach(video => video.pause());
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) document.querySelectorAll("video").forEach(video => video.pause());
  else showcaseVideos.forEach(video => {
    videoObserver.unobserve(video);
    videoObserver.observe(video);
  });
});

// The short teaser loops in the hero; the narrated film lives on video.html.
(() => {
  const teaser = document.getElementById("carousel-teaser");
  const toggle = document.querySelector(".teaser-toggle");
  let visible = false;
  let pausedByUser = false;
  let startedByUser = false;
  function updatePlayback() {
    if (visible && !document.hidden && !pausedByUser && (!motionPreference.matches || startedByUser)) {
      teaser.play().catch(() => {});
    } else {
      teaser.pause();
    }
  }
  function updateButton() {
    toggle.textContent = teaser.paused ? "Play animation" : "Pause animation";
  }
  teaser.muted = true;
  teaser.addEventListener("play", updateButton);
  teaser.addEventListener("pause", updateButton);
  toggle.addEventListener("click", () => {
    pausedByUser = !teaser.paused;
    startedByUser = true;
    updatePlayback();
  });
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    updatePlayback();
  }, { threshold: .1 }).observe(teaser);
  document.addEventListener("visibilitychange", updatePlayback);
  motionPreference.addEventListener("change", () => {
    startedByUser = false;
    updatePlayback();
  });
  updateButton();
})();
