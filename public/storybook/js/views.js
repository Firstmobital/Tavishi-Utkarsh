/* views.js — link variants of the one invitation, chosen by query parameter.
 *
 *   https://<site>/            the full invitation (every event)
 *   https://<site>/?reception  wedding-only guests: the ONLY event slide is the wedding;
 *                              cover, family, last slide and map stay. The countdown
 *                              counts to the wedding and the map shows only its venue.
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

const VIEW_PARAMS = [];

/** The active view's name, or "" for the full invitation. */
export function currentView() {
  let params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch (e) {
    return "";
  }
  for (const name of VIEW_PARAMS) {
    if (params.has(name)) return name;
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
