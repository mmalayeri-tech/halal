// Bewertungen, Legit-Stimmen, Login & Punktesystem.
// Backend: Supabase (wenn in config.js eingetragen), sonst Demo-Modus mit localStorage.
window.Reviews = (() => {
  const cfg = window.HM_CONFIG || {};
  const LIVE = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const sb = LIVE ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

  const ico = (name, cls = "") => `<span class="ico ${cls}" style="--i:url(assets/icons/${name.includes("/") ? name : "ui/" + name}.svg)" aria-hidden="true"></span>`;
  const LEVELS = [
    { xp: 0, name: "Lehrling", icon: ico("compass") },
    { xp: 100, name: "Kundschafter", icon: ico("binoculars") },
    { xp: 300, name: "Halal-Detektiv", icon: ico("magnifier-check") },
    { xp: 700, name: "Gourmet-Gelehrter", icon: ico("scroll") },
    { xp: 1500, name: "Legende von Wien", icon: ico("crown") },
  ];
  const BADGES = [
    { id: "first", icon: ico("sprout"), name: "Erste Bewertung", test: (s) => s.reviews >= 1 },
    { id: "regular", icon: ico("plate"), name: "Stammgast (10 Bewertungen)", test: (s) => s.reviews >= 10 },
    { id: "explorer", icon: ico("map"), name: "Entdecker (als Erste/r an einem Ort)", test: (s) => s.firsts >= 1 },
    { id: "pioneer", icon: ico("flag"), name: "Pionier (5× als Erste/r)", test: (s) => s.firsts >= 5 },
    { id: "bazaar", icon: ico("cuisine/basket"), name: "Basar-Boss (3 Supermärkte)", test: (s) => s.markets >= 3 },
    { id: "samurai", icon: ico("cuisine/sushi"), name: "Sushi-Samurai (3× Grüne Oase)", test: (s) => s.oasis >= 3 },
  ];
  const VERDICT = { legit: `${ico("check-circle")} Legit halal`, zweifel: `${ico("warning")} Zweifel`, nicht_halal: `${ico("x-circle")} Nicht halal` };
  const level = (xp) => { let i = 0; LEVELS.forEach((l, j) => { if (xp >= l.xp) i = j; }); return i; };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pid = (p) => `${p.name}|${(+p.lat).toFixed(4)}|${(+p.lon).toFixed(4)}`.toLowerCase().slice(0, 120);

  let user = null;        // { id, username, email? }
  let board = [];         // Bestenliste [{user_id, username, reviews, firsts, markets, oasis, xp}]
  let all = [];           // alle Bewertungen (kompakt) für die Glaubwürdigkeit
  let stats = new Map();  // place_id -> Statistik
  const byId = new Map(); // place_id -> Ort
  let onChange = () => {};
  let booting = true;

  // ---------- Backend: Demo ----------
  const demo = {
    load: () => JSON.parse(localStorage.getItem("hm_reviews") || "[]"),
    save: (r) => localStorage.setItem("hm_reviews", JSON.stringify(r)),
    async session() { const u = JSON.parse(localStorage.getItem("hm_user") || "null"); return u; },
    async reviews() { return demo.load(); },
    async upsert(r) {
      const rs = demo.load().filter((x) => !(x.place_id === r.place_id && x.user_id === user.id));
      const old = demo.load().find((x) => x.place_id === r.place_id && x.user_id === user.id);
      rs.push({ ...r, user_id: user.id, username: user.username, created_at: old?.created_at || new Date().toISOString(), updated_at: new Date().toISOString() });
      demo.save(rs);
    },
    async board() {
      const rs = demo.load(), firsts = {};
      [...rs].sort((a, b) => a.created_at.localeCompare(b.created_at)).forEach((r) => (firsts[r.place_id] ||= r.user_id));
      const m = {};
      rs.forEach((r) => {
        const s = (m[r.user_id] ||= { user_id: r.user_id, username: r.username, reviews: 0, firsts: 0, markets: 0, oasis: 0, xp: 0 });
        s.reviews++; s.xp += 20 + (r.comment.length >= 30 ? 10 : 0);
        if (r.place_tier === 4) s.markets++;
        if (r.place_tier === 3) s.oasis++;
      });
      Object.values(firsts).forEach((u) => { if (m[u]) { m[u].firsts++; m[u].xp += 30; } });
      if (user && !m[user.id]) m[user.id] = { user_id: user.id, username: user.username, reviews: 0, firsts: 0, markets: 0, oasis: 0, xp: 0 };
      return Object.values(m);
    },
    async signIn() {
      const name = await askName();
      if (!name) return;
      user = { id: "demo-" + Math.random().toString(36).slice(2, 9), username: name };
      localStorage.setItem("hm_user", JSON.stringify(user));
    },
    async signOut() { localStorage.removeItem("hm_user"); user = null; },
  };

  // ---------- Backend: Supabase ----------
  const live = {
    async session() {
      const { data } = await sb.auth.getSession();
      const u = data.session?.user;
      if (!u) return null;
      const { data: prof } = await sb.from("profiles").select("username").eq("id", u.id).maybeSingle();
      if (prof) return { id: u.id, username: prof.username, email: u.email };
      const name = await askName();
      if (!name) return null;
      const { error } = await sb.from("profiles").insert({ id: u.id, username: name });
      if (error) { toast(error.code === "23505" ? "Name ist schon vergeben – bitte einen anderen wählen." : "Profil konnte nicht angelegt werden."); return live.session(); }
      return { id: u.id, username: name, email: u.email };
    },
    async reviews() {
      const { data, error } = await sb.from("reviews").select("place_id,place_tier,user_id,stars,verdict,alcohol,alcohol_food,comment,created_at,updated_at,profiles(username)").order("created_at", { ascending: false }).limit(5000);
      if (error) throw error;
      return data.map((r) => ({ ...r, username: r.profiles?.username || "?" }));
    },
    async upsert(r) {
      const { error } = await sb.from("reviews").upsert({ ...r, user_id: user.id, updated_at: new Date().toISOString() }, { onConflict: "place_id,user_id" });
      if (error) throw error;
    },
    async board() { const { data } = await sb.from("leaderboard").select("*"); return data || []; },
    async signIn(email) {
      const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
    },
    async google() { await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } }); },
    async signOut() { await sb.auth.signOut(); user = null; },
  };
  const api = LIVE ? live : demo;

  // ---------- Glaubwürdigkeit ----------
  function recompute() {
    const xpOf = new Map(board.map((b) => [b.user_id, b.xp]));
    stats = new Map();
    for (const r of all) {
      const s = stats.get(r.place_id) || { n: 0, stars: 0, w: 0, legit: 0, zweifel: 0, nicht_halal: 0, wl: 0, wn: 0, alc: 0, alcFood: 0 };
      const w = 1 + 0.5 * level(xpOf.get(r.user_id) || 0); // erfahrene Spieler zählen mehr
      s.n++; s.stars += r.stars; s.w += w; s[r.verdict]++;
      if (r.verdict === "legit") s.wl += w;
      if (r.verdict === "nicht_halal") s.wn += w;
      if (r.alcohol === "ja") s.alc++;
      if (r.alcohol_food === "ja") s.alcFood++;
      stats.set(r.place_id, s);
    }
    for (const s of stats.values()) {
      s.avg = s.stars / s.n;
      s.score = s.wl / s.w;
      s.status = s.wn / s.w >= 0.5 ? { k: "bad", i: "x-circle", t: "Community meldet: nicht halal" }
        : s.score >= 0.85 && s.w >= 10 ? { k: "gold", i: "trophy", t: "Gold-Vertrauen" }
        : s.score >= 0.75 && s.w >= 3 ? { k: "ok", i: "check-circle", t: "Community-bestätigt" }
        : { k: "mid", i: "clock", t: "Wird geprüft" };
    }
  }
  async function refresh() {
    try { [all, board] = await Promise.all([api.reviews(), api.board()]); } catch (e) { console.warn("Bewertungen nicht ladbar", e); }
    recompute();
    updateAccount();
    onChange();
  }

  const myStats = () => board.find((b) => user && b.user_id === user.id) || { reviews: 0, firsts: 0, markets: 0, oasis: 0, xp: 0 };

  // ---------- UI-Bausteine ----------
  const stars = (n) => `<span class="stars" role="img" aria-label="${Math.round(n)} von 5 Sternen">${[1, 2, 3, 4, 5].map((i) => ico(i <= Math.round(n) ? "star" : "star-outline")).join("")}</span>`;
  function cardBadge(p) {
    const s = stats.get(pid(p));
    if (!s) return "";
    return `<span class="cred cred-${s.status.k}" title="${esc(s.status.t)}">${ico(s.status.i)} ${s.legit} · ${stars(s.avg)}</span>`;
  }
  function popupBlock(p) {
    const id = pid(p), s = stats.get(id);
    byId.set(id, p);
    const meter = s
      ? `<div class="meter"><div class="meter-fill cred-${s.status.k}" style="width:${Math.round(s.score * 100)}%"></div></div>
         <p class="cred-line"><b>${ico(s.status.i)} ${s.status.t}</b><br>${stars(s.avg)} ${s.avg.toFixed(1).replace(".", ",")} · ${ico("check-circle")} ${s.legit} · ${ico("warning")} ${s.zweifel} · ${ico("x-circle")} ${s.nicht_halal}${s.alc ? `<br>${ico("glass")} ${s.alc}× gemeldet: alkoholische Getränke im Lokal` : ""}${s.alcFood ? `<br>${ico("warning")} ${s.alcFood}× gemeldet: Alkohol im Essen` : ""}</p>`
      : `<p class="cred-line">${ico("clock")} Noch keine Community-Bewertung – sei die/der Erste! <b>+50 XP</b></p>`;
    return `<div class="rv">${meter}<button class="btn primary js-rv" data-pid="${esc(id)}">${ico("star")} Bewerten & Legit-Check (${s ? s.n : 0})</button></div>`;
  }

  // ---------- Modal ----------
  const dlg = () => document.getElementById("modal");
  function open(html) {
    const d = dlg();
    d.querySelector(".modal-body").innerHTML = html;
    if (!d.open) d.showModal();
    return d;
  }
  const close = () => dlg().close();

  function askName() {
    return new Promise((ok) => {
      const d = open(`<h2>${ico("user")} Wähle deinen Spielernamen</h2>
        <p class="muted">Er wird bei deinen Bewertungen und in der Bestenliste angezeigt. 3–20 Zeichen.</p>
        <form class="mform" id="name-form"><input name="n" required minlength="3" maxlength="20" placeholder="z. B. DönerDetektiv" autocomplete="nickname">
        <button class="btn primary">Los geht's</button></form>`);
      let done = false;
      const finish = (v) => { if (!done) { done = true; ok(v); } };
      d.querySelector("#name-form").onsubmit = (e) => { e.preventDefault(); finish(e.target.n.value.trim()); close(); };
      // erst nach einem Tick lauschen, damit ein noch ausstehendes "close" des vorherigen Dialogs nicht abbricht
      setTimeout(() => d.addEventListener("close", () => finish(null), { once: true }), 0);
    });
  }

  function loginView() {
    const html = LIVE
      ? `<h2>${ico("user")} Anmelden</h2><p class="muted">Wir schicken dir einen Login-Link per E-Mail – kein Passwort nötig.</p>
         <form class="mform" id="login-form"><input name="email" type="email" required placeholder="deine@email.at" autocomplete="email">
         <button class="btn primary">${ico("mail")} Login-Link senden</button></form>
         ${cfg.GOOGLE_LOGIN ? `<button class="btn ghost wide" id="google">Mit Google anmelden</button>` : ""}`
      : `<h2>${ico("user")} Anmelden (Demo-Modus)</h2><p class="muted">Der Server für gemeinsame Bewertungen ist noch nicht verbunden.
         Du kannst alles ausprobieren – Bewertungen bleiben vorerst nur auf diesem Gerät.</p>
         <button class="btn primary wide" id="demo-login">Spielernamen wählen & starten</button>`;
    const d = open(html);
    d.querySelector("#login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try { await api.signIn(e.target.email.value.trim()); open(`<h2>${ico("mail")} Check deine E-Mails</h2><p>Klick auf den Link in der Mail, dann bist du eingeloggt.</p>`); }
      catch { toast("Login-Link konnte nicht gesendet werden."); }
    });
    d.querySelector("#google")?.addEventListener("click", () => live.google());
    d.querySelector("#demo-login")?.addEventListener("click", async () => { await demo.signIn(); await refresh(); if (user) toast(`${ico("user")} Willkommen, ${esc(user.username)}!`); });
  }

  function profileView() {
    const s = myStats(), li = level(s.xp), L = LEVELS[li], N = LEVELS[li + 1];
    const pct = N ? Math.round(((s.xp - L.xp) / (N.xp - L.xp)) * 100) : 100;
    const top = [...board].sort((a, b) => b.xp - a.xp).slice(0, 10);
    const d = open(`<h2>${L.icon} ${esc(user.username)}</h2>
      <p class="lvl">Level ${li + 1} · <b>${L.name}</b> · ${s.xp} XP</p>
      <div class="xpbar"><div style="width:${pct}%"></div></div>
      <p class="muted">${N ? `Noch ${N.xp - s.xp} XP bis <b>${N.icon} ${N.name}</b>` : `Höchstes Level erreicht! ${ico("crown")}`}</p>
      <h3>Abzeichen</h3>
      <div class="badges">${BADGES.map((b) => `<span class="bdg ${b.test(s) ? "on" : ""}" title="${esc(b.name)}">${b.icon}<small>${esc(b.name.split(" (")[0])}</small></span>`).join("")}</div>
      <h3>${ico("trophy")} Bestenliste</h3>
      <ol class="board">${top.map((b) => `<li class="${b.user_id === user.id ? "me-row" : ""}"><span>${LEVELS[level(b.xp)].icon} ${esc(b.username)}</span><b>${b.xp} XP</b></li>`).join("") || "<li>Noch niemand – leg los!</li>"}</ol>
      <p class="muted small">XP: 20 pro Bewertung · +10 mit Kommentar (ab 30 Zeichen) · +30 als Erste/r an einem Ort.
      Höhere Level zählen beim Legit-Check stärker.</p>
      <button class="btn ghost wide" id="logout">${ico("logout")} Abmelden</button>`);
    d.querySelector("#logout").onclick = async () => { await api.signOut(); close(); await refresh(); toast("Abgemeldet."); };
  }

  function placeView(id) {
    const p = byId.get(id), s = stats.get(id);
    const rs = all.filter((r) => r.place_id === id).sort((a, b) => (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at));
    const mine = user && rs.find((r) => r.user_id === user.id);
    const xpOf = new Map(board.map((b) => [b.user_id, b.xp]));
    const form = user
      ? `<form class="mform rvform" id="rv-form">
          <label>Ist es legit halal?</label>
          <div class="seg">${Object.entries(VERDICT).map(([k, v]) => `<label><input type="radio" name="verdict" value="${k}" ${mine?.verdict === k || (!mine && k === "legit") ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>
          <label>Werden alkoholische Getränke verkauft oder ausgeschenkt?<small class="muted"> (Bier, Wein, Flaschen im Kühlschrank …)</small></label>
          <div class="seg">${[["nein", `${ico("no-alcohol")} Nein`], ["ja", `${ico("glass")} Ja`], ["unbekannt", `${ico("question")} Weiß nicht`]].map(([k, v]) => `<label><input type="radio" name="alcohol" value="${k}" ${(mine?.alcohol || "unbekannt") === k ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>
          <label>Wird mit Alkohol gekocht?<small class="muted"> (z. B. Wein in der Soße, Rum im Dessert)</small></label>
          <div class="seg">${[["nein", `${ico("no-alcohol")} Nein`], ["ja", `${ico("warning")} Ja`], ["unbekannt", `${ico("question")} Weiß nicht`]].map(([k, v]) => `<label><input type="radio" name="alcohol_food" value="${k}" ${(mine?.alcohol_food || "unbekannt") === k ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>
          <label>Sterne</label>
          <div class="starpick">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" id="st${n}" name="stars" value="${n}" ${(mine?.stars || 5) === n ? "checked" : ""}><label for="st${n}" title="${n} Sterne">${ico("star")}</label>`).join("")}</div>
          <textarea name="comment" maxlength="500" rows="3" placeholder="Was hast du gesehen? Zertifikat, Fleischquelle, Personal gefragt … (ab 30 Zeichen +10 XP)">${esc(mine?.comment || "")}</textarea>
          <button class="btn primary wide">${mine ? "Bewertung aktualisieren" : "Bewertung abgeben (+20 XP)"}</button>
        </form>`
      : `<button class="btn primary wide" id="rv-login">${ico("user")} Anmelden, um zu bewerten</button>`;
    const d = open(`<h2>${esc(p?.name || "Ort")}</h2>
      ${s ? `<p class="cred-line"><b>${ico(s.status.i)} ${s.status.t}</b> · ${stars(s.avg)} ${s.avg.toFixed(1).replace(".", ",")} aus ${s.n} Bewertung${s.n === 1 ? "" : "en"}</p>
        <div class="meter"><div class="meter-fill cred-${s.status.k}" style="width:${Math.round(s.score * 100)}%"></div></div>` : `<p class="muted">Noch keine Bewertungen. Erste Bewertung = <b>+50 XP</b> & Abzeichen „Entdecker“ ${ico("map")}</p>`}
      ${form}
      <h3>Stimmen der Community</h3>
      <ul class="rvlist">${rs.map((r) => `<li><div><b>${LEVELS[level(xpOf.get(r.user_id) || 0)].icon} ${esc(r.username)}</b> <span class="muted">${stars(r.stars)}</span></div>
        <div>${VERDICT[r.verdict]}${r.alcohol === "ja" ? ` · ${ico("glass")} Getränke mit Alkohol` : r.alcohol === "nein" ? ` · ${ico("no-alcohol")} kein Alkohol-Ausschank` : ""}${r.alcohol_food === "ja" ? ` · ${ico("warning")} Alkohol im Essen` : r.alcohol_food === "nein" ? ` · ${ico("no-alcohol")} Essen ohne Alkohol` : ""}</div>
        ${r.comment ? `<p>${esc(r.comment)}</p>` : ""}<small class="muted">${new Date(r.updated_at || r.created_at).toLocaleDateString("de-AT")}</small></li>`).join("") || `<li class="muted">Noch leer.</li>`}</ul>
      ${LIVE ? "" : `<p class="muted small">Demo-Modus: Bewertungen sind nur auf diesem Gerät gespeichert.</p>`}`);
    d.querySelector("#rv-login")?.addEventListener("click", loginView);
    d.querySelector("#rv-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(e.target), before = myStats(), lvBefore = level(before.xp);
      try {
        await api.upsert({ place_id: id, place_name: (p?.name || "").slice(0, 120), place_tier: p?.tier || 3,
          stars: +f.get("stars"), verdict: f.get("verdict"), alcohol: f.get("alcohol"), alcohol_food: f.get("alcohol_food") || "unbekannt", comment: String(f.get("comment") || "").trim().slice(0, 500) });
      } catch { return toast("Speichern fehlgeschlagen – bitte später nochmal."); }
      await refresh();
      const after = myStats(), gained = after.xp - before.xp;
      if (gained > 0) toast(`${ico("bolt")} +${gained} XP!`, true);
      if (level(after.xp) > lvBefore) setTimeout(() => toast(`${ico("level-up")} Level up! ${LEVELS[level(after.xp)].icon} ${LEVELS[level(after.xp)].name}`, true), 1300);
      BADGES.filter((b) => b.test(after) && !b.test(before)).forEach((b, i) => setTimeout(() => toast(`Neues Abzeichen: ${b.icon} ${esc(b.name)}`, true), 2400 + i * 1200));
      placeView(id);
    });
  }

  // ---------- Toast & Konto-Knopf ----------
  function toast(msg, big) {
    const t = document.createElement("div");
    t.className = "toast" + (big ? " big" : "");
    t.innerHTML = msg; // Aufrufer escapen Nutzereingaben
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("out"), 2200);
    setTimeout(() => t.remove(), 2800);
  }
  function updateAccount() {
    const b = document.getElementById("account");
    if (!b) return;
    if (!user) { b.innerHTML = `${ico("user")}<span class="acc-name">Anmelden</span>`; return; }
    const s = myStats(), L = LEVELS[level(s.xp)];
    b.innerHTML = `${L.icon}<span class="acc-name">${esc(user.username)}</span><span class="acc-xp">${s.xp} XP</span>`;
  }

  async function init(cb) {
    onChange = cb || onChange;
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".js-rv");
      if (b) placeView(b.dataset.pid);
    });
    document.getElementById("account").onclick = () => (user ? profileView() : loginView());
    dlg().querySelector(".modal-x").onclick = close;
    dlg().addEventListener("click", (e) => { if (e.target === dlg()) close(); });
    if (LIVE) sb.auth.onAuthStateChange(async (ev) => { if (ev === "SIGNED_IN" && !user && !booting) { user = await api.session(); await refresh(); if (user) toast(`${ico("user")} Willkommen, ${esc(user.username)}!`); } });
    user = await api.session();
    booting = false;
    await refresh();
  }

  return { init, pid, cardBadge, popupBlock, register: (p) => byId.set(pid(p), p), get live() { return LIVE; } };
})();
