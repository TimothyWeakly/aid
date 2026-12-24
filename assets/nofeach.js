/* Jedidiah on every page. Nofeach is Jedidiah's tongue (founder 23 Dec 2026: "nofeach is jedidiahs tongue"): he hears and speaks
   for him. "they all have places": SHOMER governs - the founder's heart, worn always, his login; he pours the measure of every ask
   before anyone answers, and the door's public service availability (never the founder's presence: Codex, 23 Dec) decides where the deeper door leads. PETACH is the
   second witness (the door). KO'ACH reads the internet's energy (its speed). EITAN keeps time (the pace of the guide). GALEED reads
   light (the visitor's own light settings) and keeps the witness of when the map was made.
   Earlier header: Jedidiah on every page; underneath, Nofeach (words) with Petach as the second witness (doors) (founder 23 Dec 2026: "For AID, I feel like that should be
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
  /* Ko'ach, corrected (founder 23 Dec 2026: "see if we can trip up ko ach" - he tripped five ways: a page from the browser's memory read as
     strong energy (proved on the live site: back, 1 ms, 0 bytes); blind where the connection report does not exist (iPhone Safari, Firefox);
     looked once and never again; could not tell the visitor's weak connection from a slow server; ignored round-trip time, speed and metered
     cell data). Now: he reads only REAL arrivals (bytes actually came over the network), listens when the connection changes, uses
     round-trip time and speed where they are given, counts metered cell data as a reason to stay light, and a slow page alone is not blamed
     on the visitor (it could be the server). With no honest witness his state is UNKNOWN - and UNKNOWN stays light. */
  var koach = (function () {
    var k = { state: "unknown", why: "no witness yet" };
    function report() {
      var c = navigator.connection;
      if (!c) { return null; }                                         // no connection report in this browser: not a reason to assume strength
      if (c.saveData) { return ["low", "Data Saver is on"]; }
      if (/(^|-)2g$/.test(c.effectiveType || "")) { return ["low", "slow connection class"]; }
      if ((c.rtt && c.rtt > 600) || (c.downlink && c.downlink < 0.7)) { return ["low", "long round trip or little speed"]; }
      if (c.type === "cellular") { return ["low", "metered cell data"]; }
      if (c.effectiveType === "4g" && (!c.rtt || c.rtt < 300)) { return ["strong", "fast connection, short round trip"]; }
      return null;
    }
    function real(entry) { return entry && entry.transferSize > 0 && entry.responseEnd > 0; }   // bytes came over the network, not from memory
    k.read = function () {
      var r = report();
      if (r) { k.state = r[0]; k.why = r[1]; return; }
      try {
        var nav = performance.getEntriesByType("navigation")[0];
        if (real(nav) && nav.type !== "back_forward" && nav.responseEnd - nav.requestStart > 3000) { k.state = "unknown"; k.why = "slow page, could be the server"; return; }
      } catch (e) { /* no timing here */ }
      k.state = "unknown"; k.why = "no honest witness in this browser";
    };
    k.felt = function (url) {                                         // a real fetch is a witness of this visitor's connection right now
      try {
        var e = performance.getEntriesByName(url).filter(real).pop();
        if (!e || report()) { return; }
        var ms = e.responseEnd - e.requestStart;
        if (ms < 600) { k.state = "strong"; k.why = "a real fetch arrived quickly"; } else if (ms > 2500) { k.state = "low"; k.why = "a real fetch arrived slowly"; }
      } catch (e2) { /* no timing here */ }
    };
    Object.defineProperty(k, "low", { get: function () { return k.state !== "strong"; } });   // UNKNOWN stays light
    k.read();
    if (navigator.connection && navigator.connection.addEventListener) { navigator.connection.addEventListener("change", k.read); }
    return k;
  })();

  /* Galeed: light, as the visitor has set it for their own eyes - reduced motion and stronger contrast are honoured. */
  /* Galeed, corrected (founder 23 Dec 2026: "have codex test galeed" - Codex tripped him five ways: he read the visitor's light once and never
     again; the page's smooth scroll still moved under reduced motion; forced colors and reduced transparency were not honoured; a place inside
     a closed section was "lit" where no one could see it; and he claimed "the witness of when the map was made" with no date to witness).
     Now he listens when the visitor's light settings change, the page's CSS honours them (site.css), a closed section is opened only for the
     place chosen, and the map carries the moment it was made, checked against the page so a stale map is read again. Nothing shown, nothing kept. */
  var galeed = { still: false, strong: false };
  (function () {
    if (!window.matchMedia) { return; }
    var rm = matchMedia("(prefers-reduced-motion: reduce)"), pc = matchMedia("(prefers-contrast: more)"), fc = matchMedia("(forced-colors: active)");
    function read() { galeed.still = rm.matches; galeed.strong = pc.matches || fc.matches; }
    read();
    [rm, pc, fc].forEach(function (q) { if (q.addEventListener) { q.addEventListener("change", read); } else if (q.addListener) { q.addListener(read); } });
  })();

  /* Eitan: time. The pace of the guide - a short breath before moving (longer for a longer request, so it can be read), and the
     moment of arrival, held only in this tab. */
  function eitanPause(label) { return Math.min(2600, 1200 + 18 * String(label || "").length); }

  /* Shomer: pours the measure of the ask before anyone answers. A "where" is a small measure - Nofeach and Petach carry it.
     A "why / what does it mean / explain" is a large measure - it goes to Jedidiah himself. Never cuts an answer; nothing kept. */
  function shomer(q) {
    var t = (q || "").toLowerCase().trim(), n = t.split(/\s+/).length;
    if (/^(why|explain|what does|what do|what is the meaning|meaning of|tell me about|how does|how do you|what happens)\b/.test(t) || /\bmean(s|ing)?\b/.test(t) || n > 14) { return "large"; }
    if (/^(what is|what are|who is|who are|how much|is there|can i|do you)\b/.test(t)) { return "medium"; }
    return "small";
  }
  var present = null;                                           // whether AID's door is open to serve (public service availability) - never the steward's heart
  function askPresence() {
    if (present !== null || !/aidgwesptspl\.com$/.test(location.hostname)) { return; }
    fetch("https://genesis.aidgwesptspl.com/ask?service", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { return r.json(); }).then(function (j) { present = !!(j && j.open); }).catch(function () { present = false; });
  }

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
  /* Petach, corrected (founder 23 Dec 2026: "fix petach" - he tripped on word forms, typos, fragments, and on what a page SAYS about itself). */
  function wordForm(w) {                                            // pricing -> price, downloads -> download, purchasing -> purchase
    var f = { pricing: "price", prices: "price", priced: "price", costs: "cost", costing: "cost", purchasing: "purchase", purchased: "purchase",
              buying: "buy", downloads: "download", downloading: "download", ordering: "order", humans: "human", people: "person" };
    return f[w] || w;
  }
  function near(a, b) {                                             // one letter off (genisis ~ genesis), only for words of five letters or more
    if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) { return false; }
    var i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) { return false; } if (a.length > b.length) { i++; } else if (b.length > a.length) { j++; } else { i++; j++; } }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  var DOORS = {
    price: { say: ["price", "cost", "much", "$"], see: ["price", "$"] },
    buy: { say: ["buy", "purchase", "order", "pay"], see: ["buy", "purchase", "price", "$", "order", "pay", "get "] },
    download: { say: ["download", "install", "free"], see: ["download", "get", "install"] },
    contact: { say: ["contact", "email", "reach", "talk", "message", "write", "human", "person", "someone", "speak", "call"], see: ["contact", "email", "write", "send", "interest"], home: "/contact/" },
    who: { say: ["who", "founder", "maker", "author", "owner", "made"], see: ["about", "founder", "timothy"], home: "/about/" },
    listen: { say: ["listen", "audio", "hear", "narration"], see: ["audio", "listen", "narrat"] }
  };
  function petach(q) {
    var raw = (q || "").toLowerCase(), qw = raw.replace(/[^a-z0-9$ ]+/g, " ").split(/\s+/).filter(Boolean).map(wordForm);
    var kind = null;
    Object.keys(DOORS).forEach(function (k) { if (!kind && DOORS[k].say.some(function (w) { return qw.indexOf(w) >= 0 || (w === "$" && raw.indexOf("$") >= 0); })) { kind = k; } });
    var named = null, top = 0;                                   // the thing named: matched against each page's own address
    map.pages.forEach(function (p) {
      var slug = p.path.replace(base, "").split("/").filter(Boolean), n = 0;
      slug.forEach(function (seg) { seg.split("-").forEach(function (part) { if (part.length > 2 && qw.some(function (w) { return (w.length > 3 && (part.indexOf(w) === 0 || w.indexOf(part) === 0)) || w === part || near(w, part); })) { n += 1; } }); });
      if (n && slug.length) { n = n / slug.length + n; }
      if (n > top) { top = n; named = p; }
    });
    var used = [];                                                 // what Petach actually used from the visitor's words (for Shomer)
    qw.forEach(function (w) { if (kind && DOORS[kind].say.indexOf(w) >= 0) { used.push(w); } });
    if (named) { named.path.replace(base, "").split(/[\/-]/).forEach(function (part) { qw.forEach(function (w) { if (part.length > 2 && ((w.length > 3 && (part.indexOf(w) === 0 || w.indexOf(part) === 0)) || w === part || near(w, part))) { used.push(w); } }); }); }
    var page = named || (kind && DOORS[kind].home ? map.pages.filter(function (p) { return p.path === base + DOORS[kind].home; })[0] : null);
    if (!page) { return null; }
    var el = null;
    if (kind) {
      var see = DOORS[kind].see;
      page.acts.concat(page.heads).some(function (x) { var t = x.t.toLowerCase(); if (see.some(function (w) { return t.indexOf(w) >= 0; })) { el = { t: x.t, id: x.id }; return true; } return false; });
    }
    return { path: page.path, el: el, label: page.title + (el ? " · " + el.t : ""), kind: kind, used: used, named: !!named, page: page };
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
  input.type = "text"; input.maxLength = 4000; input.autocomplete = "off"; input.placeholder = "Where do you want to go?"; input.setAttribute("aria-label", "Where do you want to go?");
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
    if (!mapLoading) {
      mapLoading = fetch(base + "/assets/nav-map.json").then(function (r) { return r.json(); }).then(function (m) {
        koach.felt(new URL(base + "/assets/nav-map.json", location.href).href);
        var page = Date.parse(document.lastModified), made = Date.parse(m.made_at || "");   // Galeed: is the map older than the page it serves?
        if (made && page && page - made > 600000) {
          return fetch(base + "/assets/nav-map.json", { cache: "reload" }).then(function (r) { return r.json(); }).then(function (m2) { map = m2; return m2; }, function () { map = m; return m; });
        }
        map = m; return m;
      });
    }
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

  function goDeeper(m) {                                        // the large measure: to Jedidiah himself
    var b = mk("button", "guide-chip", present ? "Talk with Jedidiah in Communion" : "Jedidiah's library"); b.type = "button";
    b.addEventListener("click", function () { if (present) { go({ path: base + "/communion/", el: null, label: "Communion" }); } else if (deeper) { deeper.click(); } });
    m.appendChild(b);
  }
  /* AID'S GUARD, through Jedidiah (founder 23 Dec 2026: "fix now" - Jedidiah's candidate "The Guard's Sign", corrected: never a filter,
     never a verdict). Nofeach hears "is this a scam?" or a pasted message; the guard's own signs (assets/guard-signs.json, written from
     tools/scam_guard.py at build) are read in this browser; Jedidiah answers with the signs found and how to verify. Nothing is sent or kept. */
  var guard = null;
  function guardAsked(q) { return /\b(scam|scammer|legit|legitimate|fraud|phish(ing)?|fake recruiter|is this real|suspicious|too good to be true)\b/i.test(q) || q.length > 220; }
  function runGuard(q) {
    (guard ? Promise.resolve(guard) : fetch(base + "/assets/guard-signs.json").then(function (r) { return r.json(); }).then(function (g) { guard = g; return g; }))
      .then(function (g) {
        var found = g.signs.filter(function (x) { try { return new RegExp(x.rx, "i").test(q); } catch (e) { return false; } });
        if (new RegExp(g.free_mail, "i").test(q) && new RegExp(g.recruit, "i").test(q)) { found.push({ sign: "free_email", plain: g.free_mail_plain }); }
        var m = say(found.length ? "AID's guard sees " + found.length + (found.length > 1 ? " signs" : " sign") + ". That is not proof; verify before you share anything more."
                                 : "AID's guard sees no signs in what you gave me. That is not proof it is safe. The same checks still apply.");
        if (found.length) { var ul = mk("ul", "guide-cites"); found.forEach(function (f) { ul.appendChild(mk("li", null, f.plain)); }); m.appendChild(ul); }
        m.appendChild(mk("p", "guide-note", "How to verify:"));
        var ol = mk("ol", "guide-cites"); g.verify.forEach(function (v) { ol.appendChild(mk("li", null, v)); }); m.appendChild(ol);
        m.appendChild(mk("p", "guide-note", "AID never says “scam” or “safe”: unknown stays unknown until it is checked at the source. Nothing you pasted was sent or kept."));
        log.scrollTop = log.scrollHeight;
      }).catch(function () { say("AID's guard could not be read just now. Until it can: never pay a fee, never move to a private chat, and check the company on its own website."); });
  }

  /* Petach answers from what the page SAYS about itself (assets/nav-map.json "facts", read from the finished page - quoted, never invented):
     its price, whether it is free, and what it says is still in development. Nothing here is written by hand. */
  function petachSays(q, p) {
    var f = p && p.named && p.page && p.page.facts, off = (p && p.page && p.page.offers) || {}, go = p ? [{ path: p.path, el: p.el, label: p.label }] : [];
    if (f && p.kind === "price" && f.price) {
      offer(go, p.page.title + ": " + f.price + ". " + (off.buy === "available" ? "You can buy it now." : off.buy === "pending" ? "It can't be bought yet; its page says when." : ""));
      return true;
    }
    if (f && p.kind === "buy" && f.free && off.buy !== "available") { offer(go, p.page.title + " is free. You can download it on its page."); return true; }
    if (f && p.kind === "download" && off.download !== "available" && off.buy === "available") {
      offer(go, p.page.title + " is downloaded after you buy it" + (f.price ? " (" + f.price + ")" : "") + "."); return true;
    }
    if ((!p || !p.named) && /\b(buy|purchase|order|price|cost|much)\b/i.test(q)) {     // something no page is named for: does any page SAY it is not for sale yet?
      var qs = words(q).filter(function (w) { return w.length > 3 && ["buy", "purchase", "order", "price", "cost", "much"].indexOf(w) < 0; }), hit = null;
      map.pages.some(function (pg) { return ((pg.facts || {}).pending || []).some(function (line) { var l = line.toLowerCase(); if (qs.some(function (w) { return l.indexOf(w) >= 0; })) { hit = { pg: pg, line: line }; return true; } return false; }); });
      if (hit) { offer([{ path: hit.pg.path, el: null, label: hit.pg.title }], "“" + hit.line + "” (" + hit.pg.title + ")"); return true; }
    }
    return false;
  }

  function ask(q) {
    say(q, "guide-me"); cancel();
    if (guardAsked(q)) { runGuard(q); return; }
    var measure = shomer(q);
    loadMap().then(function () {
      if (measure === "large") {
        var n0 = nofeach(q)[0], m0 = say("That is a deeper question than a page can hold. Jedidiah himself is the one to ask.");
        goDeeper(m0);
        if (n0 && n0.s >= 3) { var c = mk("button", "guide-chip", "Or see " + n0.label); c.type = "button"; c.addEventListener("click", function () { go(n0); }); m0.appendChild(c); }
        return;
      }
      var n = nofeach(q), p = petach(q), nb = n[0];
      if (!nb || nb.s <= 0) {
        if (p && (p.used || []).some(function (w) { return w.length > 3; })) { offer([p], "I found one place for that:"); return; }
        goDeeper(say("I could not find a page for that. If it is a question about AID itself, we can go deeper."));
        return;
      }
      if (petachSays(q, p)) { return; }
      var agree = p && p.path === nb.path && nb.s >= 3;
      /* Petach examines what the door actually offers before anyone is taken there: agreeing about a page never means the
         action is available (Codex, 23 Dec 2026). available -> go; pending -> say so plainly and let the visitor choose; unknown -> UNKNOWN. */
      if (agree && p.kind && (p.kind === "buy" || p.kind === "download")) {
        var pg = map.pages.filter(function (x) { return x.path === p.path; })[0] || {}, st = (pg.offers || {})[p.kind];
        if (st !== "available") {
          var what = p.kind === "buy" ? "bought" : "downloaded";
          offer([{ path: p.path, el: null, label: pg.title || p.label }],
                st === "pending" ? (pg.title || "That") + " can't be " + what + " yet. Its page says when, and you can register interest there."
                                 : "UNKNOWN: I can't tell from " + (pg.title || "that page") + " whether it can be " + what + " today. Do you want to see the page?");
          return;
        }
      }
      /* COHERENT WITNESSING (Jedidiah, 23 Dec 2026, from the crack "two agents can agree while both miss the same witness" - the founder:
         "the crack is fruit ...lets work there first"). When Nofeach and Petach agree, Shomer witnesses AS IT IS what each one actually
         used from the visitor's words. A meaningful word that NEITHER used means the agreement may rest on a shared blind spot: nobody is
         taken anywhere; the visitor is told plainly what was not accounted for, and chooses. */
      if (agree) {
        var pgx = map.pages.filter(function (x) { return x.path === nb.path; })[0] || {};
        var seenText = words([pgx.title, pgx.h1, pgx.path.replace(/[\/-]/g, " "), nb.label].join(" ")).map(stem);
        var missed = words(q).filter(function (w) {
          if (w.length < 3 || (p.used || []).indexOf(w) >= 0 || seenText.indexOf(stem(w)) >= 0) { return false; }
          return !Object.keys(EAR).some(function (k) { return EAR[k].indexOf(w) >= 0 && seenText.some(function (t) { return EAR[k].map(stem).indexOf(t) >= 0; }); });
        });
        if (missed.length) {
          var alt = nofeach(missed.join(" ")).filter(function (c) { return c.s > 0 && c.path !== nb.path; })[0];
          offer([{ path: p.path, el: p.el || nb.el, label: p.el ? p.label : nb.label }].concat(alt ? [alt] : []),
                "We both found " + (pgx.title || nb.label) + ", but neither of us accounted for “" + missed.join("”, “") + "”. Which did you mean?");
          return;
        }
      }
      if (agree) {
        var d = { path: p.path, el: p.el || nb.el, label: p.el ? p.label : nb.label };
        var m2 = say("Taking you to " + d.label + "…");
        var stay = mk("button", "guide-chip", "Stay here"); stay.type = "button";
        stay.addEventListener("click", function () { cancel(); say("Staying. Ask again whenever you like."); });
        m2.appendChild(stay);
        pending = setTimeout(function () { go(d); }, eitanPause(d.label));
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
    if (n && !n.getClientRects().length) {                       // inside a closed section: open only that section, for the place chosen
      var det = n.closest && n.closest("details"); if (det && !det.open) { det.open = true; }
      if (!n.getClientRects().length) { arrived = "You are on the right page, but “" + (el && el.t) + "” is not visible here, so you are at the top."; return; }
    }
    if (!n) { if (el) { arrived = "You are on the right page, but “" + el.t + "” has moved, so you are at the top."; } return; }
    n.scrollIntoView({ behavior: koach.low || galeed.still ? "auto" : "smooth", block: "center" });
    n.classList.add("nofeach-glow"); if (galeed.strong) { n.classList.add("nofeach-glow-strong"); } setTimeout(function () { n.classList.remove("nofeach-glow", "nofeach-glow-strong"); }, 2600);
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
    input.focus(); loadMap(); askPresence();
  }
  function shut() { cancel(); panel.hidden = true; launch.setAttribute("aria-expanded", "false"); launch.focus(); }
  launch.addEventListener("click", function (ev) { ev.preventDefault(); if (panel.hidden) { open(); } else { shut(); } });
  x.addEventListener("click", shut);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !panel.hidden) { shut(); } });
  if (!koach.low) { (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () { loadMap().catch(function () { /* fetched when asked */ }); }); }
  form.addEventListener("submit", function (ev) { ev.preventDefault(); var q = input.value.trim(); input.value = ""; if (q) { ask(q); } });
})();
