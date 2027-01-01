import { gatewayLinks, parseImportedLinks } from "./link-import.mjs";

// Money and Life have private addresses, so they are typed once and kept on this device, never in this public page.
const KEY = "homeos.links.v1";
// Behind the one-address gateway every app is a folder of this site, so there is nothing to type and one sign-in.
const oneAddress = location.hostname !== "cheetos9250.github.io" && /^https?:$/.test(location.protocol);
let links = {};
const notice = document.getElementById("notice");
function say(text) { notice.textContent = text; if (text) notice.scrollIntoView({ block: "nearest" }); }
function load() {
  if (oneAddress) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch {}
    links = gatewayLinks(location.origin, saved, "cheetos9250.github.io");
    return;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (saved?.constructor !== Object) throw Error();
    links = saved; say("");
  } catch { say("Could not read saved links. Tap Money or Life to add a link."); }
}
const NOT_A_LINK = "That is not a web address. It must be an https one, like https://money.example.com";
const https = (text) => { try { if (!text.includes(".")) return ""; const u = new URL(/^\w+:/.test(text) ? text : "https://" + text); return u.protocol === "https:" && u.hostname.includes(".") ? u.href : ""; } catch { return ""; } };
function show() {
  for (const a of document.querySelectorAll("[data-app]")) {
    const url = oneAddress ? links[a.dataset.app] : https(links[a.dataset.app] || "");
    a.href = url || "#";
    a.classList.toggle("unset", !url);
    a.dataset.text ||= a.querySelector("small").textContent;
    a.querySelector("small").textContent = url ? a.dataset.text : "Tap to add link";
  }
  document.getElementById("forget").hidden = oneAddress || !Object.keys(links).length;
  document.getElementById("signin").hidden = !oneAddress;
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(links));
    say("");
  } catch {
    say("Changes apply only to this page. Reloading may restore old links. Allow site storage and try again.");
  }
  show();
}
function importLinks() {
  if (!location.hash.startsWith("#links=")) return;
  const hash = location.hash;
  history.replaceState(null, "", location.pathname + location.search);
  const gatewayHost = oneAddress ? location.hostname : "";
  const result = parseImportedLinks(hash, "cheetos9250.github.io", gatewayHost);
  if (!result.ok) return say("Import refused. Use HTTPS links on this site's GitHub Pages or the current gateway.");

  const labels = Object.entries(result.links)
    .map(([app, url]) => `${app === "money" ? "Money" : "Life"}: ${new URL(url).hostname}`)
    .join("\n");
  if (!confirm(`Save these links?\n${labels}`)) {
    return say("Import canceled. Saved links were not changed.");
  }
  Object.assign(links, result.links);
  save();
}
document.querySelector("ul").addEventListener("click", (e) => {
  const a = e.target.closest("a.unset"); if (!a) return;
  e.preventDefault();
  const typed = prompt(`Paste the web address of your ${a.querySelector("b").textContent} app`);
  if (typed === null) return;
  const url = https(typed.trim());
  if (!url) return alert(NOT_A_LINK);
  links[a.dataset.app] = url; save();
});
// A middle click on a card with no link would only open "#" in a new tab.
document.querySelector("ul").addEventListener("auxclick", (e) => { if (e.target.closest("a.unset")) e.preventDefault(); });
// One prompt per app, so one link can be corrected without losing the other.
document.getElementById("forget").onclick = () => {
  let changed;
  for (const a of document.querySelectorAll("[data-app]")) {
    const app = a.dataset.app, old = String(links[app] || "");
    const typed = prompt(`Web address of your ${a.querySelector("b").textContent} app. Cancel keeps it, empty removes it.`, old)?.trim();
    if (typed === undefined || typed === old) continue;
    const url = https(typed);
    if (!typed) delete links[app]; else if (url) links[app] = url; else { alert(NOT_A_LINK); continue; }
    changed = true;
  }
  if (changed) save();
};
load();
show();
importLinks();
addEventListener("hashchange", importLinks);
// Another tab saved: read it again, or the next save here would overwrite it. Other apps on this site save here too, so check the key.
addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) { load(); show(); } });
