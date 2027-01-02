# SEMAFORMS + Canvas / Prism r1.2

Canvas release of 2 January 2027. Rebuild with `node build.mjs` in the canvas directory, then run `node --test --test-concurrency=1 tests/*.test.mjs`.

The three-face controller applies to all 76 elements. The left button opens Visuals and the right button opens Information. The active corner becomes a wave button that returns to the instrument. The opposite corner takes you straight to the other face. Flipping keeps the current Canvas pan and zoom, even if part of the element is off screen. On sound generators the speaker stays fixed. On Percussive Matter it addresses the selected voice. Drag vertically, tap to mute, or double-tap to reset the level to 40%. Arrow keys adjust the level. Home resets it. Master sound remains opt-in.

On Information, **More** appears at the bottom when Manual, Related or Connect exceeds the available height. Select More to unfold the remaining rows beneath the element and Less to collapse them. Just like Controls, an explicit expansion can move the view up to make room. It keeps the zoom unchanged. The button responds to card resizing.

First visits open **Olive 808** with sound off. SEQ-03 drives PM-01 at 74 BPM. **File → Restore example** recalls the beat and its colours. Saved layouts take priority, including empty canvases. **File → Ridge and Ribbon** recalls the earlier 40 BPM composition. Undo restores the previous patch.

File → Three faces demo loads Spectral iris, Spectral Ridge and Euclidean Rings. When space permits, the demo opens one of each face. Try Information → Connect on Spectral iris and choose A, B or C beside Euclidean Rings. You can also open Connect on the sequencer and choose a ring beside each destination. Select the active ring again to disconnect. Older routes default to A. Multiple Playheads offers the same routing for lanes A and B. Phase Loom gives a continuous control signal. Only one input is active at a time. These routes run at visual frame rate and affect level and height, plus pitch for sequencer connections. They are unsuitable for sample-accurate event scheduling.

**Sequencer transport.** Multiple Playheads and Euclidean Rings have no synthesizer, speaker, volume or FX. From left to right, Start plays from the beginning, Play/Pause resumes or holds the position and Stop rewinds. Pause and Stop close connected gates. Destination delays can still decay. Global Pause suspends all cards. The patch saves each sequencer’s transport state, with playback positions reset on load. Older patches start both sequencers regardless of their former speaker mute. Multiple Playheads sends the displayed pitch pattern relative to destination tuning. Select Edit lane in Controls to toggle onsets.

In Euclidean Rings → Controls, select Edit voice, choose a numbered step and adjust Note length from 25% to 400% of a sixteenth note. Underlined steps are hits. Rests remember their lengths if a new pattern activates them. Rotation moves the hits while lengths stay at their step positions. Attack, decay, sustain and release apply to the selected ring’s linked destinations. The next hit retriggers the envelope. Select a ring in Edit voice to set Playback speed, Transpose, Drift speed and Drift amplitude independently. Tempo remains shared. Playback speed scales the selected ring’s steps and envelope times. Drift speed stays in Hz. Ring pitch multiplies each linked instrument’s tuning. For example, 2:1 on B lifts every B destination one octave. Older files initialize their rings from shared controls.

In Visuals, orbit by dragging the model. Change the form, effect and the Shape, Motion or Matter values. Stage shows all elements using their Canvas positions. Shapes are derived from the native drawing coordinates. The effects are lightweight studies. They do not embed the full FAULT or FOLD playgrounds. The Canvas recorder does not capture Stage. Prism reads the previous Canvas autosave on first use, keeps it intact, uses its own autosave key and adds optional visual and source fields to version-1 JSON. Older versions ignore these fields and discard them on re-export.

Select **GitHub ↗** on the Manual tab to open the element definition in the [public SEMAFORMS library](https://github.com/GritCorp/semaforms-library/tree/main/web/canvas/src/elements). For Presque the link opens the [voice guide and source](../presque/) and **Base** names the voice release. For the other elements the seven characters after **Base** identify the Git blob of the element module used in this build. The engine name opens its in-app guide.

Chrome checks on the original r1 release covered both corner buttons, speaker drag, undo and Stage with four instruments. The r1.1 regression suite exercises all six face transitions, viewport stability at low and high zoom, resizing and overflow using simulated DOM and drawing targets. Real audio playback, Safari gestures, recorder output and sustained performance remain to be tested.

## Percussion and speech

**Percussive Matter** plays one kit per element. Tap a membrane to select and strike its voice. In **Kits**, audition Matter 01, 808 or 909. Use **Controls** to shape a voice, load a sample or balance voices inside the kit. Use **Mixer** to change the level of the complete kit.

Euclidean Rings supports up to 16 rings. Connect it to Percussive Matter to play the corresponding voices. A dashed pattern pad copies the rings and their linked sounds. Try a chain or a random pool for variation.

**Presque** starts on three recorded scenes. Open **Voices** on the right face to use compatible French device voices. Device speech plays outside Web Audio and bypasses audio effects, meters and capture. The next line uses the adjusted level. Return to the recorded scenes for full mixer processing. See the [Presque guide](../presque/) for the separate local studio.

## Ensemble FX

On a sound generator using Web Audio, open **FX → Density** next to Controls and click **Ensemble** to enable it. New elements and patches without Ensemble settings start bypassed. Saved pilot settings remain active. On Phase Loom the effect processes local audio only. The FX tab remains highlighted when processing is enabled. Toggle Ensemble to compare the original signal at the same ring settings. Density runs after the instrument compressor and before the ring-controlled level and analyser. Mix uses an equal-power crossfade. Zero mix or bypass releases the processor. Each open display reads grain positions, pitch variation and energy from the processor before the ring envelope. A silent ring can still have active grains.

Choose Cello section for a subtle six-voice spread or try Chamber orchestra, Massive cloud and Spectral mist. A preset resets the advanced parameters and harmonic groups. Randomise changes the voice seed. Freeze recirculates a recent slice of the wet signal while the dry signal and sequencer continue. Pausing, bypassing or muting clears that temporary capture. Composition files save settings and the seed only.

Under Advanced, select Forward, Mixed or Reverse grain reading, adjust pitch wander, overlap, scatter and output gain, or divide 1–64 voices among four harmonic groups. Groups B–D borrow from group A, leaving at least one A voice. Set any group's level to zero to silence it. Each pitch interval multiplies the incoming pitch. These local groups are independent of SEQ-03 ring names.

Hosted builds should include spectral-worklet.js (shared by Spectral Matter and Density) beside index.html. The inline and buffered paths use the same DSP. Voice count is a per-element limit, not a guarantee of CPU headroom. For large patches, start with fewer voices and increase them while listening for dropouts.

## Delay

Open **FX → Delay** and click **Echo**. Each generator saves its own settings. Delay starts bypassed. The audio path is compressor → Density → ring level → Delay → analyser. Echoes can decay between notes. Bypass, zero Mix, pause, mute or switching modes clears the delay line.

Choose **Stereo** for distinct repeats on both channels, **Ping-pong** for alternating sides, **Tape** for saturated repeats with adjustable wobble, or **Diffuse** for a softer ambient tail. Set Width, Warmth, Low cut, Feedback and Mix independently of Density. Feedback tops out at 92%.

Free time covers 10–4,000 ms. Sync uses the connected Euclidean ring’s tempo and playback speed or the local tempo when unlinked. T means triplet and D means dotted. Synced times stop at eight seconds. Timing is approximate. In Safari at 48 kHz, a 300 ms Stereo echo peaked at 300, 603 and 905 ms. Open [the offline impulse test](tests/delay.html) over HTTP to check repeat timing and channels without speaker output.

## Mixer

Open **Mixer** beside Drive. Select a channel by its number or select its element on Canvas. Each sound source has a stereo strip. A second copy of an element has an independent strip. Removing an element removes its channel.

- **M** mutes the strip. Use **S** on one or more channels to listen to them together. A muted channel stays silent when soloed.
- **···** reveals input trim, EQ at 110 Hz, 1.2 kHz and 6.5 kHz, and post-fader sends to a shared 2.35-second room and 375 ms echo. The master controls the two returns. These sends are separate from each element’s own FX.
- Switch **Post-fader** to **Pre-fader** to compare output with the signal after EQ and pan. The master meter always reads the output.
- The master fader follows the toolbar Volume knob. **GR** reports gain reduction in dB. If it stays high, lower the loudest strip. Exporting a composition saves the channel settings and master mix.

## Master output

Canvas and Stage share Volume and Drive between Sound and the other performance controls. Drag up or right to increase, down or left to decrease. Hold Shift while dragging for finer changes. Arrow keys move one point, Page Up and Page Down move ten. Double-click or press Enter to restore a knob’s default. Undo and composition files include both values.

At zero Drive the dry signal passes unchanged through the drive stage. Raise Drive for deliberate saturation. All gain now precedes the stereo limiter. The hosted processor uses 5 ms of lookahead and a 30 ms peak hold to reduce the roughness that a sustained low kick can introduce into speech. If the worklet is unavailable, the master uses the browser’s native compressor. Speakers and recording share the final ceiling. Open [the master check](tests/master.html) over HTTP to compare levels and harmonics.

The horizontal L/R meter in both views reads the final stereo signal after the soft ceiling. The bars show smoothed RMS over a −72 to 0 dBFS range. Each peak marker holds for half a second. Pause and Sound off clear the display.
