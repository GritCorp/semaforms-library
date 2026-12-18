export const elements={"SIG-01": {"name": "oscilloscope", "label": "Zoom", "low": 1, "high": 8, "unit": "\u00d7", "action": "Inspect progressively shorter spans of a waveform.", "other": "", "log": false}, "SIG-02": {"name": "stereo overlay", "label": "Delay", "low": 0, "high": 180, "unit": "\u00b0", "action": "Shift the right trace against the left.", "other": "", "log": false}, "SIG-03": {"name": "phase portrait", "label": "Phase", "low": 0, "high": 180, "unit": "\u00b0", "action": "Open a diagonal trace into a stereo orbit.", "other": "", "log": false}, "SIG-04": {"name": "persistence", "label": "Decay", "low": 1, "high": 24, "unit": " traces", "action": "Extend the trail of earlier cycles.", "other": "", "log": false}, "SIG-05": {"name": "transient map", "label": "Threshold", "low": 0, "high": 100, "unit": "%", "action": "Isolate transient peaks above the line.", "other": "", "log": false}, "SIG-06": {"name": "zero crossings", "label": "Cycles", "low": 1, "high": 8, "unit": " cycles", "action": "Follow markers at every zero crossing.", "other": "", "log": false}, "SIG-07": {"name": "correlation", "label": "Correlation", "low": -100, "high": 100, "unit": "%", "action": "Move the peak from opposed to aligned channels.", "other": "", "log": false}, "SIG-08": {"name": "pulse width", "label": "Width", "low": 1, "high": 99, "unit": "%", "action": "Change the high portion of each pulse.", "other": "", "log": false}, "SIG-09": {"name": "mid side", "label": "Side", "low": 0, "high": 100, "unit": "%", "action": "Scale the difference signal below the mid trace.", "other": "", "log": false}, "SIG-10": {"name": "cycle stack", "label": "Depth", "low": 1, "high": 12, "unit": " layers", "action": "Compare successive cycles around the central trace.", "other": "", "log": false}, "SIG-11": {"name": "lissajous", "label": "Ratio", "low": 1, "high": 9, "unit": ":2", "action": "Change the frequency ratio of a Lissajous figure.", "other": "", "log": false}, "SIG-12": {"name": "clipped peaks", "label": "Ceiling", "low": 5, "high": 100, "unit": "%", "action": "Lower the limit to clip more of the peaks.", "other": "", "log": false}, "SIG-13": {"name": "sample slices", "label": "Slice", "low": 1, "high": 12, "unit": " / 12", "action": "Select a slice to inspect its waveform below.", "other": "", "log": false}, "SIG-14": {"name": "waveform fold", "label": "Drive", "low": 1, "high": 8, "unit": "\u00d7", "action": "Fold excursions back at the amplitude limits.", "other": "", "log": false}, "SIG-15": {"name": "phase offset", "label": "Offset", "low": 0, "high": 360, "unit": "\u00b0", "action": "Read the phase difference between two tones.", "other": "", "log": false}, "SPC-01": {"name": "spectral ridge", "label": "Peak", "low": 20, "high": 20000, "unit": " Hz", "action": "Sweep a spectral ridge across a logarithmic axis.", "other": "", "log": true}, "SPC-02": {"name": "filter response", "label": "Cutoff", "low": 20, "high": 20000, "unit": " Hz", "action": "Move the knee of a low-pass response.", "other": "", "log": true}, "SPC-03": {"name": "spectrogram", "label": "Pitch", "low": 0, "high": 100, "unit": "%", "action": "Shift bright harmonic bands through time.", "other": "", "log": false}, "SPC-04": {"name": "harmonic ladder", "label": "Fundamental", "low": 50, "high": 500, "unit": " Hz", "action": "Change the spacing of harmonic partials.", "other": "", "log": false}, "SPC-05": {"name": "octave bands", "label": "Band", "low": 1, "high": 10, "unit": " / 10", "action": "Select an octave band and compare its energy.", "other": "", "log": false}, "SPC-06": {"name": "formants", "label": "Vowel", "low": 0, "high": 100, "unit": "%", "action": "Move the three formant resonances.", "other": "", "log": false}, "SPC-07": {"name": "peak hold", "label": "Hold", "low": 0, "high": 2000, "unit": " ms", "action": "Extend peak memory above the current spectrum.", "other": "", "log": false}, "SPC-08": {"name": "spectral flux", "label": "Flux", "low": 0, "high": 100, "unit": "%", "action": "Increase changes between consecutive spectra.", "other": "", "log": false}, "SPC-09": {"name": "partial trails", "label": "Drift", "low": 0, "high": 100, "unit": "%", "action": "Bend the paths of tracked partials.", "other": "", "log": false}, "SPC-10": {"name": "stereo spread", "label": "Width", "low": 0, "high": 100, "unit": "%", "action": "Widen the stereo field around its centre line.", "other": "", "log": false}, "SPC-11": {"name": "spectral tilt", "label": "Tilt", "low": -6, "high": 6, "unit": " dB/oct", "action": "Pivot the spectrum around its midpoint.", "other": "", "log": false}, "SPC-12": {"name": "comb response", "label": "Delay", "low": 1, "high": 12, "unit": " ms", "action": "Bring cancellation notches closer together.", "other": "", "log": false}, "SPC-13": {"name": "noise floor", "label": "Floor", "low": -96, "high": -24, "unit": " dB", "action": "Raise the noise bed beneath the partials.", "other": "", "log": false}, "SPC-14": {"name": "band energy", "label": "Balance", "low": 0, "high": 100, "unit": "%", "action": "Redistribute energy between low, mid and high bands.", "other": "", "log": false}, "SPC-15": {"name": "centroid", "label": "Highs", "low": 0, "high": 100, "unit": "%", "action": "Watch the centroid move towards brighter partials.", "other": "", "log": false}, "SEQ-01": {"name": "glyph score", "label": "Beat", "low": 1, "high": 16, "unit": " / 16", "action": "Scan voices and highlight sounding signs.", "other": "", "log": false}, "SEQ-02": {"name": "multiple playheads", "label": "Time", "low": 0, "high": 12000, "unit": " ticks", "action": "Compare a forward four-beat loop with a reverse three-beat loop at 1000 ticks per beat.", "other": "", "log": false}, "SEQ-03": {"name": "euclidean rings", "label": "Pulses", "low": 0, "high": 16, "unit": " / 16", "action": "Distribute pulses evenly around sixteen positions.", "other": "", "log": false}, "SEQ-04": {"name": "probability", "label": "Chance", "low": 0, "high": 100, "unit": "%", "action": "Compare a probability threshold with fixed draws.", "other": "", "log": false}, "SEQ-05": {"name": "note lengths", "label": "Length", "low": 1, "high": 16, "unit": " steps", "action": "Extend the note without stretching its sign.", "other": "", "log": false}, "SEQ-06": {"name": "ratchets", "label": "Repeats", "low": 1, "high": 8, "unit": " hits", "action": "Subdivide hits into decaying strikes.", "other": "", "log": false}, "SEQ-07": {"name": "swing", "label": "Swing", "low": 50, "high": 85, "unit": "%", "action": "Delay every second onset.", "other": "", "log": false}, "SEQ-08": {"name": "velocity", "label": "Velocity", "low": 0, "high": 127, "unit": " MIDI", "action": "Raise the centre of a velocity contour.", "other": "", "log": false}, "SEQ-09": {"name": "polymeter", "label": "Meter", "low": 2, "high": 9, "unit": " beats", "action": "Change the second cycle against a four-beat pulse.", "other": "", "log": false}, "SEQ-10": {"name": "gate mask", "label": "Gates", "low": 0, "high": 16, "unit": " / 16", "action": "Open or close parts of the gate pattern.", "other": "", "log": false}, "SEQ-11": {"name": "reverse", "label": "Reverse", "low": 0, "high": 100, "unit": "%", "action": "Read the waveform from right to left.", "other": "", "log": false}, "SEQ-12": {"name": "loop window", "label": "Start", "low": 0, "high": 12, "unit": " beats", "action": "Move a four-beat loop across the phrase.", "other": "", "log": false}, "SEQ-13": {"name": "subdivisions", "label": "Division", "low": 1, "high": 16, "unit": " parts", "action": "Split one beat into equal time intervals.", "other": "", "log": false}, "SEQ-14": {"name": "accents", "label": "Interval", "low": 2, "high": 9, "unit": " steps", "action": "Space strong beats within the phrase.", "other": "", "log": false}, "SEQ-15": {"name": "phase shift", "label": "Phase", "low": 0, "high": 360, "unit": "\u00b0", "action": "Rotate one pulse pattern against another.", "other": "", "log": false}, "CTL-01": {"name": "XY cross", "label": "X", "low": 0, "high": 100, "unit": "%", "action": "Move the crosshair independently on both axes.", "other": "Y", "log": false}, "CTL-02": {"name": "split glyph", "label": "Split", "low": 0, "high": 100, "unit": "%", "action": "Adjust the balance of two halves of a sign.", "other": "", "log": false}, "CTL-03": {"name": "perimeter slider", "label": "Amount", "low": 0, "high": 100, "unit": "%", "action": "Move the handle around the outer scale.", "other": "", "log": false}, "CTL-04": {"name": "bipolar trim", "label": "Trim", "low": -12, "high": 12, "unit": " dB", "action": "Offset a value above or below neutral.", "other": "", "log": false}, "CTL-05": {"name": "two point range", "label": "Low", "low": 0, "high": 100, "unit": "%", "action": "Adjust both range limits without crossing.", "other": "High", "log": false}, "CTL-06": {"name": "vector mixer", "label": "Mix A", "low": 0, "high": 100, "unit": "%", "action": "Redistribute six contributions to the mix.", "other": "", "log": false}, "CTL-07": {"name": "stepped switch", "label": "Position", "low": 1, "high": 6, "unit": " / 6", "action": "Select a discrete waveform step.", "other": "", "log": false}, "CTL-08": {"name": "pressure pad", "label": "Pressure", "low": 0, "high": 100, "unit": "%", "action": "Increase the intensity and reach of the pressure field.", "other": "", "log": false}, "CTL-09": {"name": "ribbon", "label": "Position", "low": 0, "high": 100, "unit": "%", "action": "Move the contact point along the ribbon.", "other": "", "log": false}, "CTL-10": {"name": "concentric dial", "label": "Outer", "low": 0, "high": 100, "unit": "%", "action": "Set the outer and inner controls separately.", "other": "Inner", "log": false}, "CTL-11": {"name": "crossfade", "label": "Blend", "low": 0, "high": 100, "unit": "%", "action": "Crossfade two sources at equal power.", "other": "", "log": false}, "CTL-12": {"name": "gate latch", "label": "Latch", "low": 0, "high": 1, "unit": "", "action": "Compare a momentary gate with a held gate.", "other": "", "log": false}, "CTL-13": {"name": "angle", "label": "Angle", "low": 0, "high": 180, "unit": "\u00b0", "action": "Rotate the pointer across a semicircle.", "other": "", "log": false}, "CTL-14": {"name": "spread", "label": "Spread", "low": 0, "high": 100, "unit": "%", "action": "Separate both sides of a symmetric field.", "other": "", "log": false}, "CTL-15": {"name": "four corners", "label": "X", "low": 0, "high": 100, "unit": "%", "action": "Blend the four corners of a plane.", "other": "Y", "log": false}, "MOD-01": {"name": "breakpoints", "label": "Height", "low": 0, "high": 100, "unit": "%", "action": "Move the breakpoint in height and time.", "other": "Time", "log": false}, "MOD-02": {"name": "attractor", "label": "Orbit", "low": 0, "high": 100, "unit": "%", "action": "Change the separation of two orbit lobes.", "other": "", "log": false}, "MOD-03": {"name": "routing matrix", "label": "Route", "low": 1, "high": 36, "unit": " / 36", "action": "Select a source and destination on the matrix.", "other": "", "log": false}, "MOD-04": {"name": "sample hold", "label": "Interval", "low": 1, "high": 12, "unit": " steps", "action": "Hold each sample across several steps.", "other": "", "log": false}, "MOD-05": {"name": "random walk", "label": "Step", "low": 0, "high": 100, "unit": "%", "action": "Increase the size of each random displacement.", "other": "", "log": false}, "MOD-06": {"name": "envelope", "label": "Attack", "low": 0, "high": 2000, "unit": " ms", "action": "Set the rise time before decay and sustain.", "other": "", "log": false}, "MOD-07": {"name": "slew", "label": "Slew", "low": 0, "high": 100, "unit": "%", "action": "Smooth the edges of a stepped source.", "other": "", "log": false}, "MOD-08": {"name": "LFO bank", "label": "Rate", "low": 1, "high": 8, "unit": " Hz", "action": "Compare sine, triangle, square and saw waves.", "other": "", "log": false}, "MOD-09": {"name": "branching paths", "label": "Branch", "low": 0, "high": 100, "unit": "%", "action": "Separate the destinations of a split path.", "other": "", "log": false}, "MOD-10": {"name": "phase warp", "label": "Warp", "low": 0, "high": 100, "unit": "%", "action": "Distort the orbit with a fourth harmonic.", "other": "", "log": false}, "MOD-11": {"name": "feedback", "label": "Feedback", "low": 0, "high": 100, "unit": "%", "action": "Return more signal into the delay path.", "other": "", "log": false}, "MOD-12": {"name": "curve bias", "label": "Bias", "low": -100, "high": 100, "unit": "%", "action": "Bend the response around a linear reference.", "other": "", "log": false}, "MOD-13": {"name": "sidechain", "label": "Depth", "low": 0, "high": 100, "unit": "%", "action": "Duck the lower trace beneath incoming attacks.", "other": "", "log": false}, "MOD-14": {"name": "quantizer", "label": "Levels", "low": 2, "high": 16, "unit": " levels", "action": "Snap a continuous ramp to discrete levels.", "other": "", "log": false}, "MOD-15": {"name": "macro fan", "label": "Macro", "low": 0, "high": 100, "unit": "%", "action": "Scale the movement of several destinations.", "other": "", "log": false}, "MTR-01": {"name": "six channel peaks", "label": "Input", "low": -60, "high": 6, "unit": " dB", "action": "Compare peak levels across six channels.", "other": "", "log": false}, "MTR-02": {"name": "loudness history", "label": "Window", "low": 1, "high": 30, "unit": " s", "action": "Extend the averaging window over loudness history.", "other": "", "log": false}, "MTR-03": {"name": "stereo balance", "label": "Pan", "low": -100, "high": 100, "unit": "%", "action": "Move the stereo image between left and right.", "other": "", "log": false}, "MTR-04": {"name": "gain reduction", "label": "Threshold", "low": -36, "high": 0, "unit": " dB", "action": "Read attenuation below the zero line.", "other": "", "log": false}, "MTR-05": {"name": "peak hold", "label": "Hold", "low": 0, "high": 5000, "unit": " ms", "action": "Compare held maxima with the live spectrum.", "other": "", "log": false}, "MTR-06": {"name": "headroom", "label": "Level", "low": -36, "high": 0, "unit": " dB", "action": "Inspect the room remaining below full scale.", "other": "", "log": false}, "MTR-07": {"name": "clip count", "label": "Drive", "low": 0, "high": 24, "unit": " dB", "action": "Count peaks crossing the clipping boundary.", "other": "", "log": false}, "MTR-08": {"name": "crest factor", "label": "Peaks", "low": 0, "high": 100, "unit": "%", "action": "Compare peak amplitude to the RMS level.", "other": "", "log": false}, "MTR-09": {"name": "phase LED", "label": "Phase", "low": 0, "high": 180, "unit": "\u00b0", "action": "Read the indicator from aligned to opposed.", "other": "", "log": false}, "MTR-10": {"name": "gate state", "label": "Threshold", "low": 0, "high": 100, "unit": "%", "action": "See when the signal opens the gate.", "other": "", "log": false}, "MTR-11": {"name": "MIDI activity", "label": "Activity", "low": 0, "high": 100, "unit": "%", "action": "Compare note activity across MIDI channels.", "other": "", "log": false}, "MTR-12": {"name": "voice usage", "label": "Voices", "low": 0, "high": 32, "unit": " / 32", "action": "See active slots against available polyphony.", "other": "", "log": false}, "MTR-13": {"name": "transport", "label": "Position", "low": 0, "high": 100, "unit": "%", "action": "Scrub the timeline inside a loop.", "other": "", "log": false}, "MTR-14": {"name": "clock drift", "label": "Drift", "low": -50, "high": 50, "unit": " ms", "action": "Separate a running clock from its reference.", "other": "", "log": false}, "MTR-15": {"name": "buffer load", "label": "Load", "low": 0, "high": 100, "unit": "%", "action": "Read processing time against the buffer limit.", "other": "", "log": false}, "NOT-01": {"name": "Glyph alphabet", "label": "Sign", "low": 1, "high": 12, "unit": " / 12", "action": "Compare the silhouettes of twelve signs.", "other": "", "log": false}, "NOT-02": {"name": "Graphic score", "label": "Duration", "low": 1, "high": 8, "unit": " beats", "action": "Extend the third voice independently of its sign.", "other": "", "log": false}, "NOT-03": {"name": "Duration glyphs", "label": "Length", "low": 1, "high": 8, "unit": " beats", "action": "Read a duration at three time scales.", "other": "", "log": false}, "NOT-04": {"name": "Articulation", "label": "Attack", "low": 0, "high": 100, "unit": "%", "action": "Change the slope into a sustained event.", "other": "", "log": false}, "NOT-05": {"name": "Polyphonic notation", "label": "Voices", "low": 1, "high": 6, "unit": " lines", "action": "Stack independent lines of notation.", "other": "", "log": false}, "NOT-06": {"name": "Gesture notation", "label": "Gesture", "low": 0, "high": 100, "unit": "%", "action": "Change the amplitude of a continuous stroke.", "other": "", "log": false}, "NOT-07": {"name": "Relative notation", "label": "Interval", "low": -6, "high": 6, "unit": " st", "action": "Transpose the central sign relative to its neighbours.", "other": "", "log": false}, "NOT-08": {"name": "Conditional notation", "label": "Condition", "low": 0, "high": 1, "unit": "", "action": "Choose between two branches of a score.", "other": "", "log": false}, "NOT-09": {"name": "Density notation", "label": "Density", "low": 1, "high": 16, "unit": " signs", "action": "Increase the number of signs per phrase.", "other": "", "log": false}, "NOT-10": {"name": "Spatial notation", "label": "Position", "low": 0, "high": 100, "unit": "%", "action": "Move a sound between four loudspeakers.", "other": "", "log": false}, "NOT-11": {"name": "Transformation", "label": "Stage", "low": 1, "high": 6, "unit": " / 6", "action": "Step through transformations of one shape.", "other": "", "log": false}, "NOT-12": {"name": "Hierarchical notation", "label": "Node", "low": 1, "high": 6, "unit": " / 6", "action": "Trace a child back to the parent sign.", "other": "", "log": false}, "NOT-13": {"name": "Generative notation", "label": "Seed", "low": 1, "high": 64, "unit": "", "action": "Generate a repeatable arrangement of signs.", "other": "", "log": false}, "NOT-14": {"name": "Audiovisual notation", "label": "Frame", "low": 1, "high": 16, "unit": " / 16", "action": "Read sound and image cues at the same instant.", "other": "", "log": false}, "NOT-15": {"name": "Open score", "label": "Space", "low": 0, "high": 100, "unit": "%", "action": "Change the spacing of unmetered events.", "other": "", "log": false}, "mixer": {"name": "Mixer", "label": "Selected", "low": 0, "high": 1, "unit": "", "action": "Toggle Mixer.", "other": "", "log": false}, "sequencer": {"name": "Sequencer", "label": "Selected", "low": 0, "high": 1, "unit": "", "action": "Toggle Sequencer.", "other": "", "log": false}, "generator": {"name": "Generator", "label": "Selected", "low": 0, "high": 1, "unit": "", "action": "Toggle Generator.", "other": "", "log": false}, "rhythm": {"name": "Rhythm", "label": "Selected", "low": 0, "high": 1, "unit": "", "action": "Toggle Rhythm.", "other": "", "log": false}, "envelope": {"name": "Compact envelope", "label": "Attack", "low": 0, "high": 2000, "unit": " ms", "action": "Set rise time.", "other": "", "log": false}, "tuning": {"name": "Compact tuning", "label": "Fine", "low": -50, "high": 50, "unit": " ct", "action": "Adjust fine tuning.", "other": "", "log": false}, "lower": {"name": "Compact lower row", "label": "Attack", "low": 0, "high": 100, "unit": "%", "action": "Adjust the compact envelope.", "other": "", "log": false}, "signature": {"name": "Circular sound signature", "label": "Matter", "low": 0, "high": 100, "unit": "%", "action": "Change harmonic body.", "other": "", "log": false}, "interference": {"name": "Animated interference", "label": "Interference", "low": 0, "high": 100, "unit": "%", "action": "Increase noise and distortion.", "other": "", "log": false}, "highlight": {"name": "Shocking Pink", "label": "Role", "low": 1, "high": 8, "unit": "", "action": "Inspect a palette slot.", "other": "", "log": false}, "gain-strip": {"name": "Layer gain and mute", "label": "Gain", "low": -60, "high": 12, "unit": " dB", "action": "Set gain for the selected strip.", "other": "", "log": false}, "level-rings": {"name": "Seven gain rings", "label": "Master", "low": 0, "high": 100, "unit": "%", "action": "Compare layer gains against the master.", "other": "", "log": false}, "lane-score": {"name": "Editable lane score", "label": "Length", "low": 1, "high": 16, "unit": " steps", "action": "Extend the note.", "other": "", "log": false}, "lane-motion": {"name": "Lane and copy controls", "label": "Offset", "low": 0, "high": 100, "unit": "%", "action": "Move the note starts.", "other": "", "log": false}, "lane-commands": {"name": "Phrase actions", "label": "Action", "low": 1, "high": 3, "unit": "", "action": "Select a phrase action.", "other": "", "log": false}, "generator-actions": {"name": "Phrase commands", "label": "Action", "low": 1, "high": 3, "unit": "", "action": "Select a phrase command.", "other": "", "log": false}, "generator-lanes": {"name": "Generation across six lanes", "label": "Notes", "low": 1, "high": 16, "unit": "", "action": "Adjust note count for the third lane.", "other": "", "log": false}, "generator-shapes": {"name": "Generation settings", "label": "Dispersion", "low": 0, "high": 100, "unit": "%", "action": "Spread generated notes.", "other": "", "log": false}, "rhythm-bands": {"name": "Three rhythm grids", "label": "Density", "low": 0, "high": 100, "unit": "%", "action": "Fill three rhythm grids.", "other": "", "log": false}, "rhythm-rows": {"name": "Three direct layer routes", "label": "Route", "low": 1, "high": 3, "unit": "", "action": "Select a layer route.", "other": "", "log": false}, "pulse-ring": {"name": "Euclidean pulse ring", "label": "Pulses", "low": 0, "high": 29, "unit": "", "action": "Distribute hits over 29 steps.", "other": "", "log": false}, "layer-strip": {"name": "Six voice selectors", "label": "Layer", "low": 1, "high": 6, "unit": "", "action": "Select a voice.", "other": "", "log": false}, "sound-parameters": {"name": "Voice parameters", "label": "Matter", "low": 0, "high": 100, "unit": "%", "action": "Change the voice body.", "other": "", "log": false}, "voice-kind": {"name": "Voice kind", "label": "Kind", "low": 1, "high": 2, "unit": "", "action": "Select voice kind.", "other": "", "log": false}, "switches": {"name": "Latch and loop", "label": "Mode", "low": 1, "high": 3, "unit": "", "action": "Select the gate mode.", "other": "", "log": false}, "harmony": {"name": "Harmony and phrase", "label": "Scale", "low": 1, "high": 3, "unit": "", "action": "Select harmony.", "other": "", "log": false}, "rhythm-settings": {"name": "Rhythm controls", "label": "Rotation", "low": 0, "high": 28, "unit": "", "action": "Rotate fourteen hits.", "other": "", "log": false}, "graphic-score": {"name": "Graphic score", "label": "Duration", "low": 1, "high": 8, "unit": " beats", "action": "Extend the third voice.", "other": "", "log": false}, "spectral-ridge": {"name": "Spectral ridge", "label": "Peak", "low": 20, "high": 20000, "unit": " Hz", "action": "Sweep a spectral ridge.", "other": "", "log": true}, "persistence": {"name": "Persistence", "label": "Decay", "low": 1, "high": 24, "unit": " traces", "action": "Change persistence.", "other": "", "log": false}, "xy-cross": {"name": "XY cross", "label": "X", "low": 0, "high": 100, "unit": "%", "action": "Set both axes.", "other": "Y", "log": false}, "heads": {"name": "Multiple playheads", "label": "Time", "low": 0, "high": 12000, "unit": " ticks", "action": "Scrub two loops.", "other": "", "log": false}, "theme-editor": {"name": "Colour editor", "label": "Role", "low": 1, "high": 8, "unit": "", "action": "Select the theme role to edit.", "other": "", "log": false}, "palettes": {"name": "Theme presets", "label": "Role", "low": 1, "high": 8, "unit": "", "action": "Inspect palette roles.", "other": "", "log": false}, "lane-setup": {"name": "Lane setup", "label": "Grid", "low": 1, "high": 4, "unit": "", "action": "Select grid.", "other": "", "log": false}, "generation": {"name": "Phrase generation", "label": "Density", "low": 0, "high": 100, "unit": "%", "action": "Adjust phrase density.", "other": "", "log": false}, "mix-commands": {"name": "Mixer actions", "label": "Action", "low": 1, "high": 3, "unit": "", "action": "Select a mix action.", "other": "", "log": false}, "rhythm-commands": {"name": "Rhythm actions", "label": "Action", "low": 1, "high": 3, "unit": "", "action": "Select a rhythm command.", "other": "", "log": false}, "audition": {"name": "Voice audition", "label": "Frequency", "low": 1, "high": 8, "unit": " cycles", "action": "Preview oscillator shape.", "other": "", "log": false}};
export function draw(g,id,x,y,v,time=0){
const {cos,sin,abs,pow,exp,round,floor,asin,sqrt,log10}=Math;
const pi=3.141592653589793,tau=2*pi;
const P=0,I=1,M=2,H=3,S=4,B=5,R=6;
function frac(a){return a-floor(a);};
function clip(a,lo,hi){return a<lo?lo:a>hi?hi:a;};
function noise(i){return frac(sin(i*45.432+1.23)*43758);};
function bell(a,m,w){return exp(-pow((a-m)/w,2));};
function audio(u){return sin(u*409)*cos(u*3.4*pi)*(.55+.35*sin(26*u)+.1*cos(120*u));};
function energy(u){return .18+.64*bell(u,.22,.11)+.34*bell(u,.53,.05)+.52*bell(u,.8,.14);};
function box(a,b,w,h,col){g.rect(w<0?a+w:a,h<0?b+h:b,abs(w),abs(h),col);};
function line(a,b,d,e,col,w){g.segment(a,b,d,e,col,w);};
function dot(a,b,r,col){g.disc(a,b,r,col);};
function label(s,a,b,col){g.text(s,a,b,col);};
function number(n,a,b,col){g.num(n,a,b,col);};
function arc(a,b,r,start,span,col,w){
 for(let i=0;i<120;i++){let j=start+span*i/120,k=start+span*(i+1)/120;line(a+r*cos(j),b+r*sin(j),a+r*cos(k),b+r*sin(k),col,w);}
};
function ring(a,b,r,col,w){arc(a,b,r,0,tau,col,w);};
function field(){line(74,75,206,75,H,1);line(140,10,140,140,H,1);ring(140,75,57,H,1);};
function grid(){for(let i=0;i<=8;i++)line(20+i*30,20,20+i*30,130,S,1);for(let i=0;i<=4;i++)line(20,22+i*26.5,260,22+i*26.5,S,1);};
function head(a){line(a,18,a,132,R,1);for(let i=0;i<6;i++)box(a-4+i*.65,12+i,8-i*1.3,1,R);};
function orbit(a,b,rx,ry,m,n,phase,col){
 for(let i=0;i<360;i++){let j=tau*i/360,k=tau*(i+1)/360;line(a+rx*sin(m*j),b+ry*sin(n*j+phase),a+rx*sin(m*k),b+ry*sin(n*k+phase),col,1.3);}
};
function glyph(index,a,b,col,size){
 let r=size/2,w=size*.29;
 if(index>=6){index-=6;ring(a,b,r*1.25,col,1);}
 if(index==0)line(a-r,b+r*.48,a+r,b-r*.48,col,w*1.8);
 if(index==1){line(a-r,b+r*.55,a-r*.32,b-r*.55,col,w);line(a-r*.32,b-r*.55,a+r*.32,b+r*.55,col,w);line(a+r*.32,b+r*.55,a+r,b-r*.55,col,w);}
 if(index==2){box(a-w/2,b-r,w,size,col);box(a-r,b-w/2,size,w,col);}
 if(index==3){for(let j=0;j<2;j++){line(a-r+j*r,b-r*.8,a+j*r,b,col,w);line(a+j*r,b,a-r+j*r,b+r*.8,col,w);}}
 if(index==4){line(a-r,b+r*.6,a,b-r*.8,col,w);line(a,b-r*.8,a+r,b+r*.6,col,w);line(a-r,b+r*.6,a+r,b+r*.6,col,w);}
 if(index==5){box(a-r,b-r,w,size,col);box(a+r-w,b-r,w,size,col);box(a-r,b+r-w,size,w,col);}
};
function choices(first,next,last,selected){
 for(let i=0;i<3;i++){box(20+80*i,50,78,50,i+1==selected?B:S);label(i==0?first:i==1?next:last,59+80*i,75,i+1==selected?P:I);}
};

    if(id=="SIG-01"){
        grid(); for(let i=0;i<240;i++){let u=i/240.; line(20+i,75+52*audio(u/v),21+i,75+52*audio((u+1./240)/v),I,1);} head(140);
        return;
    }
    if(id=="SIG-02"){
        grid();for(let j=0;j<2;j++)for(let i=0;i<240;i++){let a=i*.068+j*x*pi;line(20+i,75+39*sin(a),21+i,75+39*sin(a+.068),j?B:M,1.8);}
        return;
    }
    if(id=="SIG-03"){
        field();for(let j=0;j<8;j++)orbit(140,75,48+j,48+j,1,1,x*pi,j==7?B:H);
        return;
    }
    if(id=="SIG-04"){
        field();for(let j=0;j<v;j++)orbit(140,75,58,43,1,1,.65+(v-j-1)*.063,j==v-1?B:j<v/2?S:H);
        return;
    }
    if(id=="SIG-05"){
        grid();for(let i=0;i<120;i++){let a=.05+.9*noise(floor(i/10.))*exp(-(i%10)*.22)+.04*noise(i);box(20+2*i,112,1.5,-84*a,a>x?B:M);if(a>x&&i%10==0)box(20+2*i,121,5,7,I);}line(20,112-84*x,260,112-84*x,R,1);
        return;
    }
    if(id=="SIG-06"){
        grid();for(let i=0;i<240;i++)line(20+i,75+40*sin(i*tau*v/240),21+i,75+40*sin((i+1)*tau*v/240),I,1.5);
for(let i=0;i<=v*2;i++)dot(20+120*i/v,75,3,B);
        return;
    }
    if(id=="SIG-07"){
        grid();for(let j=0;j<7;j++)for(let i=0;i<240;i++){let w=.05+.012*j;line(20+i,122-90*bell(i/240.,x,w),21+i,122-90*bell((i+1)/240.,x,w),j==6?B:H,1.3);}head(20+240*x);
        return;
    }
    if(id=="SIG-08"){
        grid();for(let i=0;i<4;i++){let a=20+i*60,b=a+.6*v;line(a,110,a,36,I,1);line(a,36,b,36,B,3);line(b,36,b,110,I,1);line(b,110,a+60,110,I,1);}
        return;
    }
    if(id=="SIG-09"){
        grid();for(let i=0;i<240;i++){let u=i/240.;line(20+i,45+29*audio(u),21+i,45+29*audio(u+1./240),I,1);line(20+i,106+29*x*audio(1-u),21+i,106+29*x*audio(1-u-1./240),B,1);}
        return;
    }
    if(id=="SIG-10"){
        for(let j=0;j<=2*v;j++)for(let i=0;i<240;i++){let a=i*pi/60+j*.05,b=75+(j-v)*3.3;line(20+i,b+20*sin(a),21+i,b+20*sin(a+pi/60),j==v?B:H,j==v?2:1);}
        return;
    }
    if(id=="SIG-11"){
        field();orbit(140,75,57,57,v,2,.75,B);
        return;
    }
    if(id=="SIG-12"){
        grid();for(let i=0;i<240;i++){let a=audio(i/240.),b=audio((i+1)/240.);line(20+i,75-58*a,21+i,75-58*b,H,1);line(20+i,75-58*clip(a,-v/100,v/100),21+i,75-58*clip(b,-v/100,v/100),I,1);}
for(let j=-1;j<2;j+=2)line(20,75+j*.58*v,260,75+j*.58*v,B,1);
        return;
    }
    if(id=="SIG-13"){
        box(20*v,20,20,68,S);for(let i=0;i<240;i++){let u=i/240.;line(20+i,54+32*audio(u),21+i,54+32*audio(u+1./240),I,1);line(20+i,112+19*audio((u+v-1)/12),21+i,112+19*audio((u+v-1+1./240)/12),B,1.5);}head(20*v);
        return;
    }
    if(id=="SIG-14"){
        grid();for(let i=0;i<240;i++)line(20+i,75-32*asin(sin(v*sin(i*pi/80))),21+i,75-32*asin(sin(v*sin((i+1)*pi/80))),B,2);
        return;
    }
    if(id=="SIG-15"){
        for(let j=0;j<2;j++)for(let i=0;i<240;i++){let a=i*pi/60+j*x*tau;line(20+i,51-29*sin(a),21+i,51-29*sin(a+pi/60),j?B:M,1.7);}ring(140,111,20,H,1);line(140,111,140+20*cos(x*tau),111-20*sin(x*tau),B,2);
        return;
    }
    if(id=="SPC-01"){
        for(let j=0;j<13;j++){let last=85+j*3;for(let i=0;i<=240;i++){let a=85+j*3.5-(44+j*2)*bell(i/240.,x+.07*sin((12-j)*.32),.077)-5*sin(i*.15+j*.4)-2*cos(i*.41+j);if(i)line(19+i,last,20+i,a,j==12?B:j<6?H:M,1.2);last=a;}}head(20+240*x);
        return;
    }
    if(id=="SPC-02"){
        grid();for(let j=0;j<4;j++){let last=35;for(let i=0;i<=240;i++){let u=i/240.,a=35+92*clip((u-x)*(1.3+j*.8),0,1)-j*5*bell(u,x,.04);if(i)line(19+i,last,20+i,a,j==3?B:H,1.5);last=a;}}head(20+240*x);
        return;
    }
    if(id=="SPC-03"){
        for(let i=0;i<80;i++)for(let j=0;j<36;j++){let a=3.5+7*x+.6*sin(i*.15),d=abs(j-round(j/a)*a);box(20+i*3,128-j*3,3,3,d<.58?B:d<1?M:noise(i*j)>.45?S:H);}
        return;
    }
    if(id=="SPC-04"){
        for(let i=0;i<16;i++){let a=(i+1)*v*.03;box(20,126-i*7,a,3,i?M:B);dot(20+a,127-i*7,2,i?I:B);}
        return;
    }
    if(id=="SPC-05"){
        for(let i=0;i<10;i++){let h=110*energy(i/10.);box(23+24*i,130,17,-h,i==v-1?B:H);box(23+24*i,126-h,17,2,I);}
        return;
    }
    if(id=="SPC-06"){
        let last=122;for(let i=0;i<=240;i++){let u=i/240.,a=122-64*(bell(u,.10+.19*x,.058)+bell(u,.54-.15*x,.058)+bell(u,.67+.22*x,.058))+3*sin(92*u);if(i)line(19+i,last,20+i,a,I,2);last=a;}for(let i=0;i<3;i++)dot(20+240*(i==0?.10+.19*x:i==1?.54-.15*x:.67+.22*x),51,4,B);
        return;
    }
    if(id=="SPC-07"){
        grid();for(let i=0;i<80;i++){let a=86*energy(i/80.)*(.4+.6*noise(i));box(20+i*3,128,2,-a,H);box(20+i*3,126-a-34*x*noise(i+11),2,2,B);}
        return;
    }
    if(id=="SPC-08"){
        for(let i=0;i<60;i++){let a=45*energy(i/60.);box(20+4*i,125,3,-a,H);box(20+4*i,125-a,3,-x*65*pow(noise(i),3),B);}
        return;
    }
    if(id=="SPC-09"){
        grid();for(let j=0;j<6;j++){let last=122-j*17;for(let i=0;i<=240;i++){let a=122-j*17+x*10*sin(i*.04+j)+x*5*cos(i*.065-j);if(i)line(19+i,last,20+i,a,j==2?B:M,1.6);last=a;}}
        return;
    }
    if(id=="SPC-10"){
        field();for(let i=0;i<680;i++){let a=(noise(i)-.5)*82,d=(noise(i+721)-.5)*x*50;dot(140+a+d,75-a+d,1,i%7?M:B);}
        return;
    }
    if(id=="SPC-11"){
        grid();for(let i=0;i<240;i++)line(20+i,75-(i-120)*v/15+18*(noise(i)-.5),21+i,75-(i-119)*v/15+18*(noise(i+1)-.5),M,1);line(20,75+v*8,260,75-v*8,B,2);dot(140,75,3,I);
        return;
    }
    if(id=="SPC-12"){
        grid();let last=30;for(let i=0;i<=720;i++){let a=30-40*log10(.005+abs(cos(i*v*pi/720)));if(i)line(20+(i-1)/3.,last,20+i/3.,a,B,1.5);last=a;}
        return;
    }
    if(id=="SPC-13"){
        grid();for(let i=0;i<240;i++){let a=124-72*x-28*bell(i/240.,.41,.018);line(20+i,a-11*noise(i),21+i,a-11*noise(i+1),I,1);}line(20,119-72*x,260,119-72*x,B,1);
        return;
    }
    if(id=="SPC-14"){
        for(let i=0;i<3;i++){let a=i==0?1-x:i==1?1-abs(2*x-1):x;label(i==0?"Low":i==1?"Mid":"High",41,38+i*37,I);box(69,32+i*37,188,12,S);box(69,32+i*37,188*a,12,i==1?B:I);}
        return;
    }
    if(id=="SPC-15"){
        let sum=0,moment=0;for(let i=0;i<80;i++){let u=i/80.,a=.06+(1-x)*bell(u,.19,.12)+x*bell(u,.82,.12);sum+=a;moment+=a*u;box(20+3*i,126,2,-90*a,M);}head(20+240*moment/sum);dot(20+240*moment/sum,74,4,B);
        return;
    }
    if(id=="SEQ-01"){
        grid();for(let j=0;j<6;j++){glyph(j,10,26+19*j,I,10);for(let i=0;i<16;i++)if((i+j*2)%(j%3+3)==0)glyph(j,27+i*15,26+19*j,i==v-1?B:M,11);}head(27+(v-1)*15);
        return;
    }
    if(id=="SEQ-02"){
        grid();for(let j=0;j<2;j++){let a=j?1-frac(x*4):frac(x*3);for(let i=0;i<4-j;i++)box(20+60*i,41+j*55,54,10,H);let h=20+a*(240-60*j);line(h,20+j*55,h,72+j*55,j?B:R,2);label(j?"B":"A",h,14+j*55,I);}
        return;
    }
    if(id=="SEQ-03"){
        for(let j=0;j<3;j++){let r=27+15*j;ring(140,75,r,H,1);for(let i=0;i<16;i++){let a=tau*i/16,k=j==1?v:j==2?7:3;dot(140+r*sin(a),75-r*cos(a),frac(i*k/16.)<k/16.?4:1,j==1?B:I);}}
        return;
    }
    if(id=="SEQ-04"){
        for(let i=0;i<16;i++){let a=noise(i+1);box(21+i*15,128,10,-104*a,a<=x?B:H);}line(20,128-104*x,260,128-104*x,R,1.5);
        return;
    }
    if(id=="SEQ-05"){
        for(let i=0;i<6;i++){glyph(i,19,25+i*20,I,11);box(33,22+i*20,(i==2?v:2+i*2)*14,6,i==2?B:H);}dot(33+v*14,65,4,R);
        return;
    }
    if(id=="SEQ-06"){
        for(let j=0;j<4;j++)for(let i=0;i<v;i++){let a=20+60*j+60*i/v,h=90-60*i/v;line(a,122,a,122-h,j==1?B:I,2);line(a,122-h,a+50/v,122,M,1);}
        return;
    }
    if(id=="SEQ-07"){
        grid();for(let i=0;i<8;i++){let a=20+30*i;dot(a,50,3,I);line(a+15,55,a+v*.3,95,H,1);dot(a+v*.3,100,4,B);}head(110+v*.3);
        return;
    }
    if(id=="SEQ-08"){
        for(let i=0;i<48;i++){let h=12+noise(i)*21+x*78*bell(i,24,9);box(20+5*i,128,3,-h,i==24?B:M);}dot(141,110-78*x,4,B);
        return;
    }
    if(id=="SEQ-09"){
        for(let j=0;j<3;j++)for(let i=0;i<24;i++){let k=j==0?4:j==1?v:3;box(20+10*i,32+j*36,8,15,frac(i/k)==0?j==1?B:I:S);}
        return;
    }
    if(id=="SEQ-10"){
        let last=108;for(let i=0;i<16;i++){let h=(i*7)%16<v?40:108;line(20+i*15,last,20+i*15,h,I,1);line(20+i*15,h,35+i*15,h,h==40?B:M,2);box(20+i*15,120,13,6,h==40?B:H);last=h;}
        return;
    }
    if(id=="SEQ-11"){
        for(let i=0;i<240;i++)line(20+i,70+44*audio(i/240.),21+i,70+44*audio((i+1)/240.),i>=240*(1-x)?B:M,1);head(260-240*x);line(260,132,260-240*x,132,B,3);
        return;
    }
    if(id=="SEQ-12"){
        box(20+15*v,20,60,110,S);for(let i=0;i<240;i++)line(20+i,73+45*audio(i/240.),21+i,73+45*audio((i+1)/240.),I,1);for(let j=0;j<2;j++)line(20+15*v+j*60,20,20+15*v+j*60,130,B,2);box(20+15*v,128,60,3,B);
        return;
    }
    if(id=="SEQ-13"){
        for(let i=0;i<v;i++){let h=75+(i-(v-1)/2)*7;line(20,75,240,h,H,1);dot(240,h,2,B);box(20+240*i/v,133,204/v,4,I);}
        return;
    }
    if(id=="SEQ-14"){
        for(let i=0;i<16;i++){let a=frac(i/v)==0?1:.32;line(27+i*15,115,27+i*15,115-a*80,M,2);dot(27+i*15,115-a*80,a*4+1,a==1?B:I);}
        return;
    }
    if(id=="SEQ-15"){
        for(let j=0;j<2;j++){let r=38+18*j;ring(140,75,r,H,1);for(let i=0;i<8;i++){let a=tau*(i/8.+j*x);dot(140+r*sin(a),75-r*cos(a),i?2.5:6,j?B:I);}}
        return;
    }
    if(id=="CTL-01"){
        grid();let a=20+240*x,b=128-106*y;line(a,18,a,b-5,B,1);line(a,b+5,a,132,B,1);line(14,b,a-5,b,B,1);line(a+5,b,266,b,B,1);ring(a,b,4,R,1.6);
        return;
    }
    if(id=="CTL-02"){
        for(let j=0;j<4;j++){let a=24+j*30;glyph(j,35,a,I,17);box(58,a-6,188,12,H);box(58,a-6,188*x,12,j==2?B:I);dot(58+x*188,a,3,R);}
        return;
    }
    if(id=="CTL-03"){
        for(let i=0;i<=60;i++){let a=pi*(.75+1.5*i/60.);line(140+53*cos(a),75+53*sin(a),140+60*cos(a),75+60*sin(a),i<=60*x?B:H,2);}arc(140,75,44,pi*.75,pi*1.5*x,I,3);dot(140+44*cos(pi*(.75+1.5*x)),75+44*sin(pi*(.75+1.5*x)),5,B);
        return;
    }
    if(id=="CTL-04"){
        grid();line(140,18,140,132,I,1);box(134,75,12,-53*(2*x-1),B);box(120,126-106*x,40,4,I);line(80,75,200,75,R,1);
        return;
    }
    if(id=="CTL-05"){
        line(20,60,260,60,H,2);line(20+x*240,60,20+y*240,60,B,4);for(let j=0;j<2;j++){let a=20+(j?y:x)*240;box(a-4,51,8,18,I);}for(let i=0;i<48;i++)box(20+i*5,124,3,-energy(i/48.)*52,i>=48*x&&i<=48*y?B:H);
        return;
    }
    if(id=="CTL-06"){
        for(let i=0;i<6;i++){let a=i*tau/6,b=a+tau/6,r=10+50*(i?noise(i)*(1-x):x),s=10+50*(i==5?x:noise(i+1)*(1-x));line(140,75,140+61*sin(a),75-61*cos(a),H,1);line(140+r*sin(a),75-r*cos(a),140+s*sin(b),75-s*cos(b),I,1.5);dot(140+r*sin(a),75-r*cos(a),i?3:5,i?I:B);}
        return;
    }
    if(id=="CTL-07"){
        for(let j=1;j<=6;j++){let a=11+j*19;dot(25,a,4,j==v?B:H);for(let i=0;i<100;i++){let k=floor(i*j*.02);box(44+i*2,a-(frac(k*.5)>.1?6:0),2,2,j==v?B:M);}}
        return;
    }
    if(id=="CTL-08"){
        for(let j=0;j<21;j++)for(let i=0;i<45;i++){let a=x*bell(i,24,3+12*x)*bell(j,9,2+6*x);dot(30+5*i,25+5*j,.7+1.8*a,a>.42?B:a>.1?I:H);}
        return;
    }
    if(id=="CTL-09"){
        for(let j=-7;j<=7;j++)for(let i=0;i<120;i++){let a=i/120.;line(20+i*2,75+j*6*sin(pi*(a-x)),22+i*2,75+j*6*sin(pi*(a-x+1./120)),j?M:B,1);}dot(20+240*x,75,5,B);
        return;
    }
    if(id=="CTL-10"){
        for(let j=0;j<2;j++){let r=56-21*j;ring(140,75,r,S,7);arc(140,75,r,-pi/2,tau*(j?y:x),j?I:B,7);}
        return;
    }
    if(id=="CTL-11"){
        grid();for(let i=0;i<2;i++){for(let j=0;j<120;j++){let a=pi*j/240+i*pi/2;line(20+j*2,126-100*abs(cos(a)),22+j*2,126-100*abs(cos(a+pi/240)),i?B:I,2);}dot(20+240*x,126-100*abs(cos(pi*(x+i)/2)),4,R);}head(20+240*x);
        return;
    }
    if(id=="CTL-12"){
        for(let i=0;i<16;i++){box(20+i*15,46,14,i%4==0?-20:3,M);box(20+i*15,105,14,v?i%8<4?-28:3:i%4==0?-28:3,B);}label(v?"Held":"Momentary",140,129,I);
        return;
    }
    if(id=="CTL-13"){
        arc(140,120,94,pi,pi,I,1.5);line(46,120,234,120,H,1);line(140,120,140-94*cos(x*pi),120-94*sin(x*pi),B,2);dot(140-94*cos(x*pi),120-94*sin(x*pi),5,I);
        return;
    }
    if(id=="CTL-14"){
        for(let j=1;j<=10;j++)orbit(140,75,12+9*j*x,5*j,1,2,0,j==10?B:H);
        return;
    }
    if(id=="CTL-15"){
        let a=20+240*x,b=128-106*y;for(let i=0;i<4;i++){let h=i%2?260:20,k=i<2?128:22,w=(i%2?x:1-x)*(i<2?1-y:y);line(h,k,a,b,M,1);dot(h,k,3+w*12,I);}dot(a,b,5,B);
        return;
    }
    if(id=="MOD-01"){
        grid();let a=68+144*y,b=128-106*x;line(20,115,56,60,I,2);line(56,60,a,b,B,2);line(a,b,224,98,B,2);line(224,98,260,32,I,2);dot(56,60,3,I);dot(a,b,5,R);dot(224,98,3,I);
        return;
    }
    if(id=="MOD-02"){
        for(let i=0;i<18;i++)orbit(140,75,42+i*3,32+i,1,2,x*2.7+.02*i,i==17?B:H);
        return;
    }
    if(id=="MOD-03"){
        for(let j=0;j<6;j++){glyph(j,32,25+20*j,I,12);for(let i=0;i<6;i++){let a=65+31*i,b=25+20*j;ring(a,b,5,M,1);if((i*3+j)%7==1)dot(a,b,3,I);if(v==j*6+i+1){dot(a,b,6,B);line(45,b,a,b,B,1);line(a,b,a,10,B,1);}}}
        return;
    }
    if(id=="MOD-04"){
        grid();let last=75;for(let i=0;i<48;i++){let a=120-88*noise(floor(i/v)+2);line(20+i*5,last,20+i*5,a,I,1);box(20+i*5,a,5,2,B);last=a;}
        return;
    }
    if(id=="MOD-05"){
        grid();let last=75;for(let i=0;i<120;i++){let a=clip(last+(noise(i)-.5)*x*32,23,126);line(20+i*2,last,22+i*2,a,i<60?M:B,1.6);last=a;}
        return;
    }
    if(id=="MOD-06"){
        grid();let a=24+110*x;line(20,126,a,25,B,2);line(a,25,156,76,I,2);line(156,76,210,76,I,2);line(210,76,260,126,I,2);dot(a,25,4,B);dot(156,76,3,I);dot(210,76,3,I);
        return;
    }
    if(id=="MOD-07"){
        grid();let last=107;for(let i=0;i<240;i++){let h=i%60<30?35:107,a=last+(h-last)/(1+33*x);box(20+i,h,1,2,H);line(20+i,last,21+i,a,B,2);last=a;}
        return;
    }
    if(id=="MOD-08"){
        for(let j=0;j<4;j++){let last=30+j*30;for(let i=0;i<240;i++){let u=frac(i*v/240),a=30+j*30+11*(j==0?sin(tau*u):j==1?4*abs(u-.5)-1:j==2?u<.5?1:-1:2*u-1);line(20+i,last,21+i,a,j==1?B:I,1.4);last=a;}}
        return;
    }
    if(id=="MOD-09"){
        for(let j=-1;j<=1;j+=2){let a=75+j*31*x;line(24,75,122,a,I,2);dot(122,a,4,I);for(let i=-1;i<=1;i+=2){let b=a+i*23*x;line(122,a,250,b,j==1?M:B,1.5);dot(250,b,3,B);}}dot(24,75,4,I);
        return;
    }
    if(id=="MOD-10"){
        field();for(let i=0;i<360;i++){let a=i*tau/360,b=(i+1)*tau/360,r=46+15*x*sin(4*a),s=46+15*x*sin(4*b);line(140+r*cos(a),75+r*sin(a),140+s*cos(b),75+s*sin(b),B,2);}
        return;
    }
    if(id=="MOD-11"){
        line(30,40,250,40,I,1);line(215,40,215,65,M,1);line(215,65,58,65,B,1+3*x);line(58,65,58,40,M,1);dot(58,40,4,I);dot(215,40,4,I);for(let i=0;i<12;i++)box(25+i*20,129,8,-49*pow(x,i),i?B:I);
        return;
    }
    if(id=="MOD-12"){
        grid();line(20,128,260,22,H,1);let last=128;for(let i=1;i<=240;i++){let a=128-106*pow(i/240.,pow(5,v/100));line(19+i,last,20+i,a,B,2);last=a;}
        return;
    }
    if(id=="MOD-13"){
        for(let i=0;i<240;i++){let a=exp(-(i%60)*.065);box(20+i,42,1,a*26*sin(i*2.),I);box(20+i,83+42*a*x,1,2,B);}line(20,83,260,83,H,1);
        return;
    }
    if(id=="MOD-14"){
        grid();line(20,128,260,22,H,1);for(let i=0;i<v;i++){let a=128-106*i/(v-1);box(20+240*i/v,a,240/v,2,B);if(i)line(20+240*i/v,a,20+240*i/v,a+106/(v-1),I,1);}
        return;
    }
    if(id=="MOD-15"){
        for(let j=-4;j<=4;j++){let last=75;for(let i=1;i<=120;i++){let a=75+13*j*x*(1-cos(pi*i/120))/2;line(18+i*2,last,20+i*2,a,j==3?B:M,1.4);last=a;}dot(260,last,3,j==3?B:I);}dot(20,75,4,I);
        return;
    }
    if(id=="MTR-01"){
        for(let j=0;j<6;j++){glyph(j,40+j*40,137,I,10);let h=clip(x*(.62+noise(j)*.58),0,1);for(let i=0;i<21;i++)box(29+j*40,121-i*5,22,4,i>=21*h?S:i>18?R:j==2?B:I);box(29+j*40,115-100*h,22,2,B);}
        return;
    }
    if(id=="MTR-02"){
        grid();let last=73;for(let i=0;i<240;i++){let a=70+21*sin(i*.08)+46*(noise(i)-.5),b=last+(a-last)/v;line(20+i,105,20+i,a,H,1);line(20+i,last,21+i,b,B,2);last=b;}
        return;
    }
    if(id=="MTR-03"){
        field();for(let i=0;i<12;i++)orbit(90+100*x,75,22+i*2,36+i*1.5,1,1,pi*x,i==11?B:H);label("L",36,75,I);label("R",244,75,I);
        return;
    }
    if(id=="MTR-04"){
        line(20,23,260,23,I,1);for(let i=0;i<60;i++){let a=clip(energy(i/60.)+.23*noise(i)-x,0,1);box(20+i*4,24,3,100*a,i%10?M:B);}line(20,128-x*100,260,128-x*100,R,1);
        return;
    }
    if(id=="MTR-05"){
        for(let i=0;i<48;i++){let a=74*energy(i/48.)*(.6+.4*noise(i));box(20+5*i,128,4,-a,H);box(20+5*i,123-a-33*x*noise(i+12),4,2,B);}
        return;
    }
    if(id=="MTR-06"){
        for(let i=0;i<36;i++)box(32,127-3*i,130,2,i<36*x?i>32?R:I:S);line(172,22,172,128-106*x,B,2);number(-v,206,75,B);label("dB",233,75,M);
        return;
    }
    if(id=="MTR-07"){
        let count=0;for(let i=0;i<72;i++){let h=24+noise(i)*89*x;if(h>86)count++;box(20+i*3.3,129,2,-h,h>86?R:M);}line(20,43,260,43,I,1);number(count,140,10,B);
        return;
    }
    if(id=="MTR-08"){
        let sum=0,peak=0;for(let i=0;i<120;i++){let a=.21+.12*noise(i)+x*.65*pow(noise(i+1),7);sum+=a*a;if(a>peak)peak=a;box(20+i*2,129,2,-a*108,H);}line(20,129-108*sqrt(sum/120),260,129-108*sqrt(sum/120),B,2);line(20,129-108*peak,260,129-108*peak,I,1);
        return;
    }
    if(id=="MTR-09"){
        field();orbit(140,75,50,50,1,1,x*pi,M);for(let i=0;i<11;i++)dot(235,125-10*i,3,i==round(10*x)?x>.5?R:B:H);
        return;
    }
    if(id=="MTR-10"){
        grid();for(let i=0;i<120;i++){let a=energy(i/120.)+.14*noise(i);box(20+2*i,108,2,-83*a,a>x?B:H);if(a>x)box(20+2*i,120,2,7,I);}line(20,108-83*x,260,108-83*x,R,1);
        return;
    }
    if(id=="MTR-11"){
        for(let j=0;j<6;j++){glyph(j,16,24+j*20,I,11);for(let i=0;i<32;i++)box(32+i*7,20+j*20,5,9,noise(32*j+i)<x?j==2?B:I:S);}
        return;
    }
    if(id=="MTR-12"){
        for(let i=0;i<32;i++)box(26+i%8*30,24+floor(i/8.)*28,22,18,i<v?i==v-1?B:I:S);
        return;
    }
    if(id=="MTR-13"){
        for(let i=0;i<240;i++)line(20+i,73+45*audio(i/240.),21+i,73+45*audio((i+1)/240.),I,1);box(55,20,170,3,B);head(55+170*x);glyph(3,140,133,I,14);
        return;
    }
    if(id=="MTR-14"){
        grid();for(let i=0;i<12;i++){let a=25+i*19;line(a,33,a,62,I,2);line(a,62,a+i*v/24,88,H,1);line(a+i*v/24,88,a+i*v/24,117,B,2);}
        return;
    }
    if(id=="MTR-15"){
        for(let i=0;i<3;i++){let r=36+10*i;ring(140,75,r,S,5);arc(140,75,r,-pi/2,tau*x*(1-.12*i),i?I:x>.9?R:B,5);}number(v,140,75,I);
        return;
    }
    if(id=="NOT-01"){
        for(let i=0;i<12;i++){let a=40+40*(i%6),b=i<6?45:105;glyph(i,a,b,i==v-1?B:I,i==v-1?25:17);if(i==v-1)box(a-14,b+19,28,2,B);}
        return;
    }
    if(id=="NOT-02"){
        grid();for(let i=0;i<4;i++){glyph(i,31,31+i*30,I,14);glyph(i,67,31+i*30,i==2?B:I,14);box(78,28+i*30,i==2?22*v:22*(i+1),6,i==2?B:M);}dot(78+22*v,91,4,R);
        return;
    }
    if(id=="NOT-03"){
        for(let j=0;j<3;j++){glyph(0,40,36+j*40,I,17);box(57,34+j*40,v*(6+9*j),4,j==1?B:M);line(57+v*(6+9*j),27+j*40,57+v*(6+9*j),45+j*40,I,1);}
        return;
    }
    if(id=="NOT-04"){
        let a=30+168*x;line(20,65,a,23,B,2);line(a,23,260,23,I,2);dot(a,23,4,B);line(20,87,260-a+20,87,I,2);line(280-a,87,260,129,B,2);dot(280-a,87,4,B);
        return;
    }
    if(id=="NOT-05"){
        for(let j=0;j<v;j++)for(let i=0;i<6;i++)glyph((i+3*j)%12,35+i*42,24+20*j,j==v-1?B:I,12);
        return;
    }
    if(id=="NOT-06"){
        for(let i=0;i<240;i++){let a=i*.062;line(20+i,75-49*x*sin(a),21+i,75-49*x*sin(a+.062),i<130?I:B,2+9*abs(cos(a)));}
        return;
    }
    if(id=="NOT-07"){
        for(let i=0;i<3;i++){let h=75-8*v;line(40,75,140,h,H,1);line(140,h,240,75,H,1);glyph(i,i*100+40,i==1?h:75,i==1?B:I,18);}number(v,140,12,B);
        return;
    }
    if(id=="NOT-08"){
        glyph(1,29,75,I,14);for(let j=0;j<2;j++){let h=40+70*j;line(50,75,114,h,j==v?B:H,2);for(let i=0;i<4;i++)glyph(i+j*3,122+i*42,h,j==v?B:H,15);}
        return;
    }
    if(id=="NOT-09"){
        for(let j=0;j<3;j++){let k=1+floor((v-1)*(j+1)/3);for(let i=0;i<k;i++)glyph(2,20+240*(i+.5)/k,34+41*j,j==2?B:I,10);}
        return;
    }
    if(id=="NOT-10"){
        for(let i=0;i<4;i++){let a=i%2?247:33,b=i<2?31:119;ring(a,b,12,H,1);dot(a,b,3,I);}for(let i=0;i<=100;i++)dot(33+2.14*i,75+38*sin(i*.0628),1,H);glyph(2,33+214*x,75+38*sin(tau*x),B,17);
        return;
    }
    if(id=="NOT-11"){
        line(38,109,238,109,H,1);for(let i=0;i<6;i++){glyph(i,38+i*40,62,i==v-1?B:M,i==v-1?26:14);dot(38+i*40,109,3,i==v-1?B:M);}
        return;
    }
    if(id=="NOT-12"){
        glyph(2,140,20,I,15);for(let j=0;j<3;j++){let a=60+j*80;line(140,30,a,67,j==floor((v-1)/2)?B:H,1.5);glyph(j,a,67,I,13);for(let i=0;i<2;i++){let h=a-20+40*i,k=2*j+i;line(a,76,h,109,k==v-1?B:H,1.5);glyph(k,h,119,k==v-1?B:I,14);}}
        return;
    }
    if(id=="NOT-13"){
        for(let i=0;i<24;i++)glyph(floor(noise(v*24+i)*12),34+i%8*30,36+floor(i/8.)*40,i%5?I:B,15);
        return;
    }
    if(id=="NOT-14"){
        grid();for(let j=0;j<4;j++)for(let i=0;i<16;i++)if(i%3==j||j==3)glyph(i+j,27+15*i,33+j*28,i==v-1?B:I,11);head(27+15*(v-1));
        return;
    }
    if(id=="NOT-15"){
        for(let i=0;i<7;i++){let a=140+(i-3)*(14+21*x),b=75+35*sin(i*2.);line(a,75,a,b,H,1);glyph(i,a,b,i==2?B:I,17+noise(i)*12);}line(18,75,262,75,M,1);
        return;
    }
    if(id=="mixer"){
        for(let i=0;i<3;i++){let a=92+48*i;line(a,21,a,129,v?B:I,4);box(a-18,i==0?84:i==1?39:63,36,15,v?B:I);}
        return;
    }
    if(id=="sequencer"){
        for(let i=0;i<4;i++){let a=71+36*i;box(a,60,27,30,v?B:I);if(i%2)box(a+4,64,19,22,P);}
        return;
    }
    if(id=="generator"){
        dot(86,75,12,v?B:I);dot(140,42,12,v?B:I);dot(140,108,12,v?B:I);ring(194,75,10,v?B:I,4);
        return;
    }
    if(id=="rhythm"){
        for(let i=0;i<8;i++)dot(140+48*sin(tau*i/8),75-48*cos(tau*i/8),i%3?5:11,v?B:I);
        return;
    }
    if(id=="envelope"){
        grid();let a=24+110*x;line(20,126,a,25,B,2);line(a,25,156,76,I,2);line(156,76,210,76,I,2);line(210,76,260,126,I,2);dot(a,25,4,B);dot(156,76,3,I);dot(210,76,3,I);
        return;
    }
    if(id=="tuning"){
        for(let i=0;i<3;i++){let a=60+80*i;line(a,24,a,108,H,1);box(a-10,i==2?106-82*x:91-15*i,20,5,i==2?B:I);label(i==0?"Drift":i==1?"Overtone":"Fine",a,128,I);}
        return;
    }
    if(id=="lower"){
        line(12,101,20+40*x,44,B,2);line(20+40*x,44,75,68,I,2);line(75,68,95,68,I,2);line(95,68,113,101,I,2);for(let i=0;i<3;i++){line(126+13*i,47,126+13*i,102,M,1);box(122+13*i,60+13*i,9,4,I);}for(let i=0;i<4;i++)glyph(i,185+i*22,75,i==2?B:I,14);
        return;
    }
    if(id=="signature"){
        for(let i=0;i<5;i++)ring(140,75,49+4*i,H,1);dot(140,75,22*x,B);for(let i=0;i<360;i++){let a=i*tau/360,b=(i+1)*tau/360,r=38+6*x*sin(7*a),s=38+6*x*sin(7*b);line(140+r*cos(a),75+r*sin(a),140+s*cos(b),75+s*sin(b),B,2);}
        return;
    }
    if(id=="interference"){
        ring(140,75,45,B,1);for(let i=0;i<600*x;i++){let a=i*tau/600,r=45+x*(19*(noise(i+floor(time*13))-.5)+9*sin(a*5+time*x*6));dot(140+r*cos(a),75+r*sin(a),.8,I);}
        return;
    }
    if(id=="highlight"){
        for(let i=0;i<8;i++){box(20+30*i,36,29,75,i);if(i==v-1)box(20+30*i,116,29,4,B);}
        return;
    }
    if(id=="gain-strip"){
        for(let i=0;i<7;i++){let a=23+i*34,h=100*(i==2?x:.2+.7*noise(i));box(a,124,27,-105,S);box(a,124,27,-h,i==2?B:H);box(a-2,123-h,31,2,i==2?R:I);number(i+1,a+13,137,I);}
        return;
    }
    if(id=="level-rings"){
        for(let i=0;i<7;i++){ring(140,75,17+i*7,S,3);arc(140,75,17+i*7,-pi/2,tau*(i==6?x:.3+.6*noise(i)),i==6?R:i%2?I:B,3);}
        return;
    }
    if(id=="lane-score"){
        for(let i=0;i<6;i++){glyph(i,19,25+i*20,I,11);box(33,22+i*20,(i==2?v:2+i*2)*14,6,i==2?B:H);}dot(33+v*14,65,4,R);
        return;
    }
    if(id=="lane-motion"){
        grid();for(let i=0;i<12;i++)box(20+218*frac(i/12.+x),73+32*sin(i*.88),i%3?11:22,7,i%3?I:B);
        return;
    }
    if(id=="lane-commands"){
        choices("Copy","Undo","Redo",v);
        return;
    }
    if(id=="generator-actions"){
        choices("Keep","Make","Answer",v);
        return;
    }
    if(id=="generator-lanes"){
        for(let i=0;i<6;i++){let a=33+i*39,h=i==2?v:6+i;number(i+1,a+9,17,I);box(a,127,18,-6*h,i==2?B:H);number(h,a+9,115-6*h,I);}
        return;
    }
    if(id=="generator-shapes"){
        for(let i=0;i<32;i++)dot(18+7.8*i,75+x*sin(i*23.4)*58,i%3+2,i%5?I:B);
        return;
    }
    if(id=="rhythm-bands"){
        for(let j=0;j<3;j++)for(let i=0;i<16;i++)box(20+i*15,28+36*j,12,22,(i*(5+j*2))%16<x*16?j==1?B:I:S);
        return;
    }
    if(id=="rhythm-rows"){
        for(let j=0;j<3;j++){number(j+1,15,39+36*j,I);for(let i=0;i<16;i++)box(30+i*15,28+36*j,12,22,(i*(5+j*2))%16<5?j==v-1?B:I:S);}
        return;
    }
    if(id=="pulse-ring"){
        for(let i=0;i<29;i++){let a=tau*i/29;dot(140+59*sin(a),75-59*cos(a),frac(i*v/29)<v/29?5:2,i?B:R);}number(v,140,75,I);
        return;
    }
    if(id=="layer-strip"){
        for(let j=0;j<6;j++){let a=30+j*44;ring(a,68,17,j==v-1?B:I,1);dot(a,68,j*2,j==v-1?B:I);number(j+1,a,103,I);if(j==v-1)box(a-16,118,32,3,B);}
        return;
    }
    if(id=="sound-parameters"){
        for(let i=0;i<8;i++){let h=105*(i==3?x:.5+.33*sin(i*3.8));box(20+i*30,124,24,-h,i==3?B:H);box(20+i*30,123-h,24,2,I);}
        return;
    }
    if(id=="voice-kind"){
        box(20,50,118,50,v==1?B:S);box(142,50,118,50,v==2?B:S);label("Grain cloud",79,75,v==1?P:I);label("Spectral blur",201,75,v==2?P:I);
        return;
    }
    if(id=="switches"){
        choices("Off","Latch","Loop",v);
        return;
    }
    if(id=="harmony"){
        choices("Major","Minor","Chromatic",v);
        return;
    }
    if(id=="rhythm-settings"){
        for(let i=0;i<29;i++){let a=tau*(i+v)/29;dot(140+59*sin(a),75-59*cos(a),frac(i*14./29)<14./29?5:2,B);}number(v,140,75,I);
        return;
    }
    if(id=="graphic-score"){
        grid();for(let i=0;i<4;i++){glyph(i,31,31+i*30,I,14);glyph(i,67,31+i*30,i==2?B:I,14);box(78,28+i*30,i==2?22*v:22*(i+1),6,i==2?B:M);}dot(78+22*v,91,4,R);
        return;
    }
    if(id=="spectral-ridge"){
        for(let j=0;j<13;j++){let last=85+j*3;for(let i=0;i<=240;i++){let a=85+j*3.5-(44+j*2)*bell(i/240.,x+.07*sin((12-j)*.32),.077)-5*sin(i*.15+j*.4)-2*cos(i*.41+j);if(i)line(19+i,last,20+i,a,j==12?B:j<6?H:M,1.2);last=a;}}head(20+240*x);
        return;
    }
    if(id=="persistence"){
        field();for(let j=0;j<v;j++)orbit(140,75,58,43,1,1,.65+(v-j-1)*.063,j==v-1?B:j<v/2?S:H);
        return;
    }
    if(id=="xy-cross"){
        grid();let a=20+240*x,b=128-106*y;line(a,18,a,b-5,B,1);line(a,b+5,a,132,B,1);line(14,b,a-5,b,B,1);line(a+5,b,266,b,B,1);ring(a,b,4,R,1.6);
        return;
    }
    if(id=="heads"){
        grid();for(let j=0;j<2;j++){let a=j?1-frac(x*4):frac(x*3);for(let i=0;i<4-j;i++)box(20+60*i,41+j*55,54,10,H);let h=20+a*(240-60*j);line(h,20+j*55,h,72+j*55,j?B:R,2);label(j?"B":"A",h,14+j*55,I);}
        return;
    }
    if(id=="theme-editor"){
        for(let i=0;i<8;i++){box(20+30*i,36,29,75,i);if(i==v-1)box(20+30*i,116,29,4,B);}
        return;
    }
    if(id=="palettes"){
        for(let i=0;i<8;i++){box(20+30*i,36,29,75,i);if(i==v-1)box(20+30*i,116,29,4,B);}
        return;
    }
    if(id=="lane-setup"){
        for(let i=0;i<4;i++){box(20+60*i,50,58,50,i+1==v?B:S);label(i==0?"1/4":i==1?"1/8":i==2?"1/16":"1/32",49+60*i,75,i+1==v?P:I);}
        return;
    }
    if(id=="generation"){
        grid();for(let i=0;i<20*x;i++)box(20+i*12,74+round(3*sin(i*.84))*12,10,7,i%4?I:B);
        return;
    }
    if(id=="mix-commands"){
        choices("Hear","Undo","Restore",v);
        return;
    }
    if(id=="rhythm-commands"){
        choices("Clear","Undo","Redo",v);
        return;
    }
    if(id=="audition"){
        grid();for(let i=0;i<240;i++)line(20+i,75+46*sin(i*tau*v/240+time),21+i,75+46*sin((i+1)*tau*v/240+time),B,1.8);
        return;
    }
}
