/* views.js — link variants of the one invitation, chosen by the site's hostname
 * (or, for testing on any host, by query parameter).
 *
 *   tavishiutkarshweddinginvitation1.vercel.app  (?invite1)  Reception only
 *   tavishiutkarshweddinginvitation2.vercel.app  (?invite2)  Reception + Phere
 *   tavishiutkarshweddinginvitation3.vercel.app  (?invite3)  every event (the full invite)
 *   tavishiutkarshweddinginvitation4.vercel.app  (?invite4)  Reception + Gala Night
 *
 * Any other host with no parameter shows the full invitation.
 *
 * Each view is data/template.json `views.<name>`:
 *   scenes      the slide slugs to keep, in data/scenes.json order (unknown slugs refused)
 *   countdown   ISO instant (with offset) that replaces `countdown.target`
 *   mapVenues   indexes into `map.venues` to keep
 * Add a view there and list its parameter in VIEW_PARAMS below; nothing else changes.
 *
 * Read by js/main.js (scene order), js/stage.js (its sessionStorage key gets the view
 * name, so a full link and a reception link opened in one tab never share "unlocked"
 * progress), js/scenes/cover.js (countdown) and js/scenes/map.js (venue tabs).
 */

const VIEW_PARAMS = ["invite1", "invite2", "invite3", "invite4"];
const HOST_RE = /^tavishiutkarshweddinginvitation([1-4])\./i;

/** The active view's name ("invite1".."invite4"), or "" for the full invitation.
 *  "invite3" is the full invitation too: template.json has no entry for it. */
export function currentView() {
  try {
    const params = new URLSearchParams(window.location.search);
    for (const name of VIEW_PARAMS) {
      if (params.has(name)) return name;
    }
    const m = HOST_RE.exec(window.location.hostname || "");
    if (m) return "invite" + m[1];
  } catch (e) {
    /* fall through to the full invitation */
  }
  return "";
}

/** A copy of data/template.json with the active view applied (unchanged for "" or an
 *  unknown view). */
export function applyTemplateView(template) {
  const name = currentView();
  const view = name && template && template.views && template.views[name];
  if (!view) return template;
  const out = Object.assign({}, template);
  if (view.countdown) out.countdown = Object.assign({}, template.countdown, { target: view.countdown });
  if (Array.isArray(view.mapVenues) && template.map && Array.isArray(template.map.venues)) {
    out.map = Object.assign({}, template.map, {
      venues: view.mapVenues
        .map(function (i) {
          return template.map.venues[i];
        })
        .filter(Boolean)
    });
  }
  return out;
}

/** A copy of data/scenes.json whose `order` keeps only the active view's slides. */
export function applyScenesView(scenes, template) {
  const name = currentView();
  const view = name && template && template.views && template.views[name];
  if (!view || !scenes || !Array.isArray(scenes.order) || !Array.isArray(view.scenes)) return scenes;
  const keep = view.scenes.filter(function (slug) {
    return scenes.order.indexOf(slug) !== -1;
  });
  if (keep.length !== view.scenes.length && console && console.warn) {
    console.warn("[views] " + name + ": unknown slides ignored", view.scenes);
  }
  if (!keep.length) return scenes;
  return Object.assign({}, scenes, {
    order: scenes.order.filter(function (slug) {
      return keep.indexOf(slug) !== -1;
    })
  });
}
