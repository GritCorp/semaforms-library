# Chaotic Matter · Canvas r1

## Performer actions and mappings

| Object | Default | Other presets | Existing controls |
|---|---|---|---|
| MEC-01 Coupled pendulums | Intermittence | Equilibrium | Coupling and damping control the nonlinear maps; simulated velocity raises energy and instability. |
| WAV-08 Delay coil | Coil | Threshold | Feedback changes recirculation and nonlinearity; turns change coupling and rate. |
| SK-06 Six Voices | Beating | Rupture | Detuning changes instability; separation changes coupling and tonal-state mix. |
| WAV-09 Difference ribbon | Intermittence | Flow, Twin wings, Equilibrium | Detune changes coupling; modulation changes instability and tonal-state mix. |

All offer Classic. The compact selector stays visible when Controls are collapsed. Filter the shelf by **Chaotic** or load **File → Chaotic Matter demo**, then enable Sound. Existing volume, playback speed, 7-limit transpose, pitch drift, mute and pause remain available. Trigger in Controls excites the chaotic processor as well as the existing visual gesture. Presets and initial-state seeds persist with compositions, duplication and undo/redo. Old version-1 compositions without a chaotic preset open on Classic; no storage key or format version changed. Preset topology remains scoped to its object. Existing graphical diagrams remain their original mathematical studies and do not claim to plot the actual chaotic state.

## DSP and resource policy

`src/audio/chaotic-dsp.js` wraps the synthesis core in a dependency-free AudioWorklet factory. Two and six diffusively coupled Hénon-type maps, Lorenz flow using fourth-order Runge–Kutta, and two nonlinear cross-feedback delay lines drive direct-state and resonant carriers, DC rejection, damping, saturation, ADSR and short stereo ambience. There are no source recordings, copyright-derived musical passages, external libraries, precomposed sequences or learned models.

`src/audio/chaotic.js` maps existing controls and simulation values into bounded parameters per object; control updates are smoothed in audio samples. The native Canvas pitch ratio/drift is used without the prototype's extra pitch LFO. Extreme playback speed is bounded by the core's supported rate. State/seed is local to every processor, including duplicates. The engine is not an emulation of a particular hardware synthesizer.

One module registration per shared AudioContext; Blob AudioWorklet → identical generated same-origin worklet → same-DSP ScriptProcessor fallback → Classic if unavailable or voice pool full. Four chaotic slots per context, separate from the four spectral slots, including pending loads and fade-outs. The compressed per-object output feeds the existing per-object audio meter, shared limiter, and capture bus. Fades, shutdown messages, port cleanup and disconnection release slots on pause, mute, removal and preset change. The budget of four simultaneous chaotic plus four simultaneous spectral processors is a conservative initial cap, not a device performance certification.

See the [Canvas guide](README.md) for build and test commands.
