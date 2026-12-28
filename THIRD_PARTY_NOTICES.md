# Third-party material notices

## Scope

These credits cover the recordings used to fit Spectral Matter. For the library’s code and graphics, see [Attribution](ATTRIBUTION.md).

The recordings listed below were identified as [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The original creators' credits and source links are retained voluntarily for transparency. CC0 permits reuse, adaptation and redistribution, including commercially, subject to its scope; it does not license unrelated rights.

## Spectral Matter materials

| Canvas preset | Original recording / source | Creator | Source licence |
| --- | --- | --- | --- |
| VHS | [VHS Rewind/Forward and Eject](https://freesound.org/people/lucaslima/sounds/339521/) | lucaslima | CC0 1.0 |
| Air | [Room Tone In An Apartment Living Room 2](https://freesound.org/people/leonelmail/sounds/329533/) | leonelmail | CC0 1.0 |
| Friction | [Broomstick whoosh 3 – Quiet – OKM1](https://freesound.org/people/Sadiquecat/sounds/816262/) | Sadiquecat | CC0 1.0 |
| Cello | [VSCO 2 CE — cello section, sustained vibrato G2](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib) | Versilian Studios (Sam Gossner) | CC0 1.0 |
| Trombone | [VSCO 2 CE — tenor trombone, sustain B-flat2](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e/Brass/Tenor%20Trombone/sus) | Versilian Studios (Sam Gossner) | CC0 1.0 |

The first three recordings were acquired as processed Ogg files from [the Barty-Bart sound-effects collection and its licence notices](https://github.com/Barty-Bart/motion-graphics/blob/main/skills/sound-effects/LICENSES.md). Original Freesound attribution is listed above.

The two isolated instrument recordings come from [Versilian Studios Chamber Orchestra 2 Community Edition](https://versilian-studios.com/vsco-community/), which Versilian Studios identifies as CC0. We obtained shortened, mono, resampled copies via [music2-gen's pinned third-party notice](https://github.com/lidge-ai/music2-gen/blob/aba897a63e87398edec59a54ad88c713ff611111/THIRD_PARTY_NOTICES.md). We used only the two instrument recordings, not that repository's software or other sample libraries.

## Transformation and distribution

We excerpted, normalized and analysed the recordings to create sparse time-varying sinusoidal partial tracks and frequency-band residual envelopes. The fitted models drive real-time synthesis. No original or mirror PCM recordings are included in the repository or downloadable Canvas.

The [Spectral Matter documentation](web/canvas/SPECTRAL-MATTER.md) describes the exact source and mirror paths, processing and reproducibility. The [material metadata](web/canvas/src/audio/spectral-materials.js) includes SHA-256 digests, fit excerpts, original creator credits and source licence identifiers for all five inputs. The [offline fitting script](web/canvas/tools/build-materials.mjs) regenerates them from locally acquired recordings.
