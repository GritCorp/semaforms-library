# SEMAFORMS Canvas · Prism r1.1

[Play Canvas](https://zya.is/semaforms/canvas/) · [Standalone HTML](index.html) · [Three faces](PRISM.md) · [Licence and attribution](../../ATTRIBUTION.md)

## Play an element

Choose an element in the toolbar or drag it onto the canvas. Enable Sound, then move the two sliders below its drawing. Drag the speaker vertically to adjust the level. Tap to mute. **Controls** opens tuning, drift and playback settings.

- The left corner opens **Visuals**. Choose a shape and effect, then open Stage to preview your arrangement.
- The right corner opens **Information**. Choose **Manual** for the engine guide, playing instructions and **GitHub ↗** for the element definition. **More** unfolds text that does not fit.
- Choose **Related** to add another element or **Connect** to drive this one with Euclidean Rings or Phase Loom. The wave button takes you back to the instrument.

Try **File → Three faces demo** for a working composition. Save to JSON from File before changing devices. The recorder captures Canvas performances. It does not record Stage.

## Find the source

| Module | What to look for |
| --- | --- |
| [Catalogue](src/elements/catalog.js) | All 74 IDs, names, descriptions and controls |
| [Series](src/elements/series.js) | Signal, Spectrum, Clock, Mechanics and Field studies |
| [Space](src/elements/space.js) | Persistence, Cycle Stack, spectrograms, sequencers and eight sketches |
| [Matter](src/elements/matter.js) | Forces, collisions, growth, fracture and particles |
| [Classic](src/audio/engine.js) | Per-element synthesis and engine selection |
| [Spectral Matter](SPECTRAL-MATTER.md) | Ten instruments with five fitted sound materials and a freeze window |
| [Chaotic Matter](CHAOTIC-MATTER.md) | Four instruments with independent nonlinear voices |
| [Faces](src/ui/faces.js) | Instrument, Information and Visuals navigation |
| [Scene](src/ui/scene.js) | Visual effects and Stage rendering |
| [Controller](src/main.js) | Workspace, gestures, controls and saved compositions |

The three element files group definitions with shared simulation and drawing code. Each Info link highlights a definition. Search the file for its functions and follow the shared audio engine for sound behaviour. The [material credits](../../THIRD_PARTY_NOTICES.md) describe all five fitted models.

## Build and test

Use Node.js 24 in this directory. No npm dependencies are required.

```sh
node build.mjs
node --test --test-concurrency=1 tests/*.test.mjs
```

The build produces a standalone HTML file and two same-origin audio worklets. It regenerates the line references in [source-lines.js](src/ui/source-lines.js). Run it after editing element definitions. The tests check all 74 source links and compare the Classic engine with the original Recorder baseline.

For local playback, serve the repository’s web directory on localhost as described in the [library README](../../README.md). Browser audio support varies. Test recording and performance on your target device before a show.
