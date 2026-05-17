# NAPOLEON — System Narrative

**Prototype ID:** NAPOLEON / SEQ-1477-795
**Date of source capture:** 2026-04-18
**Date of narrative declaration:** 2026-05-13

## What system is being explained

NAPOLEON visualizes the **retrieval and deployment of a sealed 15-frame archival sequence**. The source material is a set of screenshots captured on 2026-04-18 at 14:42 (numbered 2 through 16, with a separate `Frame 2.png` as the lead). The narrative claim is that these frames are not browseable media — they are **ordered cargo**. Each frame is one unit; the sequence must be handled in order; no frame is meaningful on its own.

The skill brief calls for translating a technical system into a spatial metaphor before choosing a visual style. The metaphor chosen here:

> A sequence is not a strip. It is a stack of crates lowered, one at a time, into a deployment shaft. Each crate must be brought down under load, locked into position long enough to be read, then released under counterpressure before the next can descend.

This is not decorative. The metaphor encodes three real properties of the source data:

1. **Order matters** → only one payload occupies the shaft at a time; advance is monotonic by default (retreat exists but is explicit).
2. **Reading takes commitment** → the lock state requires accumulated input to enter (you cannot scrub) and accumulated counterpressure to exit (you cannot accidentally advance).
3. **Each unit is heavy** → easing curves, dust, screen shake, and chain length all signal mass. The viewer is meant to feel that handling a frame costs something.

## Narrative arc (per skill §Phase 1)

| Beat | What appears | What reacts | What changes | What the viewer should understand |
|---|---|---|---|---|
| Standby | Empty shaft, doors open, gauge at 0, counter at 01 | Nothing | — | A unit is queued above. The system is waiting on the operator. |
| Descend | Payload visible at top, easing downward | Chains lengthen, depth gauge fills, state flips to DESCENDING | Depth 0 → ~0.985 | Lowering a unit is a heavy, accumulating act. Not free. |
| Lock | Payload arrives at center, screen jolts, dust puffs | Shake animation, dust keyframe, status badge → LOCKED | Depth 1.0, locked=true | The unit is in place. Reading position. Commit registered. |
| Release primed | Counterpressure accumulates upward | State → RELEASE PRIMED at >0.1 of threshold | releaseTarget rises | The operator is deciding to let go. The system is not yet committed. |
| Transit | Doors close, payload falls behind doors, index advances, doors reopen on next | Door bezier, fall curve, counter increments | idx++, all accumulators zeroed | The frame has been consumed. The next one is now queued. |

Retreat (ArrowUp / scroll up while locked with no release pressure) inverts the arc and is a legitimate operator action — it acknowledges that misreads happen.

## Spatial metaphor rationale

- **Vertical shaft, not horizontal strip.** Gravity is the primary affordance. The operator does not "scrub" — they "lower." This eliminates the timeline-scrubber mental model that would flatten the sequence back into media.
- **Chains and a winch, not a slider.** The instrument metaphor (mechanical, slow, irreversible-feeling) communicates "this is heavy work" without instructions.
- **Doors between frames.** The closure is the visible boundary between units — it prevents the operator from perceiving the sequence as continuous footage.
- **Dust and shake on lock.** The impact moment is the readable cue that the system has committed. Without it, the lock state would be ambiguous.

## What the viewer should leave with

> The 15-frame sequence is one object handled fifteen times. Each handling has weight. The operator's job is to bring each unit down, hold it long enough to be seen, and release it deliberately.

This is the narrative thesis that all motion choices (easing, shake, chain length, door timing) should be auditable against. If a motion does not serve this thesis, it is decoration and a candidate for removal per the skill's "motion should explain system logic" invariant.

## Open questions (carried to assumptions doc)

- What do the 15 source frames actually depict? The narrative above is metaphor-level; the underlying content is not declared. If the frames are themselves a narrative (e.g., the stages of an event), the crate metaphor may need to align with that internal arc rather than treat all frames as interchangeable cargo.
- Is the `Frame 2.png` lead frame semantically the first beat, or is it a title card? Treating it as CRATE-00 currently.
