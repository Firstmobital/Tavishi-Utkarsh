/* finale.js — the last page. "With love, Batwara Family awaits your presence."
 *
 * ART        the couple's own garden mehfil (gazebo, dhol, swing, umbrella) under a big
 *            soft sky, as one base image (data/scenes.json "finale").
 * COPY       data/textspec.json "finale": With love, / Batwara Family / awaits your
 *            presence, then a live countdown to the first event (data/template.json
 *            `countdown.target`). Once the moment has passed the countdown is not drawn.
 * INFO       under the countdown, in the clear sky between the gazebo and the umbrella:
 *            "Our Enterprises" and "Contact Us", with tappable phone numbers.
 * CHROME     a replay button, back to the cover. Nothing to unlock: this is the end.
 *
 * Owns exactly: this file + css/scenes/finale.css.
 */

import * as kit from "../fx/kit.js?v=9";
import { applyTemplateView } from "../views.js?v=1";
import * as text from "../fx/text.js?v=5";

const CONFIG_URL = "data/template.json?v=10";
const UNITS = [
  ["days", 86400],
  ["hours", 3600],
  ["mins", 60],
  ["secs", 1]
];
const SVG_NS = "http://www.w3.org/2000/svg";
let targetPromise = null;

function loadTarget() {
  if (!targetPromise) {
    targetPromise = fetch(CONFIG_URL)
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (raw) {
        const d = raw && applyTemplateView(raw);
        const t = d && d.countdown ? Date.parse(d.countdown.target) : NaN;
        return isFinite(t) ? t : null;
      })
      .catch(function () {
        return null;
      });
  }
  return targetPromise;
}

function mountCountdown(ctx) {
  ctx.frame.querySelectorAll(".fn-countdown").forEach(function (n) {
    n.parentNode.removeChild(n);
  });
  const box = document.createElement("div");
  box.className = "fn-countdown";
  box.setAttribute("role", "timer");
  box.hidden = true;
  const values = UNITS.map(function (u) {
    const cell = document.createElement("div");
    cell.className = "fn-countdown__cell";
    cell.setAttribute("aria-hidden", "true");
    const num = document.createElement("span");
    num.className = "fn-countdown__num";
    const lab = document.createElement("span");
    lab.className = "fn-countdown__label";
    lab.textContent = u[0];
    cell.appendChild(num);
    cell.appendChild(lab);
    box.appendChild(cell);
    return num;
  });
  ctx.frame.appendChild(box);

  let timer = 0;
  const stop = function () {
    clearInterval(timer);
    if (box.parentNode) box.parentNode.removeChild(box);
  };
  if (ctx.signal) ctx.signal.addEventListener("abort", stop, { once: true });

  loadTarget().then(function (target) {
    if (target === null || !box.parentNode) return;
    const tick = function () {
      let left = Math.floor((target - Date.now()) / 1000);
      if (left <= 0) {
        stop();
        return;
      }
      UNITS.forEach(function (u, i) {
        const v = Math.floor(left / u[1]);
        left -= v * u[1];
        values[i].textContent = i === 0 ? String(v) : String(v).padStart(2, "0");
      });
    };
    tick();
    if (!box.parentNode) return;
    box.setAttribute(
      "aria-label",
      "Countdown to the celebrations on " +
        new Date(target).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
    );
    box.hidden = false;
    timer = setInterval(tick, 1000);
  });
}

const ENTERPRISES = ["Taveshi Gems", "Aditya Jewellers"];
const CONTACTS = [
  { name: "Yogendra", tel: "+919983800000", label: "+91 9983800000" },
  { name: "Aditya", tel: "+918306091459", label: "+91 8306091459" }
];

function mountInfo(ctx) {
  ctx.frame.querySelectorAll(".fn-info").forEach(function (n) {
    n.parentNode.removeChild(n);
  });
  const box = document.createElement("div");
  box.className = "fn-info";

  const section = function (title) {
    const sec = document.createElement("section");
    sec.className = "fn-info__section";
    const h = document.createElement("h3");
    h.className = "fn-info__title";
    h.textContent = title;
    sec.appendChild(h);
    box.appendChild(sec);
    return sec;
  };

  const ent = section("Our Enterprises");
  ENTERPRISES.forEach(function (name) {
    const p = document.createElement("p");
    p.className = "fn-info__line";
    p.textContent = name;
    ent.appendChild(p);
  });

  const con = section("Contact Us");
  CONTACTS.forEach(function (c) {
    const a = document.createElement("a");
    a.className = "fn-info__line fn-info__tel";
    a.href = "tel:" + c.tel;
    a.setAttribute("aria-label", "Call " + c.name + " on " + c.label);
    a.appendChild(document.createTextNode(c.label + " "));
    const who = document.createElement("span");
    who.className = "fn-info__who";
    who.textContent = "(" + c.name + ")";
    a.appendChild(who);
    con.appendChild(a);
  });

  ctx.frame.appendChild(box);
  if (ctx.signal) {
    ctx.signal.addEventListener(
      "abort",
      function () {
        if (box.parentNode) box.parentNode.removeChild(box);
      },
      { once: true }
    );
  }
}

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

function mountReplay(ctx) {
  ctx.el.querySelectorAll(".fn-replay").forEach(function (n) {
    n.parentNode.removeChild(n);
  });
  const replay = document.createElement("button");
  replay.type = "button";
  replay.className = "fn-replay";
  replay.setAttribute("aria-label", "Replay");
  replay.appendChild(replayIcon());
  ctx.el.appendChild(replay);
  ctx.on(replay, "click", function () {
    ctx.stage.jump(0);
  });
  if (ctx.signal) {
    ctx.signal.addEventListener(
      "abort",
      function () {
        if (replay.parentNode) replay.parentNode.removeChild(replay);
      },
      { once: true }
    );
  }
  return replay;
}

kit.defineScene("finale", {
  enter: function (ctx) {
    text.mount(ctx);
    mountCountdown(ctx);
    mountInfo(ctx);
    mountReplay(ctx);
  },

  idle: function (ctx) {
    text.reveal(ctx);
    ctx.el.querySelectorAll(".fn-replay, .fn-countdown, .fn-info").forEach(function (n) {
      n.classList.add("is-on");
    });
  }
});
