# SoC in Space

An eight-slide, responsive Reveal.js presentation about radiation-hardened chips and CubeSats. The presentation includes GSAP motion, a Three.js CubeSat model, interactive component comparisons, architecture callouts, and a conceptual trade-off slider.

## Run locally

The project uses local copies of its JavaScript, CSS, and font dependencies. Python 3 is the only runtime needed to serve it:

1. Open a terminal in this folder.
2. Run `python -m http.server 8000` (on some Windows installs, use `py -m http.server 8000`).
3. Open <http://localhost:8000> in a modern browser.

You can also open `index.html` directly, but a local HTTP server is the more reliable option for browser modules and WebGL.

## Controls

- **Right arrow** or **Space**: next slide
- **Left arrow**: previous slide
- **On-screen arrows**: move between slides
- **Fullscreen icon**: enter or exit fullscreen
- **Slide 4**: select a component approach
- **Slide 5**: select an architecture node
- **Slide 6**: drag to rotate the 3D CubeSat
- **Slide 7**: move the slider to explore the conceptual balance
- **Slide 8**: expand the reference list

## Scientific framing

Radiation response is mission-specific and multidimensional. The deck distinguishes single-event effects (SEE), total ionizing dose (TID), and displacement damage (DD/TNID), and treats commercial, radiation-tolerant, and radiation-hardened parts as approaches with different evidence and limits. The trade-off chart is an illustrative 0–100 index, not measured component data. The CubeSat model is conceptual; its displayed 1U external structure dimensions are taken from the NASA SmallSat Institute's Structures, Materials, and Mechanisms report.

## Sources

- [NASA Space Radiation](https://lws-set.gsfc.nasa.gov/space_radiation.html)
- [NASA Radiation: Avionics Hardness Assurance](https://www.nasa.gov/reference/jsc-radiation/)
- [ECSS-Q-ST-60-15C Rev.1: Radiation Hardness Assurance](https://ecss.nl/standard/ecss-q-st-60-15c-rev-1-radiation-hardness-assurance-20-march-2025/)
- [NASA NESC Technical Bulletin: Mitigating Single-Event Effects](https://ntrs.nasa.gov/citations/20210024100)
- [NASA: What are SmallSats and CubeSats?](https://www.nasa.gov/smallsat-institute/what-are-smallsats-and-cubesats/)
- [NASA SmallSat SOA: Structures, Materials, and Mechanisms](https://www.nasa.gov/smallsat-institute/sst-soa/structures-materials-and-mechanisms/)

## Bundled libraries

Reveal.js 5.2.1 · GSAP 3.13.0 · Three.js r158. These libraries and the Manrope and DM Mono typefaces are included locally in `vendor/` and `assets/`.
