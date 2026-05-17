# NAPOLEON — Motion → Narrative Audit

Per skill Gate 1: every motion decision must trace back to a narrative need. This file is the audit. Any row with "decoration" is a candidate for removal.

## Audit table

| Motion element | File:Line | Narrative justification | Verdict |
|---|---|---|---|
| `easeHeavy()` depth curve | `crane.js:63` | Slow start = "winch overcoming inertia"; settle = "load arriving at depth." Direct support for "each unit is heavy." | KEEP |
| Lerp damping 0.14 on depth | `crane.js:360` | Input is not 1:1 with motion — encodes "flywheel" feel; supports commitment-to-read. | KEEP |
| `WHEEL_SENSE = 0.0009` | `crane.js:53` | Forces deliberate scroll, not a flick. Supports "reading takes commitment." | KEEP |
| `RELEASE_THRESH = 0.55` | `crane.js:54` | Past midpoint — accidental release is hard. Supports "release is deliberate." | KEEP |
| `triggerLock()` shake (360ms, ~7–8px) | `crane.js:169`, CSS `shake` keyframe | Impact moment is the readable cue that the system has committed. Without it, lock is ambiguous. | KEEP (flag for HMD: remove or dampen severely) |
| Dust puff on lock | `crane.js:176`, CSS `dust-puff` | Reinforces "weight landed." Redundant with shake but acceptable; the two channels (motion + particles) together make lock unmistakable. | KEEP |
| Chains lengthening with depth | `crane.js:134` | Physical correspondence: the unit is suspended. Without chains, the metaphor flattens. | KEEP |
| Asymmetric door bezier (shut 0.22s vs open 0.32s) | `crane.js:186, 192` | "Decisive shut, smooth reveal." Encodes commitment in the close, anticipation in the open. | KEEP |
| Doors at all | `crane.html`, `crane.css` | Visible boundary between frames; prevents perception of continuous footage. Core to "each unit is one object." | KEEP |
| Free-fall curve `cubic-bezier(0.55,0,1,0.4)` on release | `crane.js:226` | Sharp drop-off = "floor opened." The frame is gone, not just moved off. | KEEP |
| Retreat rise + 620ms settle | `crane.js:260, 284` | Reasserts weight on backward motion; retreat is reversible but not free. | KEEP |
| Depth gauge fill | `crane.js:139` | Redundant in 2D (depth is already visible from payload position) but readable feedback for accumulator. | KEEP (would become redundant in true 3D port) |
| Hazard stripes, rivets, scaffolding (CSS) | `crane.css` | Aesthetic scaffolding of the industrial metaphor. Borderline — these are atmosphere, not explanation. Acceptable as world-building. | KEEP, watch |
| French flag tricolor stamp / rotated stickers (contact sheet) | `index.html`, `styles.css` | This is the archive variant's aesthetic — Napoleonic / archival framing. Justifies the project name. | KEEP (different system from crane; see consistency note below) |
| Vintage typography stack, registration marks, "PROOF" badge | `styles.css` | Reinforces "this is documented archival material." Decorative but coherent. | KEEP |

## Aesthetic consistency note

The two variants present **different aesthetic systems** on the same source data:
- `index.html` — Napoleonic / archival print (cream, navy, tricolor)
- `crane.html` — Industrial deployment (void, rust, hazard stripes)

The swarm's Gate 1 rule says "Shared motion language, color behavior, visual rhythm, typography, and material treatment across all artifacts." NAPOLEON technically violates this rule. The deliberate position taken here (see `system-narrative.md`): the two variants are intentionally distinct framings of the same payload — one as historical artifact, one as operational cargo. Both honor the "ordered sequence with weight" thesis but through different vernaculars.

**Decision:** declare the dual-aesthetic as intentional in the narrative doc rather than collapse to one. If a reviewer rejects this, the crane variant is the canonical spatial-motion artifact and the contact sheet should be reframed as "archival reference" only.

## Decoration candidates (currently none)

After this pass, no motion element is flagged as pure decoration. The closest candidates are:
- Dust puff (redundant with shake) — kept because dual-channel feedback is defensible
- Depth gauge in 2D (redundant with payload position) — kept as accumulator readout

If a future audit needs to strip the prototype, those are the first two to remove.

## Carry-forward for spatial port

| In 2D web | In XR/HMD |
|---|---|
| Shake on lock (7–8px jitter) | Replace with controller haptic + sub-pixel camera nudge, or remove entirely |
| Depth gauge UI element | Remove; depth is rendered in stereo |
| Chain `height` math via DOM rect | Real 3D distance; rope/catenary curve if budget allows |
| Wheel input | Gaze-dwell (200–400ms) + pinch-confirm |
| Door rectangles | True 3D doors with thickness; close cue via spatial audio |
