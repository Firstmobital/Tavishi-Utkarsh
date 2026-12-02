/* last.js — scene 7 of 8. "The palace, and all the time in the world."
 *
 * ART        underlay (the whole sky) + base (palace, gardens, terraces) + the fountain,
 *            the two wisteria hangings, the bushes and the flower bands.
 * AMBIENT    the sky drifts so slowly it reads as air, the wisteria rocks on its top
 *            hinges, and the fountain lives: quick white glints over the plume and the
 *            bowl, and the faintest breath of light on the water itself.
 * SIGNATURE  tap the fountain — it splashes, and the page turns to the venue map.
 * FORWARD    the stage's default "bloom", to js/scenes/map.js (2026-09-22). This used
 *            to be the finale; the replay control moved to the map slide with it.
 *
 * Owns exactly: this file + css/scenes/last.css.
 */

import * as kit from "../fx/kit.js?v=9";
import * as text from "../fx/text.js?v=5";

/* ------------------------------------------------------- design-space anchors */
/* the fountain layer is (33,1570) 634x206; these are read off the cutout itself */

const PLUME = { x: 252, y: 1556, w: 180, h: 108 }; /* the jet and the lotus bowl */
const SPLASH = { x: 120, y: 1548, w: 462, h: 200 }; /* + both side pools */
const JET = [338, 1584]; /* where the water leaves the bowl */
const HIT = { x: 0, y: 1530, w: 690, h: 256 };

const SKY_DX = 22;
const SKY_MS = 60000;
const BURST_MS = 1150;
const DROPS = 7;
const BURST_MAX = 3;
const HANDOVER_MS = 650; /* let the splash read before the page turns */

let state = null;

/* ---------------------------------------------------------------- ambient */

/* both hangings pivot where they are rooted: off the top corner they grow in from */
const WISTERIA = [
  { id: "wisteria-left", deg: 1.5, dur: 7200, origin: "18% 0%", phase: 0 },
  { id: "wisteria-right", deg: -1.5, dur: 8000, origin: "82% 0%", phase: 0.42 }
];

/**
 * The sky.
 *
 * A plain horizontal drift would pull the underlay's own edge into the frame — it is
 * exactly 1080 wide, with no slack. So the drift carries just enough scale to keep both
 * edges covered at full travel (1 + dx/540, plus a little), sampled as one full sine
 * cycle that starts and ends on identity. Sixty seconds end to end: air, not animation.
 */
function driftSky(ctx, fx) {
  const sky = ctx.el.querySelector(".layer--underlay");
  if (!sky) return;
  const slack = (SKY_DX / 540) * 1.15;
  const steps = 16;
  const frames = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const w = Math.sin(t * 2 * Math.PI);
    frames.push({
      offset: t,
      transform:
        "translate3d(" + (SKY_DX * w).toFixed(2) + "px,0,0) scale(" +
        (1 + slack * Math.abs(w)).toFixed(5) + ")"
    });
  }
  fx.play(sky, frames, { duration: SKY_MS, iterations: Infinity, easing: "linear" });
}

function startAmbient(ctx) {
  const fx = kit.use(ctx);

  driftSky(ctx, fx);

  WISTERIA.forEach(function (w) {
    fx.sway(ctx.layer(w.id), { deg: w.deg, dur: w.dur, origin: w.origin, phase: w.phase });
  });

  /* the water: quick small glints over the jet and the bowl rim... */
  fx.sparkleField(ctx.frame, {
    count: 16,
    region: PLUME,
    sizeRange: [4, 11],
    color: "rgba(255, 255, 255, 0.95)",
    dur: 1700,
    z: 200
  });

  /* ...and the faintest breath of light on the fountain itself */
  fx.glowPulse(ctx.layer("fountain"), { from: 0.965, to: 1, brightness: 1.05, dur: 4200, jitter: 0.25 });
}

/* ------------------------------------------------------------------ splash */

function rand(a, b) {
  return a + Math.random() * (b - a);
}

/** A handful of droplets thrown off the jet, each on its own little arc. */
function droplets(ctx, fx) {
  for (let i = 0; i < DROPS; i += 1) {
    const dot = document.createElement("span");
    dot.className = "lt-fx lt-drop";
    dot.style.setProperty("--x", JET[0] + "px");
    dot.style.setProperty("--y", JET[1] + "px");
    dot.style.setProperty("--s", rand(8, 16).toFixed(1) + "px");
    ctx.frame.appendChild(dot);

    const dx = rand(-130, 130);
    const peak = rand(42, 96);
    const drop = rand(70, 130);
    const steps = 8;
    const path = [];
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const y = -4 * peak * t * (1 - t) + drop * t * t;
      path.push({
        offset: t,
        transform: "translate3d(" + (dx * t).toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + (1 - 0.35 * t).toFixed(3) + ")",
        opacity: t < 0.12 ? t / 0.12 : t > 0.72 ? (1 - t) / 0.28 : 1
      });
    }
    fx
      .play(dot, path, {
        duration: Math.round(rand(620, 900)),
        delay: Math.round(rand(0, 130)),
        easing: "linear",
        fill: "backwards"
      })
      .then(function () {
        if (dot.parentNode) dot.parentNode.removeChild(dot);
      });
  }
}

/** Tap the fountain: a dense burst of glints over the whole basin, plus the droplets.
 *  Repeatable for as long as the guest likes — nothing here advances anything. */
function splash(ctx, fx) {
  if (!state || !ctx.isActive()) return;

  /* three bursts at once is plenty of water; the oldest makes way */
  while (state.bursts.length >= BURST_MAX) {
    const old = state.bursts.shift();
    clearTimeout(old.timer);
    old.field.stop();
  }

  const field = fx.sparkleField(ctx.frame, {
    count: 38,
    region: SPLASH,
    sizeRange: [6, 18],
    color: "rgba(255, 255, 255, 0.98)",
    dur: 900,
    z: 210
  });
  const burst = { field: field, timer: 0 };
  burst.timer = setTimeout(function () {
    const i = state ? state.bursts.indexOf(burst) : -1;
    if (i >= 0) state.bursts.splice(i, 1);
    field.stop();
  }, BURST_MS);
  state.bursts.push(burst);

  if (!ctx.reducedMotion) droplets(ctx, fx);
}

/* -------------------------------------------------------------- interaction */

function armFountain(ctx) {
  const fx = kit.use(ctx);

  /* the fountain cutout is wide and mostly transparent, so the splash gets its own
     target over the basin */
  const hit = document.createElement("button");
  hit.type = "button";
  hit.className = "lt-fx lt-splash";
  hit.setAttribute("aria-label", "Splash the fountain and turn to the venue map");
  hit.style.setProperty("--x", HIT.x + "px");
  hit.style.setProperty("--y", HIT.y + "px");
  hit.style.setProperty("--w", HIT.w + "px");
  hit.style.setProperty("--h", HIT.h + "px");
  ctx.frame.appendChild(hit);

  const tip = fx.hint({ designX: JET[0], designY: JET[1] + 40, type: "tap", labelSide: "above" });

  /* One tap: the splash, then the page turns. The splash still fires on every tap;
     `state.done` only stops a second tap from turning the page twice. */
  ctx.on(hit, "click", function () {
    splash(ctx, fx);
    if (!state || state.done || !ctx.isActive()) return;
    state.done = true;
    tip.done();
    if (ctx.reducedMotion) {
      ctx.complete();
      return;
    }
    state.handover = setTimeout(function () {
      if (ctx.isActive()) ctx.complete();
    }, HANDOVER_MS);
  });

  /* The studio credit moved to the venue map slide (js/scenes/map.js), 2026-09-22. */

  return function teardown() {
    clearTimeout(state.handover);
    state.bursts.splice(0).forEach(function (b) {
      clearTimeout(b.timer);
      b.field.stop();
    });
    /* Both boxes: chrome may hang off the scene box (ctx.el) or the frame (ctx.frame).
       Sweep both on every revisit. */
    ctx.el.querySelectorAll(".lt-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    ctx.frame.querySelectorAll(".lt-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
  };
}

/* ------------------------------------------------------------------ module */
/* No `forward`: the stage's default "bloom" carries the page to the venue map. */

kit.defineScene("last", {
  enter: function (ctx) {
    /* the invitation copy, rebuilt from data/textspec.json on every entry */
    text.mount(ctx);
    state = { bursts: [], handover: 0, done: false };
    /* revisit: no droplet, splash or control may survive a previous visit */
    ctx.el.querySelectorAll(".lt-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    const sky = ctx.el.querySelector(".layer--underlay");
    if (sky) sky.style.removeProperty("transform");
  },

  armInteraction: armFountain,

  /* the entry cascade owns `transform` until it finishes, so the copy's reveal and
     the ambient loops both start at idle */
  idle: function (ctx) {
    text.reveal(ctx); /* before the ambient guards — the copy always shows */
    if (!state) return;
    startAmbient(ctx);
  }
});
