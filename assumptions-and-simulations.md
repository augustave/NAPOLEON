# NAPOLEON — Assumptions & Simulations

Per the skill's "Prototype Honesty" invariant: this file declares, explicitly, what is real, what is simulated, and what is speculative. Stakeholders should not have to infer.

## Validated (real)

- **15-frame source sequence.** PNG files in the project root, captured 2026-04-18. Authentic source media.
- **Crane interaction in browser (`crane.html`).** Functional end to end. Scroll-to-lock, counterpressure-to-release, and ArrowUp retreat all execute as described in `state-diagram.md`. Verified by opening in a modern desktop browser.
- **Contact-sheet player (`index.html`).** Functional. Frame transport, slider, thumbnail strip, speed control, keyboard shortcuts all work.
- **Motion language in CSS/JS.** All easing curves, dust puff, screen shake, and door animations are deterministic and reproducible from source.

## Simulated (presented as real but isn't)

- **The "winch."** There is no physics simulation. Damping is a fixed-coefficient lerp (0.14 per frame), not a mass-spring model. The feel of weight is choreographed, not computed.
- **The "chains."** Two `<div>`s with dynamic `height` styling. They scale with payload position but are not a rope simulation.
- **Industrial machinery context.** The crate framing, hazard stripes, depth gauge, and rivets are visual styling. There is no underlying machine, no telemetry, no real system being controlled.

## Speculative (not yet attempted)

- **XR / HMD viability.** The skill brief contemplates spatial inputs (gaze, pinch, dwell). NAPOLEON has not been ported to any XR runtime. The current input is mouse scroll wheel only. Lock shake (360ms, ~7–8px) would likely be a comfort issue in HMD; not validated.
- **Multi-user state.** Single-operator only. No sync.
- **Production asset loading.** All 15 frames load on init; no streaming, no error states, no slow-network handling.
- **Touch / mobile.** No touch event handlers. Wheel-only input excludes mobile.
- **Accessibility for the crane variant.** Keyboard support exists (ArrowUp/Down, PageUp/Down) but no screen-reader narration, no reduced-motion path, no focus management for the lock/release state.

## GenAI provenance

**No generative AI tools were used in any artifact in this project.** All visuals are hand-coded HTML/CSS or screenshot media from a non-GenAI source. The skill's `genai_workflow_log_v1` output is therefore N/A. Copyright artifact / hallucination risk is zero on the prototype side; risk inherits only from the source screenshots, whose own provenance is outside the scope of this audit.

## What stakeholders should NOT conclude

- That NAPOLEON is a spatial computing prototype. It is a browser-based motion study with spatial-prototype *aspirations*.
- That the crane behavior reflects an underlying production system. It is a metaphor over flat image assets.
- That the 15 frames are arbitrary. They are an ordered set; the prototype encodes that order as a hard constraint.

## Carry-forward to a real spatial port (if pursued)

- Replace wheel input with **gaze-dwell (200–400ms) for descend accumulation** + **pinch-confirm for lock release**.
- Remove or massively dampen screen-shake (HMD comfort).
- Re-evaluate chain length math against true 3D distance, not 2D `getBoundingClientRect`.
- Validate depth legibility in stereo — the current 2D depth gauge becomes redundant once depth is actually rendered in 3D.
