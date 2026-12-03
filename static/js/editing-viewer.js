import { ModelViewerElement } from "../vendor/model-viewer/model-viewer.min.js";

// Keep the viewer and Draco decoder local so mesh interaction needs no CDN.
ModelViewerElement.dracoDecoderLocation = new URL("../vendor/model-viewer/draco/", import.meta.url).href;
ModelViewerElement.modelCacheSize = 6;

const viewers = [...document.querySelectorAll("#editing model-viewer")];
const initialOrbit = "0deg 80deg 105%";

const observer = new IntersectionObserver(entries => {
  for (const { target: viewer, isIntersecting } of entries) {
    if (!isIntersecting || viewer.closest("[hidden]")) continue;
    viewer.src = viewer.dataset.src;
    observer.unobserve(viewer);
  }
}, { rootMargin: "180px", threshold: 0 });

viewers.forEach(viewer => {
  viewer.addEventListener("load", () => {
    viewer.dataset.loaded = "true";
    viewer.closest(".model-frame").querySelector(".model-error").hidden = true;
    viewer.querySelector(".model-progress").hidden = true;
  });
  viewer.addEventListener("error", () => {
    viewer.closest(".model-frame").querySelector(".model-error").hidden = false;
    viewer.querySelector(".model-progress").hidden = true;
  });
  viewer.addEventListener("camera-change", event => {
    if (event.detail.source !== "user-interaction") return;
    // Match viewing angles and zoom to make before/after inspection direct.
    const orbit = viewer.getCameraOrbit();
    viewer.closest(".editing-panel").querySelectorAll("model-viewer").forEach(other => {
      if (other === viewer || !other.loaded) return;
      other.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad ${orbit.radius}m`;
      other.jumpCameraToGoal();
    });
  });
  observer.observe(viewer);
});

document.querySelectorAll("#editing .reset-view").forEach(button => {
  button.addEventListener("click", () => {
    button.closest(".editing-panel").querySelectorAll("model-viewer").forEach(viewer => {
      viewer.cameraTarget = "auto auto auto";
      viewer.cameraOrbit = initialOrbit;
      viewer.fieldOfView = "auto";
      viewer.jumpCameraToGoal();
    });
  });
});

const walkers = [...document.querySelectorAll('#rigging model-viewer')];
const walkingToggle = document.querySelector('.rigging-toggle');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let walkingPaused = motion.matches;
const visibleWalkers = new Set();
function updateWalking() {
  walkingToggle.textContent = walkingPaused ? 'Play walking' : 'Pause walking';
  walkingToggle.setAttribute('aria-pressed', String(!walkingPaused));
  walkers.forEach(viewer => {
    if (viewer.loaded && visibleWalkers.has(viewer) && !walkingPaused && !document.hidden) viewer.play();
    else viewer.pause();
  });
}
const walkingObserver = new IntersectionObserver(entries => {
  entries.forEach(({target:viewer,isIntersecting}) => {
    if (isIntersecting) {
      visibleWalkers.add(viewer);
      if (!viewer.src) viewer.src = viewer.dataset.src;
    } else visibleWalkers.delete(viewer);
  });
  updateWalking();
}, {threshold:.1});
walkers.forEach(viewer => {
  viewer.addEventListener('load', () => {
    viewer.querySelector('.model-progress').hidden = true;
    viewer.closest('.model-frame').querySelector('.model-error').hidden = false;
    if (!viewer.availableAnimations.length) return;
    viewer.closest('.model-frame').querySelector('.model-error').hidden = true;
    viewer.animationName = viewer.availableAnimations[0];
    updateWalking();
  });
  viewer.addEventListener('error', () => {
    viewer.querySelector('.model-progress').hidden = true;
    viewer.closest('.model-frame').querySelector('.model-error').hidden = false;
  });
  walkingObserver.observe(viewer);
});
walkingToggle.addEventListener('click', () => {walkingPaused = !walkingPaused; updateWalking();});
document.querySelector('.rigging-reset').addEventListener('click', () => {
  walkers.forEach(viewer => {
    viewer.cameraTarget = 'auto auto auto';
    viewer.cameraOrbit = '0deg 80deg 115%';
    viewer.jumpCameraToGoal();
  });
});
document.addEventListener('visibilitychange', updateWalking);
motion.addEventListener('change', () => {walkingPaused = motion.matches; updateWalking();});
updateWalking();
