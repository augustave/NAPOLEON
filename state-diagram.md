# NAPOLEON — State Diagram & Motion Logic

Source of truth: `crane.js`. This document is the human-readable graph the skill's Gate 2 requires in lieu of a TouchDesigner `.toe` file.

## State machine

```mermaid
stateDiagram-v2
    [*] --> STANDBY

    STANDBY --> DESCENDING: wheel down (target > 0)
    DESCENDING --> STANDBY: wheel up (target == 0)
    DESCENDING --> LOCKED: depth >= 0.985 && target >= 1.0
    note right of LOCKED
      triggerLock():
        shake() — 360ms, 7-8px jitter
        puffDust() — 700ms ease-out
        status badge -> LOCKED
    end note

    LOCKED --> RELEASE_PRIMED: wheel down (releaseTarget > 0.1)
    RELEASE_PRIMED --> LOCKED: wheel up (releaseTarget < 0.1)
    RELEASE_PRIMED --> TRANSIT_FORWARD: releaseTarget >= 0.55

    LOCKED --> DESCENDING: wheel up (no release pressure; locked=false)
    LOCKED --> TRANSIT_BACKWARD: ArrowUp / PageUp (performRetreat)

    TRANSIT_FORWARD --> STANDBY: performRelease() completes
    note left of TRANSIT_FORWARD
      performRelease():
        cur fall: 480ms cubic-bezier(0.55,0,1,0.4)
        wait 160ms
        doorsClose: 220ms cubic-bezier(0.45,0,0.85,1)
        idx++, reset accumulators
        wait 120ms
        doorsOpen: 320ms cubic-bezier(0.2,0,0.55,1)
    end note

    TRANSIT_BACKWARD --> LOCKED: performRetreat() completes
    note left of TRANSIT_BACKWARD
      performRetreat():
        cur rise: 380ms cubic-bezier(0.4,0,0.6,1)
        wait 180ms
        doorsClose: 220ms
        idx--, position prv below
        wait 80ms
        doorsOpen: 320ms
        prv settle: 620ms cubic-bezier(0.25,0,0.35,1)
        shake() + puffDust()
    end note
```

## Trigger table

| Input | State | Effect |
|---|---|---|
| wheel down (deltaY > 0) | STANDBY / DESCENDING | `target += deltaY * 0.0009`, clamped [0,1] |
| wheel up | DESCENDING | `target -= ...`, back toward 0 |
| wheel down | LOCKED | accumulates `releaseTarget`; triggers `performRelease` at ≥0.55 |
| wheel up | LOCKED (releaseTarget > 0) | bleeds release pressure |
| wheel up | LOCKED (releaseTarget == 0) | unlocks → DESCENDING |
| ArrowDown / PageDown | not TRANSIT | jump-to-lock or force release |
| ArrowUp / PageUp | not TRANSIT, not idx 0 | jump-to-standby or trigger retreat |

## Easing curves (motion language)

| Curve | Use | Reason |
|---|---|---|
| `easeHeavy(t)` (custom) | Depth interpolation 0→1 | Slow start, accelerate, settle with tiny overshoot near 1. Signals industrial mass. |
| `cubic-bezier(0.55, 0, 1, 0.4)` | Payload fall on release | Sharp drop-off; "the floor opened." |
| `cubic-bezier(0.45, 0, 0.85, 1)` | Doors close | Asymmetric, decisive shut. |
| `cubic-bezier(0.2, 0, 0.55, 1)` | Doors open | Smooth reveal; less abrupt than the close. |
| `cubic-bezier(0.4, 0, 0.6, 1)` | Payload rise on retreat | Symmetric — retreat is reversible. |
| `cubic-bezier(0.25, 0, 0.35, 1)` | Previous payload re-seating | Long settle (620ms); reasserts weight. |
| rAF lerp at 0.14 (depth), 0.2 (release) | Frame-by-frame damping | "Winch flywheel" — input is not 1:1 with motion. |

## Constants worth keeping stable

- `WHEEL_SENSE = 0.0009` — small enough that lowering a crate takes a deliberate scroll, not a flick.
- `RELEASE_THRESH = 0.55` — past the midpoint, so accidental release is hard.
- Lock trigger at `depth >= 0.985 && target >= 1.0` — the small gap means the impact fires reliably even with float drift.

## Traceability to narrative

| Narrative beat (see `system-narrative.md`) | State(s) | Code (`crane.js`) |
|---|---|---|
| Standby | STANDBY | `setState(STATE.IDLE)` at init, after release |
| Descend (heavy lowering) | DESCENDING | `easeHeavy` + lerp at 0.14, `WHEEL_SENSE` |
| Lock (impact) | LOCKED | `triggerLock()` at line 202 |
| Release primed (counterpressure) | RELEASE_PRIMED | wheel handler lines 313–319 |
| Transit (consumed) | TRANSIT_FORWARD | `performRelease()` line 216 |
| Retreat (misread) | TRANSIT_BACKWARD | `performRetreat()` line 253 |
