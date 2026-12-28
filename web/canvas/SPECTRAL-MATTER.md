# Spectral Matter · Canvas r2 (25 December 2026)

The r5 spectral synthesis prototype is now an optional shared material engine in
the existing Canvas. Open **File → Spectral Matter demo**, enable Sound, then
choose a material using the compact menu beside **Controls** on each spectral-enabled object, then open Controls to adjust Freeze window, transpose, pitch
drift, volume, and playback speed. Material choices and these settings persist with the version-1 composition. Zero
freeze window means full-file ping-pong flow; a positive window constrains the
scan around the current position. It is clamped to the source duration.

| Object | Default material | Behaviour affecting synthesis |
| --- | --- | --- |
| SPC-01 Spectral Ridge | VHS (Mechanism) | Sweep centre/excursion, rate, bandwidth and harmonic energy |
| SPC-09 Partial Trails | VHS (Mechanism) | Reference frequency, drift, stretch/scan rate |
| FRQ-01 Harmonic Comb | VHS (Mechanism) | Rolloff → density and pressure; stretch → drift and flow |
| FRQ-08 Partial Forks | VHS (Mechanism) | Inharmonicity → instability; decay → density |
| FRQ-09 Band Diffusion | Air | Diffusion → density, stereo spread and residual friction |
| MEC-04 Resonator Bank | VHS (Mechanism) | Drive plus measured velocity → pressure, density, energy |
| MEC-07 Breathing Shell | Air | Pressure and elasticity; measured velocity → residual/energy |
| MEC-09 Slip Plates | Friction | Friction and measured sliding velocity → noise and scan rate |
| PHY-06 Accretion / Erosion | Friction | Lattice population and particle mobility → density and energy |
| PHY-07 Fracture / Repair | VHS (Mechanism) | Measured fragment motion → pressure, instability, friction and energy |

SPC-01 reads post-gain analyser FFT bins with a logarithmic frequency axis
and keeps a bounded history. SPC-09 uses actual tracked partial IDs and
frequencies sent by the worklet, maintaining identity while tracks survive.
When sound is off, or when the classic engine is selected/fallback is required,
the original illustrative displays remain. The other eight objects retain their
existing visuals and use their controls/simulation to drive the material.

## Source recordings (all CC0 1.0)

The embedded models are sparse fitted trajectories (frequency, stereo
magnitudes/relative phase) and residual-band envelopes, not sampled waveform
loops or neural-network weights. The two pitched recordings are isolated public-domain notes, not performances of compositions.
The three field/foley sources were acquired from the CC0 sound-effect collection mirrored in
[Barty-Bart/motion-graphics, sound-effects licences](https://github.com/Barty-Bart/motion-graphics/blob/main/skills/sound-effects/LICENSES.md).
These are the collection's processed Ogg files, not original WAV masters.
Original author and licence were independently checked on the source pages. The two instrument notes are from the separate VSCO 2 Community Edition library. See also the [repository-wide third-party material notices](../../THIRD_PARTY_NOTICES.md).

- **VHS (Mechanism)** — lucaslima, [VHS Rewind/Forward and Eject](https://freesound.org/people/lucaslima/sounds/339521/), CC0.
- **Air** — leonelmail, [Room Tone In An Apartment Living Room 2](https://freesound.org/people/leonelmail/sounds/329533/), CC0.
- **Friction** — Sadiquecat, [Broomstick whoosh 3 – Quiet – OKM1](https://freesound.org/people/Sadiquecat/sounds/816262/), CC0.
- **Cello** — Versilian Studios (Sam Gossner), VSCO 2 Community Edition, cello section sustained vibrato G2, high velocity layer, CC0. [Upstream](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib), [processed isolated WAV](https://github.com/lidge-ai/music2-gen/blob/aba897a63e87398edec59a54ad88c713ff611111/instruments/strings/samples/susvib_G1_v3_1.wav).
- **Trombone** — Versilian Studios (Sam Gossner), VSCO 2 Community Edition, tenor trombone sustain B-flat2, high velocity layer, CC0. [Upstream](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e/Brass/Tenor%20Trombone/sus), [processed isolated WAV](https://github.com/lidge-ai/music2-gen/blob/aba897a63e87398edec59a54ad88c713ff611111/instruments/brass/samples/tenortbn_sus_As1_v3_1.wav).

The [original CC0 declaration](https://versilian-studios.com/vsco-community/) and [mirror notices](https://github.com/lidge-ai/music2-gen/blob/aba897a63e87398edec59a54ad88c713ff611111/THIRD_PARTY_NOTICES.md) establish provenance. Both downloaded WAV blobs matched the mirror's Git hashes. They are mono 32 kHz, shortened and requantized by the mirror. The fit uses the existing 44.1 kHz DSP analysis, and rejects nominal pitch calibration unless measured harmonic spacing agrees with the mirror's SFZ mapping. The trombone's strongest partial is not its fundamental, so the mapped B-flat2 and measured harmonic spacing calibrate transpose and Partial Trails correctly. Original field/foley fits are unchanged.

[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) permits reuse,
adaptation and redistribution. Credits are retained voluntarily. 

## Build and performance

- `src/audio/spectral-materials.js` stores five fitted models with the source
  paths, SHA-256 digests, excerpts, source credits and normalization gain.
- `src/audio/spectral-dsp.js` is the prototype's continuous-phase partial and
  residual-band DSP, wrapped as a portable worklet module.
- `src/audio/spectral.js` owns one registry per shared AudioContext; a maximum
  of four current or pending single-voice processors, including fade-outs.
  Additional objects use their classic synthesizers, with a status message
  in their Controls panel. Unmuting, pausing, removing or switching material
  releases/reacquires as appropriate. If the inline AudioWorklet is blocked, the hosted
  `spectral-worklet.js` is tried; if AudioWorklet is unavailable, the exact same
  spectral DSP runs in bounded 1024-sample ScriptProcessor blocks (labelled
  buffered). Only if both spectral backends fail is classic selected. This is
  a conservative budget, not a CPU guarantee.
- Worklets feed the same per-object compressor/meter, master and recorder
  path as the classic engine. The hosted worklet is an optional same-origin fallback;
  there are no external scripts, sample downloads or PCM assets.
- Reproduce the models: obtain the three source Ogg files and the two isolated WAV files identified in
  the metadata, name them `vhs.ogg`, `air.ogg`, `swipe.ogg`, `cello.wav`, and `trombone.wav` in a local
  directory, run `node tools/build-materials.mjs <directory>` with ffmpeg,
  then `node build.mjs`. No source audio files are distributed in this repo.
- Use HTTPS or localhost for the best browser support for AudioWorklet. See the [Canvas guide](README.md) for build and test commands.
