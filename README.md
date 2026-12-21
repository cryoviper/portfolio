# Praveen Sinwar · Portfolio

[Explore the portfolio](https://cryoviper.github.io/portfolio/) · [Try Classbell](https://cryoviper.github.io/portfolio/classbell/)

A pixel-art London skyline, a 61-key interactive keyboard and a terminal. Press **Ctrl+K** or **⌘K** to find a command, or use the visible navigation. Click the moon to change the sky. Sound starts with keyboard interaction and can be muted.

## How it works

- [The desk](assets/desk.js) draws the skyline on a canvas. Physical keys and Three.js raycasts share a key map. The inspector shows the key code, index and travel. The render loop pauses when the keyboard leaves the viewport.
- [Controls](assets/controls.js) handles the command palette, Pixel's movement and the synthesized key sounds.
- [Project samples](assets/samples.js) runs résumé scoring and handbook search in the browser. The inline Snip example uses a temporary map. Its live demo links to the separate Express service.
- [Classbell](classbell/) is a standalone weekly planner with calendar export, conflict detection and local storage.

## Local preview

Run a static server from this folder, for example with `python -m http.server 8000`, then visit `http://localhost:8000/`. No build step is required. The keyboard uses the bundled [Three.js r128](assets/three-LICENSE.txt). The page remains navigable without WebGL.

Changes to main are published by [GitHub Actions](.github/workflows/deploy.yml).
