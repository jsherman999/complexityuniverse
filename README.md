# Complexity Universe

**[Explore the 3D map](https://jsherman999.github.io/complexityuniverse/) · [Watch the 54-second film](https://jsherman999.github.io/complexityuniverse/assets/complexity-universe.mp4)**

A garden snail senses food, passes signals along nerves and moves by contracting muscles in waves. How much of that organization would we have to describe to explain one step? What if that set its size on a map?

![The solar system with a small golden Sun beside Earth and its glowing DNA canopy](assets/preview.jpg)

The film compares a star, a DNA sequence and a snail. The map takes a more abstract view. Ten luminous spheres represent the Sun, the eight planets and our Moon. On Earth, strands grow into a canopy whose height varies with recorded species richness.

## Explore

- **Rotate** by dragging with a mouse or one finger. The arrow keys also rotate the scene. Hold Shift while dragging or using the arrow keys to pan.
- **Zoom** with the wheel, a pinch, or the plus and minus buttons. A two-finger drag pans. Press 0 or use the four-corner button to return to the system.
- **Inspect** a globe by selecting it, its name or its entry under Objects. Rotate the globe, open its cross section, or step to the next object. Escape returns to the previous view.
- **Sample Earth** in Complexity view. Tap or point at the globe to read the center coordinates of a 2° patch and its highest local species count. Zoom in for finer control.
- **Change the scale** under How it works. Try putting most of the weight on stored instructions. Every sphere changes size while the snail stays at 100. The film always uses the original weights.
- **Listen** with the speaker button, or play the film with its original score and lower-third text. Sound only starts on request. A [timed text description](film/descriptions.vtt) accompanies the film.

## How a snail becomes four Suns wide

The model asks how much *organized structure* to retain in a useful description. Each object gets four editorial ratings from 0 to 5. Layers count nested levels. Specialization counts distinct roles. Coordination reflects interactions and feedback. Stored instructions give credit for biological sequence information that must be preserved.

| Subject | Layers | Specialization | Coordination | Stored instructions | Default CU |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sun | 2 | 1 | 2 | 0 | 25 |
| Earth, physical systems | 3 | 2 | 2 | 0 | 35 |
| Example DNA sequence | 3 | 3 | 2 | 5 | 65 |
| Garden snail | 5 | 5 | 5 | 5 | 100 |

`CU = round(20 × sum(weight × rating) / sum(weight))`

With equal weights, 20 rating points become 100 complexity units (CU). In the comparison shot, 1 CU corresponds to the same length on the Sun's diameter, the helix axis and the snail's body. A 100 CU snail spans four 25 CU Suns. In the app the same scale sets each sphere's diameter. Rings and light effects are decorative.

**These scores are a design hypothesis.** They favor organized biological function. They have no status as physical units or measured algorithmic complexity. The Sun has turbulent plasma, magnetic cycles and many possible microscopic states. Its rating describes broad stellar structure. Choosing finer detail could reverse the comparison. The [solar physics overview from NASA](https://science.nasa.gov/sun/facts/) gives a sense of what gets left out.

The repeated geometry of a helix alone earns little credit. The film imagines a million base pairs containing varied genes and regulatory regions. Repeated copies of a short motif would score differently, and random strings can be hard to compress without doing a biological job. See [NHGRI on DNA sequencing](https://www.genome.gov/about-genomics/fact-sheets/DNA-Sequencing-Fact-Sheet) and the [University of Florida on terrestrial snails](https://ask.ifas.ufl.edu/publication/IN893).

### What the map encodes

**Earth's canopy.** The sphere represents geology and climate. The canopy extends from that baseline toward a maximum diameter of 100 CU, the organism reference in the film. The cap keeps biology visible without adding every individual on the planet. The canopy visualizes regional variety, not literal DNA length, biomass or a sum of scores.

Each 2° × 2° patch uses the highest species count of any 10-arcminute source cell inside it. This avoids adding the same species across neighboring cells. For count `n`, the local height envelope is `min(1, (n / 7000)^0.38)` times the available radial growth. Both the power and the cap are visual choices. Spatially separated peaks get prominent double helices. Smaller stems and branches fill in underneath. The probe shows the original patch maximum, including values above 7,000.

**Sampling bias matters.** More visits, better reporting and easier access can all increase recorded richness. Sparse records or an empty patch do not establish an absence of life. The map uses [Ahmed El-Gabbas (2026), *Multi-resolution sampling-effort data for global biodiversity modelling*](https://doi.org/10.5281/zenodo.17591681), derived from GBIF observations from 1980–2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The data were aggregated, quantized to unsigned 16-bit integers and converted to a binary grid for this project. See the [associated paper](https://doi.org/10.1111/ddi.70205). Coastlines come from [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas).

**Material layers.** Select **Show cross section** to see a radial chart. Each colored band's width represents an approximate share of mass. The bands do not locate actual layer boundaries. Rocky worlds group materials into iron-rich core and silicate exterior. Gas and ice giants group hydrogen and helium together. Their heavy fractions are illustrative choices within uncertain interior models. The solar chart rounds a surface abundance estimate. Moving light and particle flows suggest activity, from relatively quiet rock to fusing plasma. Their speeds are artistic choices.

The reference material includes [rocky planet interiors](https://pmc.ncbi.nlm.nih.gov/articles/PMC12647311/), [the Sun's elemental abundances](https://www.hyperphysics.phy-astr.gsu.edu/hbase/Tables/suncomp.html), [Jupiter and Saturn interior models](https://doi.org/10.1029/2024AV001171), and NASA's descriptions of [Uranus](https://science.nasa.gov/uranus/facts/) and [Neptune](https://science.nasa.gov/neptune/facts/).

**Physical size.** This view hides the canopy. Each globe's displayed diameter is proportional to its diameter in kilometers raised to the power 0.32. Compression keeps small bodies visible. Labels use rounded physical diameters from the [NASA planetary fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html) and [NASA Sun facts](https://science.nasa.gov/sun/facts/). Both views use schematic positions and paths for legibility. Orbital order, distances and angles are illustrative.

## Run locally

The site is static. It uses WebGL 2, browser modules and local assets. It makes no runtime requests to a biodiversity service. Use an HTTP server so module imports and binary data can load.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://127.0.0.1:8080/). GitHub Pages serves the root of the main branch. Relative URLs work under the repository subpath. No production build or API key is needed.

### Development and tests

The checked-in vendor bundle contains the Three.js exports listed in [scripts/three.js](scripts/three.js). Use Node.js 22 or newer for development. For browser tests, install Google Chrome and leave the local server running.

```sh
npm ci
npm test
npm run test:browser
npm run build:vendor
```

The [model](src/model.js) holds ratings and formulas. [Planet definitions](src/planets.js) hold the material budgets. [Map controls](src/map.js), [sphere shaders](src/spheres.js) and [canopy geometry](src/life.js) drive the scene.

To recreate the data, obtain `n_sp_20.tif` from `total.zip` in the Zenodo record linked above. With NumPy and Rasterio installed, run `python3 scripts/richness.py /path/to/n_sp_20.tif`. Run `node scripts/coasts.mjs` after installing the development packages to recreate the coastlines.

### Render the film

The film uses generated Sun, snail and deep-space illustrations, procedural particles, a rotating double helix, timed typography, and an original stereo synth score. The visual reference scale is shared with the app. The film is 1920 × 1080, 24 fps, H.264 with AAC audio.

Install the development packages, Google Chrome, FFmpeg with libx264, Python, NumPy and SciPy. Run `npm run serve` in a separate terminal as the local server. Then run the following in the repository root.

```sh
node film/render.mjs
python3 film/score.py renders/score.wav
sh film/encode.sh
```

Use `node film/render.mjs --preview` for sample frames before the full render. Rendering and encoding replace generated media. The original artwork stays in the assets directory.

Manrope, IBM Plex Mono and Source Serif 4 are distributed with their licenses in [assets/fonts](assets/fonts). See [vendor](vendor) for Three.js and world-atlas notices.
