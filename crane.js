// ── Slide manifest ──────────────────────────────────
const FRAMES = [
  'Frame 2.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 2.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 3.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 4.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 5.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 6.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 7.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 8.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 9.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 10.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 11.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 12.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 14.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 15.png',
  'Screenshot 2026-04-18 at 2.42.02 PM 16.png',
];

// ── DOM ─────────────────────────────────────────────
const shaft     = document.getElementById('shaft');
const bay       = document.getElementById('bay');
const chainL    = document.getElementById('chainL');
const chainR    = document.getElementById('chainR');
const doors     = document.getElementById('doors');
const doorL     = document.getElementById('doorL');
const doorR     = document.getElementById('doorR');
const dustL     = document.getElementById('dustL');
const dustR     = document.getElementById('dustR');
const counter   = document.getElementById('counter');
const stateEl   = document.getElementById('state');
const depthRead = document.getElementById('depthRead');
const gauge     = document.getElementById('gauge');

// ── State ───────────────────────────────────────────
const STATE = {
  IDLE:     'standby',
  DESCEND:  'descend',
  LOCKED:   'locked',
  RELEASE:  'release',
  TRANSIT:  'transit',
};

let idx        = 0;
let state      = STATE.IDLE;
let target     = 0;            // scroll target depth (0..1)
let depth      = 0;            // current interpolated depth (0..1)
let releaseTarget   = 0;       // accumulated scroll past lock (0..1)
let releaseCurrent  = 0;
let locked     = false;        // has the lock impact fired?

// ── Tuning ──────────────────────────────────────────
// Smaller = heavier winch (more scroll to budge it)
const WHEEL_SENSE     = 0.00072;
const RELEASE_THRESH  = 0.58;   // pressure required past lock to release
const WHEEL_LERP_FAR  = 0.075;  // damping when far from target (heavy mass)
const WHEEL_LERP_NEAR = 0.045;  // damping when close to lock (slow settle)
const RELEASE_LERP    = 0.18;
const SWAY_RESUME_MS  = 520;
const LOCK_SNAP_THRESH = 0.985; // when depth reaches this, snap-lock kicks in

// ── Helpers ─────────────────────────────────────────
const wait  = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const pad   = n => String(n + 1).padStart(2, '0');

/* Heavy ease — slow start, accelerate to mid, decelerate into a settle plateau.
   Profile (curve(t) per phase):
     0.00 → 0.55  : steep ease-in (mass overcoming static friction)
     0.55 → 0.88  : full kinetic motion
     0.88 → 1.00  : asymptotic settle (heavy weight finding its seat)
   No overshoot, no bounce — a stone sinking into a stone groove. */
function easeHeavy(t) {
  if (t >= 1) return 1;
  if (t <= 0) return 0;
  if (t < 0.55) {
    // ease-in-cubic compressed to first 55%
    const u = t / 0.55;
    return 0.62 * u * u * u;
  }
  if (t < 0.88) {
    // central linear-ish glide
    const u = (t - 0.55) / 0.33;
    // smoothstep between 0.62 and 0.94
    return 0.62 + 0.32 * (u * u * (3 - 2 * u));
  }
  // final 12%: exponential settle toward 1.0
  const u = (t - 0.88) / 0.12;
  return 0.94 + 0.06 * (1 - Math.pow(1 - u, 3));
}

// ── Build payloads ──────────────────────────────────
function buildPayloads() {
  bay.innerHTML = '';
  FRAMES.forEach((src, i) => {
    const p = document.createElement('div');
    p.className = 'payload';
    p.dataset.i = i;
    p.innerHTML = `
      <div class="crate">
        <span class="crate-anchor al"></span>
        <span class="crate-anchor ar"></span>
        <span class="crate-stripe"></span>
        <span class="crate-corner tl"></span>
        <span class="crate-corner tr"></span>
        <span class="crate-corner bl"></span>
        <span class="crate-corner br"></span>
        <div class="crate-head">
          <span class="crate-seq">CRATE-${pad(i)}</span>
          <span class="crate-status">LOCKED</span>
        </div>
        <div class="crate-frame">
          <img src="./${src}" alt="Frame ${pad(i)}" loading="lazy" />
        </div>
        <div class="crate-foot">
          <span>HANDLE AS SEQUENCE — DO NOT SEPARATE</span>
          <span>${pad(i)} / ${pad(FRAMES.length - 1)}</span>
        </div>
      </div>
    `;
    bay.append(p);
  });
  bay.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => console.error('[NAPOLEON] failed to load:', img.src));
    img.addEventListener('load',  () => console.log('[NAPOLEON] loaded:', img.getAttribute('src')));
  });
}

function payload(i) { return bay.querySelector(`.payload[data-i="${i}"]`); }

function setPayloadStatus(i, text, released = false) {
  const p = payload(i);
  if (!p) return;

  const status = p.querySelector('.crate-status');
  if (!status) return;

  // Use serif italic small-caps phrasing rather than mono caps
  const phrasing = {
    'LOCKED':   'In Position',
    'RELEASED': 'Released',
    'TRANSIT':  'In Transit',
  }[text] || text;

  status.textContent = phrasing;
  status.classList.toggle('released', released);
}

// ── Chain pendulum sway control ─────────────────────
let swayTimer = null;
function setChainsSwaying(on) {
  if (swayTimer) { clearTimeout(swayTimer); swayTimer = null; }
  if (on) {
    swayTimer = setTimeout(() => {
      chainL.classList.add('swaying');
      chainR.classList.add('swaying');
    }, SWAY_RESUME_MS);
  } else {
    chainL.classList.remove('swaying');
    chainR.classList.remove('swaying');
  }
}

// ── Visual application of depth ─────────────────────
function applyDepth() {
  const p = payload(idx);
  if (!p) return;

  // Y position: -90% (peek above) → 0% (locked center)
  const eased = easeHeavy(depth);
  const y = lerp(-90, 0, eased);
  p.style.transform = `translate(-50%, ${y}%)`;

  // Chain length grows with depth (chains hang from winch to top of payload)
  // The payload's top is somewhere between winch-bottom (depth=0) and lock-position-top
  // Get bay measurements
  const bayRect = bay.getBoundingClientRect();
  const payTop  = bayRect.height * (y / 100 + 0); // payload top relative to bay
  // Chain length = distance from top of bay (winch bottom) to top of payload
  const chainLen = Math.max(0, payTop + bayRect.height * 0.5 - (bayRect.height / 2 - p.offsetHeight / 2));

  // Simpler: chain extends from winch (top:0 of .chains) down to the crate-anchor position
  const anchorTopPx = bay.offsetTop + (bayRect.height * (eased - 1) * 0); // (not used)
  // We'll compute chain length as: from chains.top to anchor center
  // Anchor center is at payload.top + 0 (anchors stick out top of crate)
  // payload.top (computed) is between -110% and 0% of bay height
  const payloadTopPx = bayRect.height * (y / 100); // negative when above, 0 when locked
  const chainPx = Math.max(0, payloadTopPx + (bayRect.height / 2 - p.firstElementChild.offsetHeight / 2));
  chainL.style.height = `${chainPx}px`;
  chainR.style.height = `${chainPx}px`;

  // Gauge fill
  gauge.style.height = `${(depth * 100).toFixed(2)}%`;
  depthRead.textContent = depth.toFixed(2);
}

// ── State display ───────────────────────────────────
function setState(s) {
  state = s;
  const labels = {
    [STATE.IDLE]:    'Standby',
    [STATE.DESCEND]: 'Descending',
    [STATE.LOCKED]:  'In Position',
    [STATE.RELEASE]: 'Release Primed',
    [STATE.TRANSIT]: 'In Transit',
  };
  stateEl.textContent = labels[s] || s;
  stateEl.className = '';
  stateEl.classList.add({
    [STATE.IDLE]:    'state-standby',
    [STATE.DESCEND]: 'state-descend',
    [STATE.LOCKED]:  'state-locked',
    [STATE.RELEASE]: 'state-release',
    [STATE.TRANSIT]: 'state-transit',
  }[s]);
}

function updateCounter() {
  counter.textContent = pad(idx);
}

// ── Effects ─────────────────────────────────────────
function shake() {
  shaft.classList.remove('shaking');
  void shaft.offsetWidth;
  shaft.classList.add('shaking');
  shaft.addEventListener('animationend', () => shaft.classList.remove('shaking'), { once: true });
}

function puffDust() {
  [dustL, dustR].forEach(d => {
    d.classList.remove('puffing');
    void d.offsetWidth;
    d.classList.add('puffing');
  });
}

async function doorsClose() {
  doors.style.visibility = 'visible';
  // Tiny anticipation: doors back-step a hair before sweeping shut, then crisp close
  doorL.style.animation = 'door-shut-l 0.42s cubic-bezier(0.55, 0.02, 0.3, 1) forwards';
  doorR.style.animation = 'door-shut-r 0.42s cubic-bezier(0.55, 0.02, 0.3, 1) forwards';
  await wait(440);
  // Held-shut beat — long enough for the eye to register the navy panels
  await wait(320);
}

async function doorsOpen() {
  // Slow ceremonial reveal — heavy curtain parting
  doorL.style.animation = 'door-open-l 0.56s cubic-bezier(0.22, 0, 0.36, 1) forwards';
  doorR.style.animation = 'door-open-r 0.56s cubic-bezier(0.22, 0, 0.36, 1) forwards';
  await wait(580);
  doors.style.visibility = 'hidden';
  doorL.style.animation = doorR.style.animation = '';
  doorL.style.transform = 'translateX(-101%)';
  doorR.style.transform = 'translateX(101%)';
}

// ── Lock event ──────────────────────────────────────
function triggerLock() {
  if (locked) return;
  locked = true;
  setState(STATE.LOCKED);
  shake();
  puffDust();
  setPayloadStatus(idx, 'LOCKED');

  // Gold-leaf shimmer sweep on the crate
  const p = payload(idx);
  const crate = p && p.querySelector('.crate');
  if (crate) {
    crate.classList.remove('settled');
    void crate.offsetWidth;
    crate.classList.add('settled');
    crate.addEventListener('animationend',
      () => crate.classList.remove('settled'),
      { once: true });
  }

  // Chains begin to sway after the weight has settled
  setChainsSwaying(true);
}

// ── Release transition (advance to next slide) ──────
async function performRelease() {
  if (state === STATE.TRANSIT) return;
  setState(STATE.TRANSIT);

  const cur = payload(idx);
  if (!cur) return;

  setPayloadStatus(idx, 'RELEASED', true);
  setChainsSwaying(false);

  // Phase 1: weighted free-fall — slow break, then accelerating mass through the floor
  cur.style.transition = 'transform 680ms cubic-bezier(0.66, 0.02, 0.98, 0.3)';
  cur.style.transform = 'translate(-50%, 145%)';

  // Wait long enough that the fall is visibly underway before doors close behind
  await wait(240);
  await doorsClose();

  // Behind doors: advance index, reset payloads
  cur.style.transition = '';
  cur.style.transform = 'translate(-50%, -90%)';

  idx = (idx + 1) % FRAMES.length;
  setPayloadStatus(idx, 'LOCKED');
  updateCounter();

  // Reset accumulators
  target = 0;
  depth  = 0;
  releaseTarget  = 0;
  releaseCurrent = 0;
  locked = false;

  await wait(120);
  await doorsOpen();

  setState(STATE.IDLE);
}

async function performRetreat() {
  if (state === STATE.TRANSIT || idx === 0) return;
  setState(STATE.TRANSIT);
  setChainsSwaying(false);

  const cur = payload(idx);

  // Phase 1: heavy rise — slow start, accelerate upward, exit through the top
  cur.style.transition = 'transform 520ms cubic-bezier(0.4, 0, 0.55, 0.98)';
  cur.style.transform = 'translate(-50%, -140%)';

  await wait(220);
  await doorsClose();

  cur.style.transition = '';
  cur.style.transform = 'translate(-50%, -90%)';

  idx--;
  updateCounter();

  const prv = payload(idx);
  // Position prv below (it had fallen)
  prv.style.transition = '';
  prv.style.transform = 'translate(-50%, 130%)';
  const prvStatus = prv.querySelector('.crate-status');
  prvStatus.textContent = 'LOCKED';
  prvStatus.classList.remove('released');

  await wait(80);
  await doorsOpen();

  // Animate prv back into locked position — weighted return, asymptotic settle
  prv.style.transition = 'transform 780ms cubic-bezier(0.22, 0, 0.28, 1)';
  prv.style.transform = 'translate(-50%, 0%)';

  await wait(780);
  prv.style.transition = '';

  // Set state to locked since payload is at depth=1
  target = 1;
  depth  = 1;
  releaseTarget = 0;
  releaseCurrent = 0;
  locked = true;
  shake();
  puffDust();
  setState(STATE.LOCKED);
}

// ── Wheel input ─────────────────────────────────────
window.addEventListener('wheel', e => {
  e.preventDefault();
  if (state === STATE.TRANSIT) return;

  const delta = e.deltaY * WHEEL_SENSE;

  if (!locked) {
    target = clamp(target + delta, 0, 1);
    if (target > 0 && state !== STATE.DESCEND) {
      setState(STATE.DESCEND);
      setChainsSwaying(false);
    }
    if (target === 0 && state !== STATE.IDLE)  setState(STATE.IDLE);
  } else {
    if (delta > 0) {
      // Build release pressure
      releaseTarget = clamp(releaseTarget + delta, 0, 1);
      if (releaseTarget > 0.1 && state !== STATE.RELEASE) setState(STATE.RELEASE);
      if (releaseTarget >= RELEASE_THRESH) {
        performRelease();
      }
    } else if (delta < 0) {
      // Reverse: if we built release pressure, bleed it off first
      if (releaseTarget > 0) {
        releaseTarget = clamp(releaseTarget + delta, 0, 1);
        if (releaseTarget < 0.1 && state === STATE.RELEASE) setState(STATE.LOCKED);
      } else {
        // No release pressure — going back into descent (un-lock)
        locked = false;
        target = clamp(target + delta, 0, 1);
        if (target < 0.92) setState(STATE.DESCEND);
      }
    }
  }
}, { passive: false });

// ── Keyboard ────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (state === STATE.TRANSIT) return;
  if (e.key === 'ArrowDown' || e.key === 'PageDown') {
    e.preventDefault();
    if (!locked) {
      target = 1;
    } else if (releaseTarget < RELEASE_THRESH) {
      releaseTarget = RELEASE_THRESH;
      performRelease();
    }
  } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
    e.preventDefault();
    if (!locked) {
      target = 0;
    } else {
      performRetreat();
    }
  }
});

// ── rAF loop ────────────────────────────────────────
function tick() {
  if (!locked) {
    // Dual-band damping: heavier when far from target, slower as it approaches lock.
    // This produces a felt weight — the payload "finds" its seat rather than gliding.
    const proximityToLock = target >= 0.85 ? clamp((depth - 0.7) / 0.3, 0, 1) : 0;
    const k = lerp(WHEEL_LERP_FAR, WHEEL_LERP_NEAR, proximityToLock);
    depth += (target - depth) * k;

    if (Math.abs(target - depth) < 0.0008) depth = target;

    if (target >= 1.0 && depth >= LOCK_SNAP_THRESH) {
      depth = 1.0;
      triggerLock();
    }
  }

  // Release accumulator — smoother pressure build
  releaseCurrent += (releaseTarget - releaseCurrent) * RELEASE_LERP;

  applyDepth();
  requestAnimationFrame(tick);
}

// ── Init ────────────────────────────────────────────
buildPayloads();
updateCounter();
setState(STATE.IDLE);
applyDepth();
requestAnimationFrame(tick);
