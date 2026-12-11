/* map.js — scene 8 of 8. "The way to the celebration."
 *
 * ART        one base (garden path to a gateway, garlands at the top corners). It is
 *            AI-generated (see VARIANT.md), not a designer PSD, so there are no cutouts.
 * COPY       the title: data/textspec.json `map`, authored by tools/apply_overrides.py
 *            and typeset by js/fx/text.js like every other slide.
 * CHROME     two venue tabs (Pullman Aerocity for the 12th-13th day events, The Nikunj
 *            for the wedding); the selected venue's name + events, a live Google map in a
 *            framed card, a "Get Directions" button, the studio credit and the replay
 *            control. Venues, URLs and the button label are data/template.json `map`.
 * FORWARD    NONE. This is the finale: no transition, ctx.complete() is never called.
 *
 * Owns exactly: this file + css/scenes/map.css.
 */

import * as kit from "../fx/kit.js?v=9";
import { applyTemplateView } from "../views.js?v=2";
import * as text from "../fx/text.js?v=5";

/* KEEP IN LOCK-STEP with the data/template.json token in js/main.js and js/fx/kit.js */
const CONFIG_URL = "data/template.json?v=12";

/* design-space rects, top to bottom in the clear sky between the title (ends ~y 277)
   and the garden (starts ~y 1440): venue tabs, the selected venue's name + events, the
   map card, then the button above the path */
const TABS = { x: 70, y: 312, w: 940, h: 92 }; /* wide enough for the venues' full names */
const VENUE_Y = 432; /* top of the venue name; the events line sits under it */
const SINGLE_VENUE_Y = 366; /* with no tab bar: centred between the title and the card */
const CARD = { x: 110, y: 566, w: 860, h: 668 };
const BUTTON = { y: 1276, h: 104 };
const CREDIT_Y = 1412; /* glyph top: pale sky between the button and the tree line (~1450) */
const CREDIT = null;

let state = null;
let configPromise = null;

function loadConfig() {
  if (!configPromise) {
    configPromise = fetch(CONFIG_URL)
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (d) {
        d = d && applyTemplateView(d); /* ?reception keeps only the wedding venue */
        return (d && d.map) || null;
      })
      .catch(function () {
        return null;
      });
  }
  return configPromise;
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** A right-pointing chevron: the map is no longer the last page. */
function nextIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(SVG_NS, "path");
  p.setAttribute("d", "M9 5l7 7-7 7");
  svg.appendChild(p);
  return svg;
}

/** A circular arrow, drawn as geometry: a 300-degree arc and a chevron head. */
function replayIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  ["M12 4.6 A7.4 7.4 0 1 1 5.59 8.3", "M8.9 1.9 L12 4.6 L8.9 7.3"].forEach(function (d) {
    const p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  });
  return svg;
}

/** A map pin, drawn as geometry, for the directions button. */
function pinIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const p = document.createElementNS(SVG_NS, "path");
  p.setAttribute("d", "M12 21.5s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0c0 5-6.5 11.2-6.5 11.2z");
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("cx", "12");
  c.setAttribute("cy", "10.3");
  c.setAttribute("r", "2.4");
  svg.appendChild(p);
  svg.appendChild(c);
  return svg;
}

/* -------------------------------------------------------------- interaction */

function armMap(ctx) {
  /* The card. Its box is in design px so it rides the frame's fit with the copy; the
     iframe inside is laid out at the card's DEVICE size and scaled back up by 1/--fs,
     so the map renders at 1:1 — inside the uniformly scaled frame a design-px iframe
     would draw Google's own UI at a third of its size. */
  const card = document.createElement("figure");
  card.className = "mp-fx mp-card";
  card.style.setProperty("--x", CARD.x + "px");
  card.style.setProperty("--y", CARD.y + "px");
  card.style.setProperty("--w", CARD.w + "px");
  card.style.setProperty("--h", CARD.h + "px");
  const well = document.createElement("div");
  well.className = "mp-card__well";
  card.appendChild(well);
  ctx.frame.appendChild(card);

  const btn = document.createElement("a");
  btn.className = "mp-fx mp-go";
  btn.target = "_blank";
  btn.rel = "noopener noreferrer";
  btn.style.setProperty("--y", BUTTON.y + "px");
  btn.style.setProperty("--h", BUTTON.h + "px");
  btn.appendChild(pinIcon());
  const label = document.createElement("span");
  btn.appendChild(label);
  ctx.frame.appendChild(btn);

  /* The studio colophon, linking to the studio's Instagram (client 2026-09-22). Part of
     the composition, so design px like the card; opens in a new tab so a guest never
     loses the invitation. Not in data/textspec.json: that is invitation copy, this is
     the studio's signature. */
  let credit = null;
  if (CREDIT) {
    credit = document.createElement("a");
    credit.className = "mp-fx mp-credit";
    credit.href = CREDIT.href;
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    credit.textContent = CREDIT.text;
    credit.style.setProperty("--y", CREDIT_Y + "px");
    ctx.frame.appendChild(credit);
  }

  /* The one way out of the last page: back to the very first one. Chrome, so it is
     anchored to the device box (ctx.el), not the design frame — see css/scenes/map.css. */
  const replay = document.createElement("button");
  replay.type = "button";
  replay.className = "mp-fx mp-replay";
  replay.setAttribute("aria-label", "Continue");
  replay.appendChild(nextIcon());
  ctx.el.appendChild(replay);
  ctx.on(replay, "click", function () {
    ctx.complete(); /* on to the finale page (js/scenes/finale.js) */
  });

  /* The venue tabs + the selected venue's name and events. Chrome in design px, like
     the card. A real tablist: arrow keys move between the two tabs. */
  const tabs = document.createElement("div");
  tabs.className = "mp-fx mp-tabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Venues");
  tabs.style.setProperty("--x", TABS.x + "px");
  tabs.style.setProperty("--y", TABS.y + "px");
  tabs.style.setProperty("--w", TABS.w + "px");
  tabs.style.setProperty("--h", TABS.h + "px");
  ctx.frame.appendChild(tabs);

  const venue = document.createElement("div");
  venue.className = "mp-fx mp-venue";
  venue.style.setProperty("--y", VENUE_Y + "px");
  const vName = document.createElement("p");
  vName.className = "mp-venue__name";
  const vEvents = document.createElement("p");
  vEvents.className = "mp-venue__events";
  venue.appendChild(vName);
  venue.appendChild(vEvents);
  ctx.frame.appendChild(venue);

  well.id = "mp-panel";
  well.setAttribute("role", "tabpanel");

  loadConfig().then(function (cfg) {
    if (!state || !cfg || !cfg.venues || !cfg.venues.length) return;
    label.textContent = cfg.label;
    /* one iframe per venue, created the first time its tab is shown — nothing of
       Google's loads for anyone who stops earlier, and switching back does not reload */
    const frames = [];
    const buttons = cfg.venues.map(function (v, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mp-tab";
      b.id = "mp-tab-" + i;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "mp-panel");
      b.textContent = v.tab;
      tabs.appendChild(b);
      ctx.on(b, "click", function () {
        select(i);
      });
      return b;
    });

    function select(i) {
      const v = cfg.venues[i];
      buttons.forEach(function (b, j) {
        const on = j === i;
        b.classList.toggle("is-selected", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
      });
      well.setAttribute("aria-labelledby", "mp-tab-" + i);
      vName.textContent = v.name;
      vEvents.textContent = v.events;
      btn.href = v.directions;
      btn.setAttribute("aria-label", cfg.label + " to " + v.name);
      if (!frames[i]) {
        const frame = document.createElement("iframe");
        frame.className = "mp-card__map";
        frame.src = v.embed;
        frame.title = v.title;
        frame.loading = "lazy";
        frame.referrerPolicy = "no-referrer-when-downgrade";
        frame.setAttribute("allowfullscreen", "");
        well.appendChild(frame);
        frames[i] = frame;
      }
      frames.forEach(function (f, j) {
        if (f) f.hidden = j !== i;
      });
    }

    ctx.on(tabs, "keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const cur = buttons.findIndex(function (b) {
        return b.classList.contains("is-selected");
      });
      const next = (cur + (e.key === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length;
      select(next);
      buttons[next].focus();
      e.preventDefault();
    });

    /* one venue (the ?reception view): no tab bar -- a lone tab does nothing. The venue
       name + line take the middle of the sky between the title (ends ~y 277) and the card */
    if (buttons.length === 1) {
      tabs.hidden = true;
      venue.style.setProperty("--y", SINGLE_VENUE_Y + "px");
    }

    select(0);
  });

  if (ctx.reducedMotion) {
    [tabs, venue, card, btn, credit, replay].filter(Boolean).forEach(function (n) {
      n.classList.add("is-on");
    });
  } else {
    state.reveal = setTimeout(function () {
      tabs.classList.add("is-on");
      venue.classList.add("is-on");
      card.classList.add("is-on");
      btn.classList.add("is-on");
      if (credit) credit.classList.add("is-on");
      replay.classList.add("is-on");
    }, 700);
  }

  return function teardown() {
    clearTimeout(state && state.reveal);
    /* both boxes: replay hangs off ctx.el (chrome), the rest off ctx.frame */
    ctx.el.querySelectorAll(".mp-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    ctx.frame.querySelectorAll(".mp-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
  };
}

/* ------------------------------------------------------------------ module */
/* No `forward` and no transition driver: nothing follows this scene. */

kit.defineScene("map", {
  enter: function (ctx) {
    /* the invitation copy, rebuilt from data/textspec.json on every entry */
    text.mount(ctx);
    state = { reveal: 0 };
    ctx.el.querySelectorAll(".mp-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    loadConfig(); /* warm the config before the entry cascade lands */
  },

  armInteraction: armMap,

  idle: function (ctx) {
    text.reveal(ctx);
  }
});
