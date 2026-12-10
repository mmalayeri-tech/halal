(() => {
  const TIERS = {
    1: { name: "Reines Gold", desc: "100 % halal · kein Alkohol", img: "assets/reines-gold.png" },
    2: { name: "Halal-Hafen", desc: "Fleisch halal · Alkohol möglich", img: "assets/halal-hafen.png" },
    3: { name: "Grüne Oase", desc: "nicht halal · viel Veggie, Fisch & Asiatisch", img: "assets/gruene-oase.png" },
    4: { name: "Halal-Basar", desc: "Halal-Supermärkte & Fleischhauer", emoji: "🛒" },
  };
  const VIENNA = [48.2082, 16.3738];
  const PAGE = 50;
  const DE = { turkish: "türkisch", kebab: "Kebap", pizza: "Pizza", italian_pizza: "Pizza", arab: "arabisch", persian: "persisch",
    burger: "Burger", chicken: "Hähnchen", fish: "Fisch", seafood: "Meeresfrüchte", vegetarian: "vegetarisch", vegan: "vegan",
    italian: "italienisch", indian: "indisch", noodle: "Nudeln", noodles: "Nudeln", ramen: "Ramen", falafel: "Falafel",
    sausage: "Würstel", hot_dog: "Hot Dog", regional: "regional", croatian: "kroatisch", greek: "griechisch", austrian: "österreichisch",
    asian: "asiatisch", chinese: "chinesisch", japanese: "japanisch", sushi: "Sushi", grill: "Grill", barbecue: "Grill",
    fish_and_chips: "Fish & Chips", breakfast: "Frühstück", coffee_shop: "Kaffee", ice_cream: "Eis", tea: "Tee", dessert: "Dessert",
    curry: "Curry", srilankan: "sri-lankisch", peruvian: "peruanisch", ukrainian: "ukrainisch", heuriger: "Heuriger", viennese: "wienerisch",
    salad: "Salat", international: "international", thai: "thailändisch", vietnamese: "vietnamesisch", korean: "koreanisch",
    nepalese: "nepalesisch", dim_sum: "Dim Sum", bubble_tea: "Bubble Tea", hot_pot: "Hot Pot", pakistani: "pakistanisch",
    supermarket: "Supermarkt", convenience: "Nahversorger", butcher: "Fleischhauer", greengrocer: "Obst & Gemüse" };
  const de = (c) => (c || "").split(/,\s*/).filter(Boolean).map((x) => DE[x] || x.replace(/_/g, " ")).join(", ");
  const active = new Set([1, 2, 3, 4]);
  let places = window.PLACES.slice();
  let me = null;
  let limit = PAGE;

  const map = L.map("map", { zoomControl: true }).setView(VIENNA, 13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  const cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 45, disableClusteringAtZoom: 17 });
  map.addLayer(cluster);
  let meMarker = null;

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const badge = (tier, cls) => TIERS[tier].emoji
    ? `<span class="${cls} emoji" role="img" aria-label="${TIERS[tier].name}">${TIERS[tier].emoji}</span>`
    : `<img class="${cls}" src="${TIERS[tier].img}" alt="${TIERS[tier].name}">`;

  function km(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmt = (d) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`);
  const walk = (d) => `${Math.max(1, Math.round((d / 4.8) * 60))} Min. zu Fuß`;

  const icons = {};
  const icon = (tier) => (icons[tier] ||= L.divIcon({
    className: "", html: `<div class="pin t${tier}">${badge(tier, "pinimg")}</div>`,
    iconSize: [38, 38], iconAnchor: [19, 38], popupAnchor: [0, -34],
  }));

  function popup(p) {
    const t = TIERS[p.tier];
    const nav = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
    return `<div class="popup">
      <h3>${esc(p.name)}</h3>
      ${p.nick ? `<p><em>„${esc(p.nick)}“</em></p>` : ""}
      <p class="tierline">${badge(p.tier, "tierimg")}<span><b>${t.name}</b><br>${t.desc}</span></p>
      ${p.cuisine ? `<p>${p.tier === 4 ? "🏪" : "🍽️"} ${esc(de(p.cuisine))}</p>` : ""}
      ${p.addr ? `<p>📫 ${esc(p.addr)}</p>` : ""}
      ${p.hours ? `<p>🕒 ${esc(p.hours)}</p>` : ""}
      ${p.note ? `<p>ℹ️ ${esc(p.note)}</p>` : ""}
      <p>Quelle: ${esc(p.src)}${me ? ` · ${fmt(p._d)}` : ""}</p>
      <p><a href="${nav}" target="_blank" rel="noopener">🧭 Route</a>
      ${p.web ? ` · <a href="${esc(p.web)}" target="_blank" rel="noopener">Website</a>` : ""}</p>
    </div>`;
  }

  function render(keepLimit) {
    if (!keepLimit) limit = PAGE;
    const q = $("#search").value.trim().toLowerCase();
    const shown = places.filter((p) => active.has(p.tier) && (!q || [p.name, p.nick, p.cuisine, de(p.cuisine), p.addr].join(" ").toLowerCase().includes(q)));
    if (me) {
      shown.forEach((p) => (p._d = km(me, p)));
      shown.sort((a, b) => a._d - b._d);
    } else {
      shown.sort((a, b) => a.tier - b.tier || (b.src === "Recherche") - (a.src === "Recherche") || a.name.localeCompare(b.name, "de"));
    }

    cluster.clearLayers();
    const byPlace = new Map();
    cluster.addLayers(shown.map((p) => {
      const m = L.marker([p.lat, p.lon], { icon: icon(p.tier) }).bindPopup(popup(p));
      byPlace.set(p, m);
      return m;
    }));

    const list = $("#list");
    list.innerHTML = "";
    shown.slice(0, limit).forEach((p) => {
      const li = document.createElement("li");
      li.className = `card t${p.tier}`;
      li.innerHTML = `${badge(p.tier, "thumb")}<div class="body"><div class="row"><h3>${esc(p.name)}${p.src === "Recherche" ? '<span class="badge ver">recherchiert</span>' : ""}</h3>
        ${me ? `<span class="dist">${fmt(p._d)}</span>` : ""}</div>
        ${p.nick ? `<div class="nick">„${esc(p.nick)}“</div>` : ""}
        <div class="meta">${TIERS[p.tier].name}${p.cuisine ? " · " + esc(de(p.cuisine)) : ""}${me ? " · " + walk(p._d) : ""}</div>
        ${p.addr ? `<div class="meta">${esc(p.addr)}</div>` : ""}</div>`;
      li.onclick = () => cluster.zoomToShowLayer(byPlace.get(p), () => byPlace.get(p).openPopup());
      list.appendChild(li);
    });
    if (shown.length > limit) {
      const more = document.createElement("li");
      more.innerHTML = `<button class="btn ghost">Weitere ${Math.min(PAGE, shown.length - limit)} anzeigen (${shown.length - limit} übrig)</button>`;
      more.firstChild.onclick = () => { limit += PAGE; render(true); };
      list.appendChild(more);
    }

    const c = { 1: 0, 2: 0, 3: 0, 4: 0 };
    shown.forEach((p) => c[p.tier]++);
    $("#status").textContent = me
      ? `${shown.length} Orte, nach Entfernung sortiert. Am nächsten: ${shown[0] ? `${shown[0].name} (${fmt(shown[0]._d)})` : "–"}`
      : `${shown.length} Orte · Reines Gold ${c[1]} · Halal-Hafen ${c[2]} · Grüne Oase ${c[3]} · 🛒 ${c[4]}. Tippe auf „In meiner Nähe“.`;
  }

  // Standort
  $("#locate").onclick = () => {
    if (!navigator.geolocation) return ($("#status").textContent = "Dein Browser unterstützt keine Standortbestimmung.");
    $("#status").textContent = "Suche deinen Standort …";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        me = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        if (meMarker) meMarker.remove();
        meMarker = L.marker([me.lat, me.lon], { icon: L.divIcon({ className: "", html: '<div class="me"></div>', iconSize: [16, 16] }), zIndexOffset: 1000 })
          .bindPopup("Du bist hier").addTo(map);
        render();
        const near = places.filter((p) => active.has(p.tier)).sort((a, b) => a._d - b._d).slice(0, 5);
        map.fitBounds(L.latLngBounds([[me.lat, me.lon], ...near.map((p) => [p.lat, p.lon])]).pad(0.2));
      },
      () => ($("#status").textContent = "Standort nicht verfügbar – bitte Freigabe erlauben."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Filter & Suche
  document.querySelectorAll(".chip").forEach((b) =>
    b.addEventListener("click", () => {
      const t = +b.dataset.tier;
      active.has(t) ? active.delete(t) : active.add(t);
      b.classList.toggle("active", active.has(t));
      render();
    })
  );
  $("#search").addEventListener("input", () => render());

  // Live-Daten aus OpenStreetMap (gleiche Regeln wie scripts/build_data.py)
  const ASIAN = /sushi|japanese|chinese|thai|vietnamese|korean|asian|indian|nepalese|noodle|ramen/;
  const CHAINS = ["billa", "spar", "hofer", "penny", "lidl", "nah & frisch", "merkur", "unimarkt", "miso"];
  function classify(t) {
    const halal = t["diet:halal"], alc = t["drink:alcohol"] || t.alcohol, cui = t.cuisine || "", low = t.name.toLowerCase();
    if (t.shop) return ["supermarket", "convenience", "butcher", "greengrocer"].includes(t.shop) && !CHAINS.some((c) => low.includes(c)) ? 4 : 0;
    if (!["restaurant", "fast_food", "cafe"].includes(t.amenity)) return 0;
    if (low.includes("zushi")) return 2;
    if (halal === "only" && alc !== "yes") return 1;
    if (halal === "only" || halal === "yes") return 2;
    if (/fish|seafood|vegetarian|vegan/.test(cui) || ASIAN.test(cui) || ["yes", "only"].includes(t["diet:vegetarian"]) || ["yes", "only"].includes(t["diet:vegan"])) return 3;
    return 0;
  }
  $("#live").onclick = async () => {
    const btn = $("#live");
    btn.disabled = true;
    btn.textContent = "⏳ Lade Live-Daten …";
    const b = "48.11,16.18,48.33,16.58";
    const q = `[out:json][timeout:120];(nwr["diet:halal"~"yes|only"](${b});` +
      `nwr["amenity"="restaurant"]["cuisine"~"vegetarian|vegan|fish|seafood|sushi|japanese|chinese|thai|vietnamese|korean|asian|indian|nepalese|noodle|ramen"](${b});` +
      `nwr["shop"~"supermarket|convenience|butcher|greengrocer"]["name"~"halal|Etsan|Güvenli|Guvenli|Kasap|Öz |Oz Market|Bim|Merkez|Anadolu|Tuana|Arzum",i](${b}););out center tags;`;
    const hosts = ["https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];
    for (const h of hosts) {
      try {
        const r = await fetch(h, { method: "POST", body: "data=" + encodeURIComponent(q) });
        if (!r.ok) continue;
        const els = (await r.json()).elements;
        const curated = window.PLACES.filter((p) => p.src === "Recherche");
        const fresh = [];
        for (const e of els) {
          const t = e.tags || {};
          if (!t.name) continue;
          const tier = classify(t);
          if (!tier) continue;
          const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
          if (curated.some((p) => p.name.toLowerCase() === t.name.toLowerCase() && km(p, { lat, lon }) < 0.15)) continue;
          const old = window.PLACES.find((p) => p.name === t.name && Math.abs(p.lat - lat) < 0.002);
          fresh.push({
            name: t.name, tier, lat, lon, src: "OpenStreetMap", note: old?.note || "",
            addr: [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" "),
            cuisine: tier === 4 ? t.shop : (t.cuisine || "").replace(/;/g, ", "), nick: old?.nick || "",
            web: t.website || t["contact:website"] || "", hours: t.opening_hours || "",
          });
        }
        places = [...curated, ...fresh];
        render();
        btn.textContent = `✅ ${fresh.length} Live-Einträge geladen`;
        btn.disabled = false;
        return;
      } catch (_) { /* nächsten Server probieren */ }
    }
    btn.textContent = "❌ Server ausgelastet – später nochmal";
    btn.disabled = false;
  };

  render();
  // Karte nach dem Layout korrekt vermessen (wichtig am Handy)
  const fix = () => map.invalidateSize();
  window.addEventListener("resize", fix);
  setTimeout(() => { fix(); map.setView(VIENNA, 13); }, 100);

  // Als App installierbar (Homescreen) + offline-fähig
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (!standalone && isIOS) {
    $("#install").hidden = false;
    $("#install-text").textContent = "In Safari unten auf „Teilen“ (□↑) tippen → „Zum Home-Bildschirm“.";
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    $("#install").hidden = false;
    $("#install-text").textContent = "Halal Wien auf deinen Startbildschirm legen.";
    const b = $("#install-btn");
    b.hidden = false;
    b.onclick = async () => { e.prompt(); await e.userChoice; $("#install").hidden = true; };
  });
})();
