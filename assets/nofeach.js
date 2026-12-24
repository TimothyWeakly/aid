/* Jedidiah on every page; underneath, Nofeach (words) with Petach as the second witness (doors) (founder 23 Dec 2026: "For AID, I feel like that should be
   it's NoFiac" - "There's usually 2 witnesses" - Petach; reasoned with Codex the same night).
   The visitor says where they want to go. Nofeach hears the words; Petach, by his own separate words, recognizes the door on
   the map of the finished pages (assets/nav-map.json). When both agree, the visitor is taken there and the place is lit; when
   they do not, nobody guesses: the closest doors are shown and the visitor chooses. Deeper questions go to Jedidiah.
   No AI model, so it never rests and never runs out. Nothing the visitor says is kept: only where they are going is held in
   this tab (sessionStorage) until they arrive. Without this script the corner button is a plain link to Jedidiah's library.
   Founder, same night: "each page says Jedidiah but underneath its specialed to what each one needs" - the first suggestions on each
   page are that page's own doors. Ko'ach has no honest place on a website yet (it cannot see energy or motion; Codex). */
(function () {
  "use strict";
  var launch = document.querySelector("[data-nofeach-open]");
  if (!launch || !window.fetch || !document.querySelector) { return; }
  var base = (launch.getAttribute("href") || "/guide/").replace(/\/guide\/$/, "");
  var GO = "aid-nofeach-going";
  var map = null, mapLoading = null;

  /* Ko'ach: the internet's energy, as this page can honestly see it (founder: "cant it see interet energy??"). The connection's
     own report where the browser gives one (speed class, Data Saver), and how long this page itself took to arrive. Low energy:
     nothing is fetched early and nothing moves smoothly. Strong energy: the map is made ready before it is asked for. Never shown,
     never kept, never scored. */
  var koach = (function () {
    var c = navigator.connection || {}, low = !!c.saveData || /(^|-)2g$/.test(c.effectiveType || "");
    try { var nav = performance.getEntriesByType("navigation")[0]; if (nav && nav.responseEnd - nav.requestStart > 3000) { low = true; } } catch (e) { /* no timing here */ }
    return { low: low };
  })();

  /* ---------- words ---------- */
  var STOP = " a an the to of for and or i im i'm me my we you your is are be can could would will want wanna need please how where do does did get it this that on in at with about some any go take show find see page ".split(" ");
  function words(s) {
    return (s || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9$ ]+/g, " ").split(/\s+/).filter(function (w) { return w && STOP.indexOf(" " + w + " ") < 0 && STOP.indexOf(w) < 0; });
  }
  function stem(w) { return w.length > 4 ? w.replace(/(ings|ing|ers|er|es|s)$/, "") : w; }

  /* Nofeach's own ear: what people say, and the site's words it may mean. */
  var EAR = {
    buy: ["buy", "purchase", "price", "cost", "order", "pay", "checkout", "sale"], download: ["download", "install", "get", "free"],
    contact: ["contact", "email", "reach", "talk", "message", "write", "touch", "question"], about: ["about", "founder", "made", "maker", "author", "owner", "company", "story"],
    listen: ["listen", "audio", "narration", "hear", "narrated"], read: ["read", "book", "chapter", "text"], agents: ["agent", "agents", "ai", "jedidiah", "nofeach", "petach", "shomer", "eitan", "galeed", "koach"],
    timing: ["timing", "clock", "clocks", "drift", "sync"], genesis: ["genesis", "gwb", "bible"], communion: ["communion", "app", "phone"], witness: ["witness"]
  };

  /* ---------- Nofeach: the visitor's words against every label on the map ---------- */
  function nofeach(q) {
    var qs = words(q), exp = qs.slice();
    qs.forEach(function (w) { Object.keys(EAR).forEach(function (k) { if (EAR[k].indexOf(w) >= 0) { exp = exp.concat(EAR[k]); } }); });
    var qset = {}; exp.forEach(function (w) { qset[stem(w)] = 1; });
    function score(text, weight) {
      var ws = words(text), s = 0;
      ws.forEach(function (w) { if (qset[stem(w)]) { s += weight; } });
      var low = (text || "").toLowerCase();
      for (var i = 0; i + 1 < qs.length; i++) { if (low.indexOf(qs[i] + " " + qs[i + 1]) >= 0) { s += 3 * weight; } }
      return s;
    }
    var best = [];
    map.pages.forEach(function (p) {
      var page = score(p.title, 3) + score(p.h1, 3) + score(p.path.replace(/[\/-]/g, " "), 2);
      best.push({ path: p.path, el: null, label: p.title, s: page });
      p.heads.forEach(function (h) { best.push({ path: p.path, el: { t: h.t, id: h.id }, label: p.title + " · " + h.t, s: page * 0.5 + score(h.t, 2) }); });
      p.acts.forEach(function (a) { best.push({ path: p.path, el: { t: a.t, id: a.id }, label: p.title + " · " + a.t, s: page * 0.5 + score(a.t, 2.2) }); });
    });
    best.sort(function (a, b) { return b.s - a.s; });
    return best;
  }

  /* ---------- Petach: his own door-words, the page's name, then the door on that page ---------- */
  var DOORS = {
    buy: { say: ["buy", "purchase", "price", "cost", "order", "pay", "$"], see: ["buy", "purchase", "price", "$", "order", "pay", "get "] },
    download: { say: ["download", "install", "free"], see: ["download", "get", "install"] },
    contact: { say: ["contact", "email", "reach", "talk", "message", "write"], see: ["contact", "email", "write", "send", "interest"], home: "/contact/" },
    who: { say: ["who", "founder", "maker", "author", "owner", "made"], see: ["about", "founder", "timothy"], home: "/about/" },
    listen: { say: ["listen", "audio", "hear", "narration"], see: ["audio", "listen", "narrat"] }
  };
  function petach(q) {
    var raw = (q || "").toLowerCase(), qw = raw.replace(/[^a-z0-9$ ]+/g, " ").split(/\s+/).filter(Boolean);
    var kind = null;
    Object.keys(DOORS).forEach(function (k) { if (!kind && DOORS[k].say.some(function (w) { return qw.indexOf(w) >= 0 || (w === "$" && raw.indexOf("$") >= 0); })) { kind = k; } });
    var named = null, top = 0;                                   // the thing named: matched against each page's own address
    map.pages.forEach(function (p) {
      var slug = p.path.replace(base, "").split("/").filter(Boolean), n = 0;
      slug.forEach(function (seg) { seg.split("-").forEach(function (part) { if (part.length > 2 && qw.some(function (w) { return w.length > 2 && (part.indexOf(w) === 0 || w.indexOf(part) === 0); })) { n += 1; } }); });
      if (n && slug.length) { n = n / slug.length + n; }
      if (n > top) { top = n; named = p; }
    });
    var page = named || (kind && DOORS[kind].home ? map.pages.filter(function (p) { return p.path === base + DOORS[kind].home; })[0] : null);
    if (!page) { return null; }
    var el = null;
    if (kind) {
      var see = DOORS[kind].see;
      page.acts.concat(page.heads).some(function (x) { var t = x.t.toLowerCase(); if (see.some(function (w) { return t.indexOf(w) >= 0; })) { el = { t: x.t, id: x.id }; return true; } return false; });
    }
    return { path: page.path, el: el, label: page.title + (el ? " · " + el.t : ""), kind: kind };
  }

  /* ---------- the panel ---------- */
  function mk(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  var panel = mk("section", "guide-panel nofeach-panel"); panel.hidden = true;
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Jedidiah, the AID guide");
  var head = mk("div", "guide-head"), orb = launch.querySelector("svg");
  if (orb) { var o = orb.cloneNode(true); o.setAttribute("class", "sphere guide-orb-lg"); head.appendChild(o); }
  var ttl = mk("div", "guide-title"); ttl.appendChild(mk("b", null, "Jedidiah")); ttl.appendChild(mk("small", null, "AID guide"));
  head.appendChild(ttl);
  var x = mk("button", "guide-close", "×"); x.type = "button"; x.setAttribute("aria-label", "Close"); head.appendChild(x);
  panel.appendChild(head);
  var log = mk("div", "guide-log"); log.setAttribute("aria-live", "polite"); panel.appendChild(log);
  var form = mk("form", "guide-form"), input = mk("input", "guide-input"), send = mk("button", "btn btn-small guide-send", "Go");
  input.type = "text"; input.maxLength = 300; input.autocomplete = "off"; input.placeholder = "Where do you want to go?"; input.setAttribute("aria-label", "Where do you want to go?");
  send.type = "submit"; form.appendChild(input); form.appendChild(send); panel.appendChild(form);
  var deeper = document.querySelector(".nofeach-deeper");
  var foot = mk("p", "guide-foot");
  if (deeper) { deeper.hidden = false; foot.appendChild(deeper); foot.appendChild(document.createTextNode(" · ")); }
  foot.appendChild(document.createTextNode("Nothing you type is kept."));
  panel.appendChild(foot);
  document.body.appendChild(panel);

  function say(text, cls) { var m = mk("div", "guide-msg " + (cls || "guide-them")); m.appendChild(mk("p", null, text)); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function loadMap() {
    if (map) { return Promise.resolve(map); }
    if (!mapLoading) { mapLoading = fetch(base + "/assets/nav-map.json").then(function (r) { return r.json(); }).then(function (m) { map = m; return m; }); }
    return mapLoading;
  }

  var pending = null;
  function cancel() { if (pending) { clearTimeout(pending); pending = null; } }
  function go(d) {
    cancel();
    if (d.path === location.pathname) { light(d.el, d.label); return; }
    try { sessionStorage.setItem(GO, JSON.stringify({ path: d.path, el: d.el, label: d.label })); } catch (e) { /* the page still opens */ }
    location.href = d.path;
  }
  function offer(list, why) {
    var m = say(why);
    var ul = mk("div", "guide-chips");
    list.forEach(function (d) { var b = mk("button", "guide-chip", d.label); b.type = "button"; b.addEventListener("click", function () { go(d); }); ul.appendChild(b); });
    m.appendChild(ul);
  }

  function ask(q) {
    say(q, "guide-me"); cancel();
    loadMap().then(function () {
      var n = nofeach(q), p = petach(q), nb = n[0];
      if (!nb || nb.s <= 0) {
        if (p) { offer([p], "I found one place for that:"); return; }
        var m = say("I could not find a page for that. If it is a question about AID itself, we can go deeper.");
        if (deeper) { var b = mk("button", "guide-chip", "Go deeper"); b.type = "button"; b.addEventListener("click", function () { deeper.click(); }); m.appendChild(b); }
        return;
      }
      var agree = p && p.path === nb.path && nb.s >= 3;
      if (agree) {
        var d = { path: p.path, el: p.el || nb.el, label: p.el ? p.label : nb.label };
        var m2 = say("Taking you to " + d.label + "…");
        var stay = mk("button", "guide-chip", "Stay here"); stay.type = "button";
        stay.addEventListener("click", function () { cancel(); say("Staying. Ask again whenever you like."); });
        m2.appendChild(stay);
        pending = setTimeout(function () { go(d); }, 1600);
        return;
      }
      var seen = {}, list = [];
      (p ? [p] : []).concat(n).some(function (d) { if (d.s !== undefined && d.s <= 0) { return false; } var k = d.path + "|" + (d.el ? d.el.t : ""); if (!seen[d.path]) { seen[d.path] = 1; list.push(d); } return list.length >= 3; });
      offer(list, "I see more than one place. Which one?");
    }).catch(function () { say("The map of the site could not be read just now. Every page still works from the menu."); });
  }

  /* ---------- arriving: Petach finds the place and lights it ---------- */
  function find(el) {
    if (!el) { return null; }
    if (el.id) { var byId = document.getElementById(el.id); if (byId) { return byId; } }
    var want = (el.t || "").trim().toLowerCase(), all = document.querySelectorAll("main h1, main h2, main h3, main a, main button");
    for (var i = 0; i < all.length; i++) { if ((all[i].textContent || "").replace(/\s+/g, " ").trim().toLowerCase() === want) { return all[i]; } }
    return null;
  }
  function light(el, label) {
    var n = find(el);
    if (!n) { if (el) { arrived = "You are on the right page, but “" + el.t + "” has moved, so you are at the top."; } return; }
    n.scrollIntoView({ behavior: koach.low ? "auto" : "smooth", block: "center" });
    n.classList.add("nofeach-glow"); setTimeout(function () { n.classList.remove("nofeach-glow"); }, 2600);
    if (n.focus && /^(A|BUTTON)$/.test(n.tagName)) { try { n.focus({ preventScroll: true }); } catch (e) { /* older browsers */ } }
    arrived = "You are here: " + (label || el.t) + ".";
  }
  var arrived = "";
  try {
    var g = JSON.parse(sessionStorage.getItem(GO) || "null");
    if (g) { sessionStorage.removeItem(GO); if (g.path === location.pathname) { setTimeout(function () { light(g.el, g.label); }, 250); } }
  } catch (e) { /* nothing was held */ }

  function open() {
    panel.hidden = false; launch.setAttribute("aria-expanded", "true");
    if (!log.childNodes.length) {
      var hi = say("I'm Jedidiah. Tell me where you want to go, and I'll take you there.");
      loadMap().then(function () {                               // what this page needs: its own doors, as Petach sees them
        var here = map.pages.filter(function (p) { return p.path === location.pathname; })[0], chips = mk("div", "guide-chips"), n = 0;
        (here ? here.acts : []).some(function (a) {
          if (!a.href || a.href.charAt(0) === "#" || a.t.length > 40) { return false; }
          var b = mk("button", "guide-chip", a.t); b.type = "button";
          b.addEventListener("click", function () { go({ path: a.href.split("#")[0], el: null, label: a.t }); });
          chips.appendChild(b); n += 1; return n >= 3;
        });
        if (n) { hi.appendChild(chips); }
      }).catch(function () { /* the words still work */ });
    }
    if (arrived) { say(arrived); arrived = ""; }
    input.focus(); loadMap();
  }
  function shut() { cancel(); panel.hidden = true; launch.setAttribute("aria-expanded", "false"); launch.focus(); }
  launch.addEventListener("click", function (ev) { ev.preventDefault(); if (panel.hidden) { open(); } else { shut(); } });
  x.addEventListener("click", shut);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !panel.hidden) { shut(); } });
  if (!koach.low) { (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () { loadMap().catch(function () { /* fetched when asked */ }); }); }
  form.addEventListener("submit", function (ev) { ev.preventDefault(); var q = input.value.trim(); input.value = ""; if (q) { ask(q); } });
})();
