# SEMAFORMS

A graphical language for audiovisual instruments by Gritcorp.

[Explore the interactive collection](https://origemdaluz.dns-systems.net/semaforms/) · [Downloads](https://github.com/GritCorp/semaforms-library/releases) · [Attribution](ATTRIBUTION.md)

144 studies across seven families explore how signal, interaction and graphic notation relate. Move the interference slider to turn a clean circle into moving grains, or change the pulse count to see the spacing between hits change around a ring.

## Browser

Serve the web directory over HTTP. For example, run `python3 -m http.server 8000 --directory web` and open http://localhost:8000/. The gallery runs locally. The synth demo, About page and release downloads link to the hosted project.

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
