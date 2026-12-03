# DuetCrafter

Project website for **DuetCrafter: Agentic Hybrid 3D Modeling with Geometric Tools for High-Fidelity Mesh Generation**.

Jiarui Liu · Weiyu Li · Xiao Chen · Zihao Zhang · Jiazheng Liu · Ping Tan

[Project page](https://liuliujerry.github.io/DuetCrafter-project/) · [Paper](assets/papers/Duetcrafter_arxiv_camera_ready.pdf) · [Code](https://github.com/LiuLiuJerry/DuetCrafter) · [Supplementary material](assets/papers/duetcrafter-supplementary.pdf) · [Video](https://youtu.be/HslldzJWxtU)

The Paper PDF contains the 11-page main paper, including references. The six supplementary pages are provided separately, extracted from the same camera-ready version.

## Preview locally

```bash
python -m http.server 8000
```

Open <http://localhost:8000>. The site is static HTML, CSS, and JavaScript and needs no build step. Serve it over HTTP so that the interactive mesh viewers and local decoders can load.

## Website

The page includes a sequential carousel assembly teaser, a short introduction, 16 paired part/textured render sliders, interactive part editing, three walking rigged characters, mesh comparisons, the method diagram, and a copyable BibTeX citation. The Video button opens the project video on YouTube; `video.html` embeds the same video for existing links. The Code button links to the project repository at `LiuLiuJerry/DuetCrafter`.

Mesh viewers support dragging to rotate and scrolling or pinching to zoom. Videos and walking animations pause offscreen; reduced-motion preferences are respected. The viewers and Draco decoder are hosted locally. All website assets use relative paths so the site works under `/DuetCrafter/`.

## GitHub Pages

In repository **Settings → Pages**, select **Deploy from a branch**, branch **main**, folder **/ (root)**. The `.nojekyll` file serves the website as plain static files.

Website edits can be published by committing and pushing to `main`.

## Credits

The opening uses a muted charcoal gradient with white text and a soft fade into the light reading sections. The logo and Intro illustrations are in color, as are the research images, videos, and textured meshes. The custom DuetCrafter mark combines a rounded coral stroke for neural modeling with a teal wireframe stroke for procedural modeling, together forming a D. The editable vector is [duetcrafter-mark.svg](assets/images/duetcrafter-mark.svg); the browser icon uses a simplified version in `assets/favicon.svg`.

- Page layout adapted from [MeshFlow](https://mesh-flow.github.io/).
- Interactive results inspired by [CraftsMan3D](https://craftsman3d.github.io/).
- Walking motion: [Mesh2Motion Human Walk](https://github.com/Mesh2Motion/mesh2motion-app), CC0.
- Vendored model-viewer and Draco retain their license files under `static/vendor/model-viewer/`.
