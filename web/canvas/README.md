# SEMAFORMS+ Canvas — refactor r1

**Refactor r1 — 23 December 2026.** This is a structural refactor of the saved Recorder build from 21 December 2026, not a redesign or a new sound bank. The source baseline is included unchanged.

## Run or rebuild

- Open `index.html` in Safari or Chromium. It is a standalone HTML file with inline JavaScript and CSS; no package installation, network requests for assets, framework, or server is required.
- To edit source: use the files in `src/` and `shell.html`. Run `node build.mjs` (Node.js 22+). The build generates the same single-file distribution. There are no npm dependencies.
- Run `node --test tests/*.test.mjs` before making a new build.
- For development with native ES modules: serve the directory over localhost after replacing the `<!-- INLINE_APP -->` marker in a copy of `shell.html` with `<script type="module" src="./src/main.js"></script>`. The final distribution should always be built with the builder.
- Export any existing composition from the live Canvas via File > Export composition, then import that JSON into the preview. The version-1 JSON shape and browser-storage keys are unchanged. Browsers may isolate local storage on different file URLs; this is why exporting a copy first is recommended.
- Roll back by opening `baseline/SEMAFORMS-Canvas-Recorder.html`. Use the checklist to validate in a real browser before relying on the build for performance.

## Source map

| Module | Responsibility |
|---|---|
| `src/main.js` | Canvas application controller, toolbar, viewport, element lifecycle, interaction, history and persistence orchestration |
| `src/core/composition.js` | Version-1 composition serialization and validation; no DOM dependency |
| `src/core/tuning.js` | One table of exact just-intonation ratios, drift initialization and per-element drift update |
| `src/audio/master.js` | One shared AudioContext, master gain, limiter and recording feed |
| `src/audio/engine.js` | One shared voice/synthesis implementation. Independent audio instance for each element. Replaces three byte-identical copies. |
| `src/elements/catalog.js` | Catalogue, all 74 IDs and family assignments |
| `src/elements/space.js` | Space/notation studies (14); their parameters and rendering |
| `src/elements/matter.js` | Force, matter and particle studies (10); simulation, parameters and rendering |
| `src/elements/series.js` | Signal, frequency, clock, mechanical and field studies (50) |
| `src/elements/signal-math.js` | Shared signal/rhythm calculations used by audio and visuals |
| `src/ui/themes.js` | Theme presets, editor, persistence, palette export |
| `src/ui/recorder.js` | Recording composition, UI inclusion, media tracks and preview |
| `shell.html` | Page markup and styles (the original shell is unchanged) |
| `build.mjs` | Small, deterministic, dependency-free packer for the project's restricted named ES-module syntax |

The code uses native ES modules, closures and small interfaces rather than an inheritance-heavy class hierarchy. Objects remain responsible for their own state. The element controller retains its established `host.instrument` contract (`sound`, `volume`, `rate`, `view`, `paint`, `show`, `play`, `slider`, `state`, `restore`, `stop`, `preview`). The sound engine takes a live adapter providing the current study, transport getters/callback, camera, time and simulation state, rather than implicitly reading a renderer's local variables. Themes and recorder use narrow callbacks into the Canvas controller. No global mutable theme or recorder internals are exported.

## What was deliberately not changed

- Existing DSP equations, voice count, sound palettes, tuning, visual algorithms, original Canvas UI, storage keys, project JSON version and recorder behavior.
- The sound engine is still called by the existing element frame loop. Moving sound event scheduling onto an audio-clock scheduler requires separate timing tests and must not be silently combined with this refactor.
- Each family still manages its own renderer and controls. The renderer implementations are similar but not identical; in particular the Space projection subtracts a vertical offset. Extracting a common renderer must preserve those differences.
- The repository build is self-contained and does not include website-specific visit counting, server-side code or credentials. No new dependencies or remote requests.
- The existing audio cleanup path fades/disconnects the analyser but does not stop every persistent oscillator or looping noise source. Long-running lifecycle/CPU behavior needs its own fix and profiling. This is a pre-existing issue, not a newly introduced change.
- The source builder supports the import/export form used by these modules (one-line named imports and a single named export list, no external dependencies, no cycles). If expanding beyond that grammar, replace the packer with a standard bundler or extend it with tests.

## Validation

Automated tests: 78 passed, 0 failed. These include the full catalogue, tuning, v1 serialization/validation, identical shell markup/styles and deterministic standalone build; plus 74 per-element comparisons between the original and new audio implementations over 25 simulated ticks, including pause/hold, drift and transpose changes. The test harness uses deterministic fake Web Audio nodes and simulation fixtures. It compares node operations, parameter automation and generated buffer hashes, not a real rendered audio mix or perceptual fidelity.

The browser executable was unavailable in the test environment. The standalone preview has **not** been run in a real browser here. Safari/iOS, audio output, visual rendering, recording and performance have therefore not yet been certified. Node syntax checks passed for every source module and the bundled script. Do not deploy before browser testing.

### Browser acceptance checklist

- [ ] Open the baseline and the refactored build on a Mac; confirm that the three default elements appear with identical style and parameters.
- [ ] Enable sound; compare each family, mute, pause, transpose and drift. Test duplicate and remove while sound is enabled.
- [ ] Drag/resize elements, pan/zoom, orbit an element, open multiple control panels.
- [ ] Verify undo/redo; export, clear, import, reload a version-1 composition with several families.
- [ ] Switch theme, edit a colour, save a preset, reload and verify persistence.
- [ ] Record short takes with UI off/on; verify video and stereo sound; save and play back.
- [ ] Repeat essential checks on iPhone Safari and the intended Linux setup.
- [ ] Profile audio/rendering CPU when adding and removing elements repeatedly over a long session.

## Recommended sequence after r1

1. **Browser and audio baseline**: verify the current user experience; measure scheduler timing, CPU, frame times and memory.
2. **Audio lifecycle and timing**: ensure all audio nodes and event sources release on element removal; decouple audio event scheduling from render FPS (preserve pause, drift, simulation-driven events); add scheduler/cleanup regression tests. This is the highest priority technical follow-up.
3. **Sound design laboratory**: introduce a versioned synthesis engine interface and importable parameter banks. Use reference samples to compare additive/residual noise, modal/physical and other analysis-resynthesis approaches. Keep the existing engine as a known baseline, not a fallback that silently changes a composition.
4. **Common visual and interaction services**: factor the duplicated projection primitives, camera and parameter controls while preserving family differences.
5. **World readiness**: an explicit scene model independent of DOM and renderer, shared 2D/3D transform, spatial audio and lighting/FX services. Do not implement World until current sound quality and stability are satisfactory.

## Provenance

- Baseline file: `SEMAFORMS-Canvas-Recorder.html`
- Baseline SHA-256: `a4768b934284d152a0cdb5da7ac6d202eed8a311a74a86e8f8052489489056dc`
- Original 301,531 bytes; new 261,625 bytes (39,906 bytes removed, about 13.2% smaller). This is a source-size reduction, not a measured improvement in FPS or CPU.
