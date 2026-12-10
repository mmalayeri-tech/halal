(() => {
  const TIERS = {
    1: { name: "Reines Gold", desc: "100 % halal · kein Alkohol", img: "assets/reines-gold.png", color: "#d4141f" },
    2: { name: "Halal-Hafen", desc: "Fleisch halal · Alkohol möglich", img: "assets/halal-hafen.png", color: "#1fb95f" },
    3: { name: "Grüne Oase", desc: "nicht halal · viel Veggie, Fisch & Asiatisch", img: "assets/gruene-oase.png", color: "#2b8fe0" },
    4: { name: "Halal-Basar", desc: "Halal-Supermärkte & Fleischhauer", emoji: "🛒", color: "#9b5de5" },
  };
  const VIENNA = [16.3738, 48.2082]; // [lon, lat]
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
  let shown = [];
  let me = null;
  let limit = PAGE;
  let theme = localStorage.getItem("theme") || "tag";
  let route = null; // GeoJSON-Linie des Wegpunkts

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
  const fmt = (d) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1).replace(".", ",")} km`);
  const walk = (d) => `${Math.max(1, Math.round((d / 4.8) * 60))} Min. zu Fuß`;

  // ---------- Karte ----------
  const map = new maplibregl.Map({
    container: "map", style: gameStyle(theme), center: VIENNA, zoom: 14.2, pitch: 55, bearing: -17,
    maxPitch: 70, attributionControl: { compact: true },
  });
  const radar = new maplibregl.Map({
    container: "radar", style: gameStyle(theme, { lite: true }), center: VIENNA, zoom: 12,
    interactive: false, attributionControl: false,
  });
  document.body.dataset.theme = theme;

  // Blips: rundes Abzeichen mit farbigem Ring, auf Canvas gezeichnet
  const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const blipCache = {};
  async function blip(tier) {
    if (blipCache[tier]) return blipCache[tier];
    const S = 96, c = document.createElement("canvas"); c.width = c.height = S;
    const g = c.getContext("2d"), t = TIERS[tier];
    g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 8; g.shadowOffsetY = 3;
    g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 8, 0, Math.PI * 2); g.fillStyle = t.color; g.fill();
    g.shadowColor = "transparent";
    g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 15, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
    g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 17, 0, Math.PI * 2); g.clip();
    if (t.emoji) {
      g.font = "44px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji'"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(t.emoji, S / 2, S / 2 + 3);
    } else {
      const im = await loadImg(t.img), r = S / 2 - 17, sc = Math.min((2 * r) / im.width, (2 * r) / im.height) * (tier === 3 ? 1.15 : 0.95);
      g.drawImage(im, S / 2 - (im.width * sc) / 2, S / 2 - (im.height * sc) / 2, im.width * sc, im.height * sc);
    }
    g.restore();
    return (blipCache[tier] = g.getImageData(0, 0, S, S));
  }

  const geo = () => ({
    type: "FeatureCollection",
    features: shown.map((p, i) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { i, tier: p.tier } })),
  });
  const routeGeo = () => route || { type: "FeatureCollection", features: [] };

  async function setupLayers() {
    for (const t of [1, 2, 3, 4]) if (!map.hasImage("blip-" + t)) map.addImage("blip-" + t, await blip(t), { pixelRatio: 2 });
    if (!map.getSource("places")) {
      map.addSource("places", { type: "geojson", data: geo(), cluster: true, clusterMaxZoom: 15, clusterRadius: 42 });
      map.addSource("route", { type: "geojson", data: routeGeo() });
    }
    const night = theme === "nacht";
    map.addLayer({ id: "route-glow", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#c13cff", "line-width": 14, "line-opacity": 0.35, "line-blur": 6 } });
    map.addLayer({ id: "route-line", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#b026ff", "line-width": 6 } });
    map.addLayer({ id: "clusters", type: "circle", source: "places", filter: ["has", "point_count"],
      paint: {
        "circle-color": night ? "#ffcc00" : "#0f5132", "circle-opacity": 0.9,
        "circle-radius": ["step", ["get", "point_count"], 16, 10, 20, 40, 26],
        "circle-stroke-width": 3, "circle-stroke-color": night ? "#2b1d00" : "#ffffff",
      } });
    map.addLayer({ id: "cluster-count", type: "symbol", source: "places", filter: ["has", "point_count"],
      layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-allow-overlap": true },
      paint: { "text-color": night ? "#1b1200" : "#ffffff" } });
    map.addLayer({ id: "blips", type: "symbol", source: "places", filter: ["!", ["has", "point_count"]],
      layout: { "icon-image": ["concat", "blip-", ["to-string", ["get", "tier"]]], "icon-size": ["interpolate", ["linear"], ["zoom"], 12, 0.8, 17, 1.15],
        "icon-allow-overlap": true, "symbol-sort-key": ["-", 5, ["get", "tier"]] } });
  }
  map.on("style.load", setupLayers);

  radar.on("style.load", () => {
    radar.addSource("places", { type: "geojson", data: geo() });
    radar.addLayer({ id: "dots", type: "circle", source: "places",
      paint: { "circle-radius": 3, "circle-stroke-width": 1, "circle-stroke-color": "#fff",
        "circle-color": ["match", ["get", "tier"], 1, TIERS[1].color, 2, TIERS[2].color, 3, TIERS[3].color, TIERS[4].color] } });
    radar.addSource("route", { type: "geojson", data: routeGeo() });
    radar.addLayer({ id: "route", type: "line", source: "route", paint: { "line-color": "#b026ff", "line-width": 3 } });
  });
  const syncRadar = () => {
    radar.jumpTo({ center: map.getCenter(), zoom: Math.max(map.getZoom() - 2.2, 9), bearing: map.getBearing() });
    $("#compass-needle").style.transform = `rotate(${-map.getBearing()}deg)`;
  };
  map.on("move", syncRadar);

  const refreshSources = () => {
    map.getSource("places")?.setData(geo());
    radar.getSource("places")?.setData(geo());
    map.getSource("route")?.setData(routeGeo());
    radar.getSource("route")?.setData(routeGeo());
  };

  // Popups
  const popup = new maplibregl.Popup({ offset: 22, maxWidth: "290px" });
  function popupHtml(p) {
    const t = TIERS[p.tier];
    return `<div class="popup">
      <h3>${esc(p.name)}</h3>
      ${p.nick ? `<p class="pnick">„${esc(p.nick)}“</p>` : ""}
      <p class="tierline">${badge(p.tier, "tierimg")}<span><b>${t.name}</b><br>${t.desc}</span></p>
      ${Reviews.popupBlock(p)}
      ${p.cuisine ? `<p>${p.tier === 4 ? "🏪" : "🍽️"} ${esc(de(p.cuisine))}</p>` : ""}
      ${p.addr ? `<p>📫 ${esc(p.addr)}</p>` : ""}
      ${p.hours ? `<p>🕒 ${esc(p.hours)}</p>` : ""}
      ${p.note ? `<p>ℹ️ ${esc(p.note)}</p>` : ""}
      <p class="psrc">Quelle: ${esc(p.src)}${me ? ` · ${fmt(p._d)}` : ""}</p>
      <div class="pact">
        <button class="btn way js-way" data-lat="${p.lat}" data-lon="${p.lon}" data-name="${esc(p.name)}">🟣 Wegpunkt setzen</button>
        <a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">Google Maps</a>
        ${p.web ? `<a class="btn ghost" href="${esc(p.web)}" target="_blank" rel="noopener">Website</a>` : ""}
      </div>
    </div>`;
  }
  const openPlace = (p) => popup.setLngLat([p.lon, p.lat]).setHTML(popupHtml(p)).addTo(map);
  map.on("click", "blips", (e) => openPlace(shown[e.features[0].properties.i]));
  map.on("click", "clusters", async (e) => {
    const f = e.features[0];
    const z = await map.getSource("places").getClusterExpansionZoom(f.properties.cluster_id);
    map.easeTo({ center: f.geometry.coordinates, zoom: z + 0.3 });
  });
  for (const l of ["blips", "clusters"]) {
    map.on("mouseenter", l, () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", l, () => (map.getCanvas().style.cursor = ""));
  }

  // ---------- Wegpunkt (Fußweg-Route, lila Linie) ----------
  async function setWaypoint(lat, lon, name) {
    const from = me || { lat: map.getCenter().lat, lon: map.getCenter().lng };
    $("#waypoint").hidden = false;
    $("#wp-text").textContent = `Route zu ${name} wird berechnet …`;
    try {
      const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${from.lon},${from.lat};${lon},${lat}?overview=full&geometries=geojson`;
      const r = await (await fetch(url)).json();
      const rt = r.routes[0];
      route = { type: "Feature", geometry: rt.geometry, properties: {} };
      refreshSources();
      $("#wp-text").innerHTML = `<b>${esc(name)}</b> · ${fmt(rt.distance / 1000)} · ${Math.max(1, Math.round(rt.duration / 60))} Min. zu Fuß${me ? "" : " <small>(ab Kartenmitte)</small>"}`;
      const b = new maplibregl.LngLatBounds();
      rt.geometry.coordinates.forEach((c) => b.extend(c));
      map.fitBounds(b, { padding: 80, pitch: 50, maxZoom: 17 });
      popup.remove();
    } catch {
      $("#wp-text").textContent = "Route konnte nicht berechnet werden – später nochmal.";
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".js-way");
    if (b) setWaypoint(+b.dataset.lat, +b.dataset.lon, b.dataset.name);
  });
  $("#wp-clear").onclick = () => { route = null; refreshSources(); $("#waypoint").hidden = true; };

  // ---------- Liste ----------
  function render(keepLimit) {
    if (!keepLimit) limit = PAGE;
    const q = $("#search").value.trim().toLowerCase();
    shown = places.filter((p) => active.has(p.tier) && (!q || [p.name, p.nick, p.cuisine, de(p.cuisine), p.addr].join(" ").toLowerCase().includes(q)));
    if (me) {
      shown.forEach((p) => (p._d = km(me, p)));
      shown.sort((a, b) => a._d - b._d);
    } else {
      shown.sort((a, b) => a.tier - b.tier || (b.src === "Recherche") - (a.src === "Recherche") || a.name.localeCompare(b.name, "de"));
    }
    refreshSources();

    const list = $("#list");
    list.innerHTML = "";
    shown.slice(0, limit).forEach((p) => {
      const li = document.createElement("li");
      li.className = `card t${p.tier}`;
      li.innerHTML = `${badge(p.tier, "thumb")}<div class="body"><div class="row"><h3>${esc(p.name)}${p.src === "Recherche" ? '<span class="badge ver">recherchiert</span>' : ""}${p.proof ? `<span class="badge proof" title="${p.proof === "A" ? "Lokal wirbt selbst mit halal" : "In Halal-Verzeichnis gelistet"}">Nachweis ${p.proof}</span>` : ""}</h3>
        ${me ? `<span class="dist">${fmt(p._d)}</span>` : ""}</div>
        ${Reviews.cardBadge(p)}
        ${p.nick ? `<div class="nick">„${esc(p.nick)}“</div>` : ""}
        <div class="meta">${TIERS[p.tier].name}${p.cuisine ? " · " + esc(de(p.cuisine)) : ""}${me ? " · " + walk(p._d) : ""}</div>
        ${p.addr ? `<div class="meta">${esc(p.addr)}</div>` : ""}</div>`;
      li.onclick = () => {
        map.flyTo({ center: [p.lon, p.lat], zoom: 17, pitch: 60, speed: 1.4 });
        map.once("moveend", () => openPlace(p));
        if (matchMedia("(max-width: 800px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
      };
      list.appendChild(li);
    });
    if (shown.length > limit) {
      const more = document.createElement("li");
      more.innerHTML = `<button class="btn ghost wide">Weitere ${Math.min(PAGE, shown.length - limit)} anzeigen (${shown.length - limit} übrig)</button>`;
      more.firstChild.onclick = () => { limit += PAGE; render(true); };
      list.appendChild(more);
    }
    const c = { 1: 0, 2: 0, 3: 0, 4: 0 };
    shown.forEach((p) => c[p.tier]++);
    $("#status").textContent = me
      ? `${shown.length} Orte, nach Entfernung sortiert. Am nächsten: ${shown[0] ? `${shown[0].name} (${fmt(shown[0]._d)})` : "–"}`
      : `${shown.length} Orte · Reines Gold ${c[1]} · Halal-Hafen ${c[2]} · Grüne Oase ${c[3]} · 🛒 ${c[4]}. Tippe auf „In meiner Nähe“.`;
  }

  // ---------- Standort ----------
  const meEl = document.createElement("div");
  meEl.className = "me";
  const meMarker = new maplibregl.Marker({ element: meEl });
  $("#locate").onclick = () => {
    if (!navigator.geolocation) return ($("#status").textContent = "Dein Browser unterstützt keine Standortbestimmung.");
    $("#status").textContent = "Suche deinen Standort …";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        me = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        meMarker.setLngLat([me.lon, me.lat]).addTo(map);
        render();
        const near = shown.slice(0, 5);
        const b = new maplibregl.LngLatBounds([me.lon, me.lat], [me.lon, me.lat]);
        near.forEach((p) => b.extend([p.lon, p.lat]));
        map.fitBounds(b, { padding: 90, pitch: 55, maxZoom: 16.5 });
      },
      () => ($("#status").textContent = "Standort nicht verfügbar – bitte Freigabe erlauben."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // ---------- HUD-Knöpfe ----------
  const setThemeBtn = () => ($("#theme").textContent = theme === "tag" ? "🌙 Nacht" : "☀️ Tag");
  setThemeBtn();
  $("#theme").onclick = () => {
    theme = theme === "tag" ? "nacht" : "tag";
    localStorage.setItem("theme", theme);
    document.body.dataset.theme = theme;
    setThemeBtn();
    map.setStyle(gameStyle(theme), { diff: false });
    radar.setStyle(gameStyle(theme, { lite: true }), { diff: false });
  };
  $("#tilt").onclick = () => map.easeTo({ pitch: map.getPitch() > 10 ? 0 : 60, duration: 700 });
  $("#north").onclick = () => map.easeTo({ bearing: 0, duration: 600 });
  $("#zoom-in").onclick = () => map.zoomIn();
  $("#zoom-out").onclick = () => map.zoomOut();

  // Tastatur wie im Spiel: WASD/Pfeile = bewegen, Q/E = drehen, R/F = neigen
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea") || e.metaKey || e.ctrlKey) return;
    const k = e.key.toLowerCase(), step = 120;
    const pan = { w: [0, -step], arrowup: [0, -step], s: [0, step], arrowdown: [0, step], a: [-step, 0], arrowleft: [-step, 0], d: [step, 0], arrowright: [step, 0] }[k];
    if (pan) { map.panBy(pan, { duration: 250 }); e.preventDefault(); }
    else if (k === "q") map.easeTo({ bearing: map.getBearing() - 20, duration: 250 });
    else if (k === "e") map.easeTo({ bearing: map.getBearing() + 20, duration: 250 });
    else if (k === "r") map.easeTo({ pitch: Math.min(map.getPitch() + 10, 70), duration: 250 });
    else if (k === "f") map.easeTo({ pitch: Math.max(map.getPitch() - 10, 0), duration: 250 });
  });

  // ---------- Filter & Suche ----------
  document.querySelectorAll(".chip").forEach((b) =>
    b.addEventListener("click", () => {
      const t = +b.dataset.tier;
      active.has(t) ? active.delete(t) : active.add(t);
      b.classList.toggle("active", active.has(t));
      render();
    })
  );
  $("#search").addEventListener("input", () => render());

  // ---------- Live-Daten aus OpenStreetMap (gleiche Regeln wie scripts/build_data.py) ----------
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
  Reviews.init(() => render(true));
  window.addEventListener("resize", () => { map.resize(); radar.resize(); });
  window.__map = map; // zum Debuggen

  // ---------- Als App installierbar (Homescreen) + offline ----------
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
