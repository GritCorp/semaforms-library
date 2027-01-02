# SEMAFORMS Canvas · 2 January 2027

[Play Canvas](https://zya.is/semaforms/canvas/) · [Standalone HTML](index.html) · [Performer guide](PRISM.md) · [Licence and attribution](../../ATTRIBUTION.md)

## Play the opening composition

Enable **Sound**. On a first visit, Euclidean Rings drives an eight-voice Percussive Matter kit at 74 BPM. If a previous composition opens, choose **File → Restore example** to recall Olive 808. Use **File → Export composition** first to keep a copy of your work.

1. Choose **Presque** on the shelf. Its two recorded voices share one channel. Flip right to **Voices** for other playback options.
2. Open **Mixer** beside Drive. Lower Percussive Matter by 6 dB, then try **S** on Presque to hear the dialogue alone. Press **S** again to bring the kit back.
3. Open **···** on a channel to adjust input trim, three EQ bands and the shared reverb and delay sends. The master has both effect returns. Double-click a slider to reset it.
4. Save the composition to keep the mix. Canvas also keeps a working copy in this browser.

## Explore the 76 elements

- **Instrument** opens the drawing and its controls. Drag the speaker vertically for level or tap to mute. On Percussive Matter the speaker controls the selected voice. Use the mixer fader for the whole kit.
- **Visuals** opens from the left corner. Choose a shape and effect, then open **Stage** to preview the arrangement. Record from Canvas before entering Stage.
- **Information** opens from the right. Choose **Manual** for playing instructions and **GitHub ↗** for the source. **Connect** links instruments to sequencers or Phase Loom.
- **Multiple Playheads** and **Euclidean Rings** send control signals. Their transport controls replace the speaker. Only sound sources appear in the mixer.

Try **File → Percussive Matter demo** for linked patterns or **File → Triptych beat loop demo** for three sequencers and three kits. The [Presque study](https://zya.is/semaforms/canvas/?element=VOX-01) uses a separate save slot.

## Find the source

| Module | What to look for |
| --- | --- |
| [Catalogue](src/elements/catalog.js) and [controller](src/main.js) | The original 74 studies, PM-01 and the VOX-01 shelf entry |
| [Series](src/elements/series.js) · [Space](src/elements/space.js) · [Matter](src/elements/matter.js) | Original drawings, simulations and controls |
| [Patterns](src/core/patterns.js) · [Beat controls](src/ui/beat-controls.js) | Euclidean sequencing, slots, chains and linked kits |
| [Percussive Matter](src/elements/percussion.js) · [Synthesis](src/audio/pm-synthesis.js) · [Kits](src/core/kits.js) | PM-01 membranes, drum voices and kit files |
| [Presque](src/elements/presque.js) · [Dialogue](src/core/presque.js) · [Voice guide](../presque/README.md) | VOX-01, its dialogue rules and playback options |
| [Mixer panel](src/ui/mixer.js) · [Audio routing](src/audio/mixer.js) | Channel controls, EQ, solo and shared effects |
| [Master](src/audio/master.js) · [Limiter](src/audio/limiter.js) | Drive, volume, stereo peak protection and recorder output |
| [Classic](src/audio/engine.js) · [Spectral](SPECTRAL-MATTER.md) · [Chaotic](CHAOTIC-MATTER.md) | Synthesis and engine selection |
| [Faces](src/ui/faces.js) · [Scene](src/ui/scene.js) | Navigation, visual effects and Stage rendering |

## Build and test

Use Node.js 24 in this directory. No npm dependencies are required.

```sh
node build.mjs
node --test --test-concurrency=1 tests/*.test.mjs
```

The build produces [index.html](index.html), [spectral-worklet.js](spectral-worklet.js), [chaotic-worklet.js](chaotic-worklet.js) and [source-lines.js](src/ui/source-lines.js). Keep the two worklets beside the HTML. The hosted limiter shares the Chaotic Matter file. The build identifier in the HTML for this release begins with `5da7f448b2ac`.

For full audio processing, [serve the web directory locally](../../README.md#run-locally) and open [Canvas](http://127.0.0.1:8000/canvas/). Opening the HTML directly uses native output protection. The browser build includes factory percussion sounds and 18 rendered French lines. [Material credits](../../THIRD_PARTY_NOTICES.md) cover the fitted Spectral Matter models. The [Mac Studio download](../presque/README.md) has its own version and setup.
