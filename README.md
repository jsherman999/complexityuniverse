# Complexity Universe

**[Explore the 3D map](https://jsherman999.github.io/complexityuniverse/) · [Watch the 54-second film](https://jsherman999.github.io/complexityuniverse/assets/complexity-universe.mp4)**

A garden snail senses food, passes signals along nerves and moves by contracting muscles in waves. How much of that organization would we have to describe to explain one step? What if that set its size on a map?

![The solar system with a small golden Sun beside Earth and its glowing DNA canopy](assets/preview.jpg)

The film compares a star, a DNA sequence and a snail. The map takes a more abstract view. Ten luminous spheres represent the Sun, the eight planets and our Moon. On Earth, fine fibers grow into a dense canopy whose height and thickness follow terrestrial biodiversity. Zoom in to see double helices.

## Explore

- **Rotate** by dragging with a mouse or one finger. The arrow keys also rotate the scene. Hold Shift while dragging or using the arrow keys to pan.
- **Zoom** with the wheel, a pinch, or the plus and minus buttons. A two-finger drag pans. Press 0 or use the four-corner button to return to the system.
- **Inspect** a globe by selecting it, its name or its entry under Objects. Rotate the globe, open its cross section, or step to the next object. Escape returns to the previous view.
- **Sample Earth** in Complexity view. Choose Amazon or Sahara to isolate that region. Tap or point anywhere on the globe to see a one-degree cell's diversity index. Select See DNA to follow one Amazon filament. Select the active button again to return to the globe.
- **Read the elements** with Show cross section. Point at a band or choose an element from the key. Magnify elements below 2% to inspect narrow bands. The four giant planets have a separate atmosphere view.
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

With equal weights, 20 rating points become 100 complexity units (CU). In the comparison shot, 1 CU corresponds to the same length on the Sun's diameter, the helix axis and the snail's body. A 100 CU snail spans four 25 CU Suns. The app keeps the same scores and makes small globes more compact to leave room for the canopy. Its displayed diameter follows `s × (0.24 + 0.76 × s / 100)`, where s is the score. Rings and light effects are decorative.

**These scores are a design hypothesis.** They favor organized biological function. They have no status as physical units or measured algorithmic complexity. The Sun has turbulent plasma, magnetic cycles and many possible microscopic states. Its rating describes broad stellar structure. Choosing finer detail could reverse the comparison. The [solar physics overview from NASA](https://science.nasa.gov/sun/facts/) gives a sense of what gets left out.

The repeated geometry of a helix alone earns little credit. The film imagines a million base pairs containing varied genes and regulatory regions. Repeated copies of a short motif would score differently, and random strings can be hard to compress without doing a biological job. See [NHGRI on DNA sequencing](https://www.genome.gov/about-genomics/fact-sheets/DNA-Sequencing-Fact-Sheet) and the [University of Florida on terrestrial snails](https://ask.ifas.ufl.edu/publication/IN893).

### What the map encodes

#### A living surface

![Fine fibers resolve into pairs of twisting strands as the camera approaches Earth](assets/helix.jpg)

Earth’s sphere represents climate and geology. The canopy can grow from this baseline toward the 100 CU span of an organism. Fine stems emerge from their own geographic coordinates. As the globe fills the screen, the renderer separates the two strands of representative fibers, adds crossbars and fades out fibers behind them. The helix is a visual metaphor. Height measures neither DNA length nor the amount of living material.

**What counts as biodiversity here?** The map uses the evolutionary breadth of terrestrial vertebrates. Phylogenetic diversity adds up the branch lengths connecting the species in a place to their common evolutionary tree. This gives distinct lineages weight. Plants, fungi, invertebrates and marine life fall outside this particular index. A gap in the data does not imply an absence of life.

The underlying data come from [Shijun Zheng and Le Yu (2026), *Global phylogenetic diversity of terrestrial vertebrates at 100-km resolution for 2010 and 2050*](https://doi.org/10.5281/zenodo.23358732), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The map uses only the 2010 baseline. These are modeled estimates.

1. Divide each group's 100 km cell values by the 99.5th percentile of its positive values, clipping at 1. This lets amphibians, birds, mammals and reptiles contribute equally.
2. Resample onto a one-degree geographic grid, average the four layers, mask to land, and round to thousandths. Coastlines come from [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas).
3. For a normalized index `d`, display `100 × d`. Set the local height envelope to `d^1.16` times the available growth, with a seeded variation in length. Generate about `(0.6 + 21 × d^1.45) × cos(latitude)` stems per cell. The cosine accounts for meridians converging near the poles.

| Sample cell | Center | Diversity index out of 100 |
| --- | --- | ---: |
| Central Amazon | 4.5° S, 64.5° W | 84.6 |
| Sahara | 24.5° N, 12.5° E | 11.4 |

The regional shortcuts use the same zoom and dim surrounding fibers so the selected tuft is easy to compare. Each score describes one cell. Diversity varies within each region.

#### Elemental cross sections

The half-disc is a radial chart. An element with 32% of the listed mass occupies 32% of the radius, with larger shares drawn first. The concentric ordering is a graphic convention. In the real bodies, the elements can be mixed, chemically bound or distributed across multiple physical layers. Color identifies the same element across all bodies.

The listed fractions are normalized to 100% and rounded to hundredths by the largest-remainder method. This keeps the chart and its legend consistent. Decimal places help display trace elements and do not imply measurement accuracy. **Below 2%** expands only the smaller bands to fill the radius while the legend keeps the original percentages.

| Body | Basis of the chart |
| --- | --- |
| Sun | [Herrera & Serenelli, B23 standard solar models](https://doi.org/10.5281/zenodo.10822316), v1.2, AAG21, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Isotopic mass fractions were integrated over enclosed mass, combined by element and filtered to the 14 largest contributions. This includes helium produced in the core. A surface spectrum gives different proportions. |
| Mercury, Venus, Earth, Mars | [Elser, Meyer & Moore, table 3](https://arxiv.org/pdf/1209.3635#page=15). The chart uses published bulk composition estimates, including listed trace elements above 0.005% before rounding. |
| Moon | [NASA/TM-2005-214014, table 1](https://ntrs.nasa.gov/api/citations/20060004126/downloads/20060004126.pdf#page=21). The bulk Moon estimates are normalized for the chart. |
| Jupiter, Saturn, Uranus, Neptune | One possible interior mixture, with an independent **Atmosphere** tab for observed gases. Bulk elemental abundances are poorly constrained. |

**Giant planet assumptions.** The model assigns 10%, 25%, 84% and 85% respectively to elements beyond hydrogen and helium. The remainder splits 73 to 27 between hydrogen and helium. The model assigns two thirds of the heavier mass to volatile elements in a 7:4:1 oxygen, carbon and nitrogen atom ratio. It divides the rest according to one magnesium silicate unit (MgSiO₃) per iron atom. The proportions are illustrative. [Jupiter and Saturn interior models](https://doi.org/10.1029/2024AV001171) and [a review of giant planet composition](https://www.mdpi.com/2072-4292/15/3/681) describe the uncertainties.

**Atmospheric data.** The separate gas charts convert the reported volume fractions of molecular hydrogen, helium, methane and, where available, ammonia to elemental mass fractions. They use the NASA fact sheets for [Jupiter](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html), [Saturn](https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html), [Uranus](https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html) and [Neptune](https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html). Minor gases and isotopes outside that list are omitted. Moving light and particle flows suggest activity, with speeds chosen for the visualization.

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

The [model](src/model.js) holds ratings and formulas. [Element data](src/elements.js) supply the mass fractions for each [planet](src/planets.js). [Map controls](src/map.js), [sphere shaders](src/spheres.js) and [canopy geometry](src/life.js) drive the scene.

To rebuild the geographic files, install NumPy 2 and Rasterio, then unpack PD.zip from the Zheng and Yu record above. Run the commands in order from the project root.

    node scripts/coasts.mjs
    python3 scripts/diversity.py /path/to/PD renders/land.json

To check the integrated solar abundances in [elements.js](src/elements.js), unpack SolarModels_ICE2023_v1.2.zip from the B23 record above and run the following command.

    python3 scripts/solar.py /path/to/SolarModels/struct+nu_SF3_AAG21.dat

### Render the film

The film uses generated Sun, snail and deep-space illustrations, procedural particles, a rotating double helix, timed typography, and an original stereo synth score. The film and app share the same default scores. The film is 1920 × 1080, 24 fps, H.264 with AAC audio.

Install the development packages, Google Chrome, FFmpeg with libx264, Python, NumPy and SciPy. Run `npm run serve` in a separate terminal as the local server. Then run the following in the repository root.

```sh
node film/render.mjs
python3 film/score.py renders/score.wav
sh film/encode.sh
```

Use `node film/render.mjs --preview` for sample frames before the full render. Rendering and encoding replace generated media. The original artwork stays in the assets directory.

Manrope, IBM Plex Mono and Source Serif 4 are distributed with their licenses in [assets/fonts](assets/fonts). See [vendor](vendor) for Three.js and world-atlas notices.
