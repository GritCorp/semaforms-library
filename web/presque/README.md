# Presque · VOX-01

[Play Presque](https://zya.is/semaforms/canvas/?element=VOX-01) · [Download Mac Studio 03](https://github.com/GritCorp/semaforms-library/raw/main/web/presque/Presque-Studio-Mac-03.zip) · [Attribution](../../ATTRIBUTION.md)

Enable **Sound** to listen. Two French voices move between recollection and doubt. Choose *La chaise vide*, *La radio* or *L’horloge* in Controls. Reverb, reply gap, placement, speed and pitch are adjustable. Add Presque to a composition from the Voice family on [Canvas](https://zya.is/semaforms/canvas/). The study link keeps a separate local composition.

## Flip right to Voices

- **Recorded** plays 18 rendered lines by Elle and Lui, made with Sound. They work without a model download.
- **Device** generates new exchanges with the symbolic dialogue engine and two local French voices when available. Device speech plays outside the Canvas audio system. Switch back to recordings for effects and recording.
- **Mac Studio** adds Pocket TTS and Mistral Voxtral. Unzip the package, open Presque.command and choose the engine beside Presque in the tab that opens. Leave the launcher running. The first launch may fetch a private Python runtime. Each engine downloads its dependencies and model on first use. Allow several GB of space. Use Controls for presence, optional microphone recognition and WAV auditions. Camera and microphone start off.

The local launcher is for Apple Silicon. It is an unsigned development build. Actual Mac model loading, camera, microphone and live timing still require hardware testing. Windows, Intel Mac and mobile devices can use the browser edition.

## Source

- [Element and playback](../canvas/src/elements/presque.js) · [French text and dialogue rules](../canvas/src/core/presque.js)
- [Voice controls](../canvas/src/ui/dialogue.js) · [Web Audio processing](../canvas/src/audio/dialogue.js) · [18 mono recordings](../canvas/src/audio/takes.js)
- [Mac launcher](Presque.command) · [Local service and model adapters](runtime/)

The [Canvas source](../canvas/) includes the same VOX-01 playback and mixer as the 2 January 2027 browser release. Mac Studio 03 remains a separate download with its own Canvas build. The Mac ZIP includes a standalone Canvas with uncompressed dialogue recordings and the local service. No saved Sound profiles or neural model weights are bundled.

Third-party models have separate terms. The [Mistral Voxtral weights](https://huggingface.co/mistralai/Voxtral-4B-TTS-2603) and [MLX conversion](https://huggingface.co/mlx-community/Voxtral-4B-TTS-2603-mlx-4bit) are for noncommercial evaluation under CC BY-NC 4.0. See [Kyutai Pocket TTS](https://github.com/kyutai-labs/pocket-tts) and its [voice collection](https://huggingface.co/kyutai/tts-voices) for other presets. Check applicable terms before public performance.

For a source checkout, run `python3 prepare.py` here to copy the bundled page and worklets into the source folder. The downloadable ZIP already contains them.
