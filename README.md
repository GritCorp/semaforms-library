# SEMAFORMS

A graphical language for audiovisual instruments by Gritcorp.

[Explore the interactive collection](https://zya.is/semaforms/) · [Downloads](https://github.com/GritCorp/semaforms-library/releases) · [Attribution](ATTRIBUTION.md)

## Presque · VOX-01

[Play Presque](https://zya.is/semaforms/canvas/?element=VOX-01) · [Voice sources and Mac download](web/presque/)

## Browser collection

- [Gallery v1](web/v1.html) contains 144 studies in seven families, with interactive controls and JUCE source previews.
- [Gallery v2](web/v2.html) adds 74 audiovisual studies with 3D geometry, particles, physical simulations and sound. Choose Explore to change a study or Downloads to save a standalone set.
- [Infinite Canvas](web/canvas/index.html) brings the 74 v2 studies together with Percussive Matter and Presque. Add any of the 76 elements from the shelf.

### Canvas · 2 January 2027

[Play Canvas](https://zya.is/semaforms/canvas/) and enable **Sound** for the opening 808 pattern. Add **Presque** and open **Mixer** beside Drive. Try bringing the kit down by 6 dB while the two voices speak. The sequencer controls the kit, so this composition has two audio channels.

Open Visuals from the left corner of an element or Information from the right. **GitHub ↗** in the manual opens the corresponding source. Use the wave button to return to the instrument.

[Canvas guide and build](web/canvas/README.md) · [Prism controls](web/canvas/PRISM.md) · [Spectral Matter](web/canvas/SPECTRAL-MATTER.md) · [Chaotic Matter](web/canvas/CHAOTIC-MATTER.md) · [Material credits](THIRD_PARTY_NOTICES.md)

### Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory web` and open [the collection](http://127.0.0.1:8000/). The three panels open local pages. About, the synth demo, licences and v1 release downloads link to hosted resources.

### Compose on Canvas

Try duplicating Cycle Stack and setting the copy to **3:2**. Set its drift speed to **0.10 Hz** and amplitude to **±5 cents**. Its pitch moves slowly around the fifth while the original stays steady.

- Transpose offers 69 just intonation ratios from 1:4 to 4:1. The default 1:1 keeps each element’s own tuning.
- Drift speed runs from 0.01 to 2 Hz. Drift amplitude runs from 0 to 100 cents in either direction. Zero switches drift off. For unpitched sounds, the controls can change the spectral colour.
- Use File to save or open a JSON composition. The browser also saves a local working copy. Export a file before switching browsers or devices.

The v2 studies and Canvas are browser instruments. The JUCE headers below cover v1.

## JUCE preview

Include [SemaformsElements.h](juce/SemaformsElements.h) in a C++17 target linked to juce::juce_gui_basics. Choose the study ID shown in the gallery.

```cpp
#include "SemaformsElements.h"
semaforms::Element pad { "CTL-01" };
```

Add the component to your editor, give it bounds and connect its onChange callback to your parameters. Drawings use example data. Supply audio processing and host integration separately. The geometry has been tested independently. JUCE compilation and plug-in host behaviour remain unverified.

Each individual and family download contains a reduced header. Use one header per project. Choose the full header when combining families.

## Reuse

Code is BSD-2-Clause. Standalone SVG graphics are CC BY 4.0. Commercial use is welcome with the applicable notices. The SEMAFORMS name and logo are reserved. See [attribution and example credits](ATTRIBUTION.md).
