# SEMAFORMS + Canvas / Prism r1.1

Canvas release prepared 28 December 2026. Rebuild with `node build.mjs` in the canvas directory, then run `node --test --test-concurrency=1 tests/*.test.mjs`.

The three-face controller applies to the 74 entries in the Canvas catalogue. The left button opens Visuals and the right button opens Information. The active corner becomes a wave button that returns to the instrument. The opposite corner takes you straight to the other face. Flipping keeps the current Canvas pan and zoom, even if part of the element is off screen. The speaker stays fixed. Drag vertically, tap to mute, or double-tap to reset the level to 40%. Arrow keys adjust the level. Home resets it. Master sound remains opt-in.

On Information, **More** appears at the bottom when Manual, Related or Connect exceeds the available height. Select More to unfold the remaining rows beneath the element and Less to collapse them. Just like Controls, an explicit expansion can move the view up to make room. It keeps the zoom unchanged. The button responds to card resizing.

File → Three faces demo loads Spectral iris, Spectral Ridge and Euclidean Rings. When space permits, the demo opens one of each face. Try Information → Connect on Spectral iris and choose Euclidean Rings. Change voice A's pulses or rotation. Mute the source to hear the gate on its own. Phase Loom gives a continuous control signal. Only one input is active at a time. These routes run at visual frame rate and affect level and height. They are unsuitable for sample-accurate event scheduling.

In Visuals, orbit by dragging the model. Change the form, effect and the Shape, Motion or Matter values. Stage shows all elements using their Canvas positions. Shapes are derived from the native drawing coordinates. The effects are lightweight studies. They do not embed the full FAULT or FOLD playgrounds. The Canvas recorder does not capture Stage. Prism reads the previous Canvas autosave on first use, keeps it intact, uses its own autosave key and adds optional visual and source fields to version-1 JSON. Older versions ignore these fields and discard them on re-export.

Select **GitHub ↗** on the Manual tab to open the element definition in the [public SEMAFORMS library](https://github.com/GritCorp/semaforms-library/tree/main/web/canvas/src/elements). The seven characters after **Base** identify the Git blob of the element module used in this build. The engine name opens its in-app guide.

Chrome checks on the original r1 release covered both corner buttons, speaker drag, undo and Stage with four instruments. The r1.1 regression suite exercises all six face transitions, viewport stability at low and high zoom, resizing and overflow using simulated DOM and drawing targets. Real audio playback, Safari gestures, recorder output and sustained performance remain to be tested.
