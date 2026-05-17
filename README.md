# NAPOLEON · ARCHIVUM

A 15-plate archival animation player. Each plate is loaded into a framed window,
descends under apparent weight, locks into reading position, and is released
deliberately by the operator before the next plate is hoisted into place.

The piece is an exploration of **how motion and weight can carry the gravity of
an archival ceremony** — not a slideshow, but an apparatus.

---

## The Two Variants

| File | Register | Notes |
|---|---|---|
| `crane.html` | **Museum plate on aged stucco wall** — neoclassical chromolithograph | Primary. Centered plate with double-rule + brass corner fleurons, full-bleed weathered stucco background, engraved navy doors with monogram cartouches. |
| `index.html` | Archive print framing | Earlier static layout — tricolor stamps, rotated registration marks. |

The crane variant is the active art direction; the archive variant is preserved
as the first iteration.

---

## Interaction

- **Scroll down** — the plate descends from above under weighted easing (cubic-in-out, no overshoot). A horizontal hairline gauge fills as depth approaches 1.0.
- **At depth 1.0** — the plate locks. A subtle tremor and a gold-leaf shimmer announce the settle. Chains begin a slow pendulum sway.
- **Scroll further** — release pressure accumulates. Cross threshold and the plate falls; engraved navy doors sweep shut over the window.
- **Behind the closed doors** — the next plate is hoisted into position.
- **Doors part** — the new plate is revealed, head reading "CRATE-N · In Position".
- **Scroll up** at any time to retreat to the prior plate.

### Keyboard

- `↓` / `PageDown` — force descent / release
- `↑` / `PageUp`   — retreat to prior plate

### Motion timings

| Phase | Duration | Easing |
|---|---|---|
| Descent damping | rAF lerp 0.10 | weighted |
| Lock tremor | 280 ms | `cubic-bezier(0.36, 0.07, 0.19, 0.97)` |
| Gold-leaf shimmer | 900 ms | ease-out |
| Doors close | 420 ms | `cubic-bezier(0.55, 0.02, 0.3, 1)` |
| Doors held shut | 320 ms | static |
| Doors open | 560 ms | `cubic-bezier(0.2, 0, 0.55, 1)` |
| Free-fall release | 560 ms | `cubic-bezier(0.7, 0, 0.95, 0.35)` |

---

## Running it

No build step. Open `crane.html` over a local server so the PNG plates load:

```sh
python3 -m http.server 5173
# → http://localhost:5173/crane.html
```

Or via GitHub Pages once enabled:
`https://augustave.github.io/NAPOLEON/crane.html`

---

## Aesthetic

The crane variant draws from late-19th / early-20th c. American allegorical
lithography (Columbia, Manifest Destiny) crossed with wabi-sabi mineral
restraint. The brief in one paragraph:

> *Construct the experience as a timeless, monumental masterwork — triumphant,
> visually rich, and deeply rooted in classical craftsmanship.*

### Palette

| Token | Hex | Role |
|---|---|---|
| `--bone` | `#EDE3CF` | Chalky bone wall |
| `--navy` | `#1A2240` | Anchor ink (door panels, title, plate rule) |
| `--crimson` | `#A4252C` | Heading accent (Crimson Glory) |
| `--brass` | `#B58A2F` | Gilded ornamentation, hairline rules |

### Type

- **Display**: Cormorant Garamond (caps, wide tracking)
- **Body**: EB Garamond (italic captions)
- **Script**: Pinyon Script (reserved for hint copy)

### Texture

The full-bleed wall is a single composed SVG filter — five
`feTurbulence` passes (mineral wash, swirls, aggregate, pits, flakes) merged in
one element. No raster, no piled CSS noise layers. Tuned for **visible texture
without 3D bevel** — wabi-sabi: organic, entropic, weathered, not glossy.

### Engraved doors

Each navy door panel carries a full bronze engraving:

- Double-rule border with corner ornaments
- Upper + lower laurel swags with ribbon tails
- Central oval cartouche, doubled, with a 13-star ring
- Large serif monogram (`N` on the left door, `A` on the right)
- Small ribbon banner inscribed `NAPOLEON` / `ARCHIVUM`

All strokes are hairline brass on the navy field — cast/engraved bronze, not
illustrated.

---

## File map

```
crane.html / crane.css / crane.js     — the active piece
index.html / styles.css / app.js      — earlier static variant

Frame 2.png + 14 PNG plates           — the 15 archival plates
napoleon.gif                          — precompiled animation (legacy export)

system-narrative.md                   — entities, states, feedback loops
motion-narrative-audit.md             — system-to-motion traceability
state-diagram.md                      — explicit state machine
assumptions-and-simulations.md        — what's real, what's mocked
workflow-log.md                       — reproducible workflow
SWARM.md / SKILL.md (in /SKILLS)      — operating mandate for this project
```

---

## License

No license file yet — all rights reserved by the author.
