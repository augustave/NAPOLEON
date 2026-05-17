# NAPOLEON — Workflow Log

Reproduction trail for the prototype. Per the skill's Gate 4: "a second team member can extend the prototype without reinvention."

## Provenance of source media

- **Capture date:** 2026-04-18 at 14:42 local
- **Source:** 15 screenshots numbered 2–16, plus a lead `Frame 2.png`. Origin app/system not declared in repo. (Carry-forward question: identify the source so the metaphor can be checked against actual content.)
- **Working title:** SEQ-1477-795
- **Distribution:** `napoleon.gif` (8 MB precompiled output, suitable for chat/email sharing)

## Toolchain

| Stage | Tool | Notes |
|---|---|---|
| Source capture | macOS screenshot (cmd-shift-4 / 5) | Filenames preserve timestamp |
| Frontend (contact sheet) | Vanilla HTML + CSS + JS | No build step, no deps |
| Frontend (crane) | Vanilla HTML + CSS + JS | rAF loop, async/await for transitions |
| Distribution | `napoleon.gif` | Source of GIF generation not in repo |

**No GenAI tools were used.** See `assumptions-and-simulations.md`.

## File map

```
NAPOLEON/
├─ Frame 2.png                          # lead frame
├─ Screenshot 2026-04-18 at 2.42.02 PM 2.png … 16.png   # 14 sequential frames
├─ napoleon.gif                         # precompiled distribution
├─ index.html / app.js / styles.css     # contact-sheet variant
├─ crane.html / crane.js / crane.css    # crane / spatial-metaphor variant
├─ system-narrative.md                  # narrative thesis & arc
├─ state-diagram.md                     # state machine + easing reference
├─ assumptions-and-simulations.md       # real vs simulated vs speculative
├─ workflow-log.md                      # this file
└─ motion-narrative-audit.md            # motion-to-narrative traceability
```

## How to run

### Contact sheet
```
open index.html
```
- Spacebar: play/pause
- ArrowLeft/Right: prev/next frame
- Slider: scrub by frame
- Speed control: 20–100 (mapped to 50–200ms delay via `rateToDelay` in `app.js`)

### Crane (primary prototype)
```
open crane.html
```
- Scroll wheel down: lower the payload
- Continue scrolling at full depth: build release pressure
- Scroll past threshold (≥0.55 of accumulator): release, doors close, next frame loads
- Scroll up while locked (no release pressure built): unlock and retreat partial
- ArrowUp / PageUp: jump-to-standby (if unlocked) or `performRetreat` (if locked)
- ArrowDown / PageDown: jump-to-lock (if unlocked) or force release (if locked)

## How to extend

### Add or replace frames
1. Drop new PNGs in project root.
2. Edit the `FRAMES` array in `app.js:4` and `crane.js:2`.
3. Both arrays must match length and order.

### Tune the feel of the crane
- `crane.js:53` `WHEEL_SENSE` — smaller = heavier winch.
- `crane.js:54` `RELEASE_THRESH` — fraction of accumulator to trigger release.
- `crane.js:63` `easeHeavy` — the depth curve; the "industrial weight" lives here.
- `crane.js:360` lerp coefficient `0.14` — depth damping per frame.
- `crane.js:370` lerp coefficient `0.2` — release accumulator damping.
- CSS keyframes in `crane.css`: `dust-puff`, `shake`, `door-shut-l/r`, `door-open-l/r`.

### Add new states
1. Add to `STATE` constant block in `crane.js:36`.
2. Add label + className mapping in `setState` (lines 144–162).
3. Add CSS class `state-<name>` in `crane.css`.
4. Update `state-diagram.md`.

## Known reproduction risks

- **Browser variance in `wheel` event deltas.** Trackpad vs mouse wheel can deliver wildly different `deltaY` magnitudes. `WHEEL_SENSE = 0.0009` is tuned for a mid-sensitivity trackpad; expect to retune if testing on a high-resolution mouse.
- **No build pipeline.** All edits are direct. No linter, no formatter, no tests. Reviewer eyes are the only check.
- **No version control captured in repo.** Source is not under git in the current state. Recommend `git init` before further work.

## Intermediate assets

None outside the repo. All source media, code, and documentation are co-located. There are no separate Figma boards, mood boards, or external Notion pages referenced.
