(() => {
  const TIERS = {
    1: { key: "reines-gold", name: "Reines Gold", desc: "100 % halal · kein Alkohol", alc: "Kein Alkohol: keine alkoholischen Getränke im Lokal und nicht in den Speisen.", color: "#D9A21C", a: "#FBE08A", edge: "#9C6B05", fg: "#5B3A00" },
    2: { key: "halal-hafen", name: "Halal-Hafen", desc: "Fleisch halal · Bier/Wein möglich", alc: "Das Fleisch ist halal, aber das Lokal kann alkoholische Getränke verkaufen. Bei Soßen & Desserts nachfragen, ob mit Alkohol gekocht wird.", color: "#0B8A57", a: "#34D399", edge: "#06623D", fg: "#FFFFFF" },
    3: { key: "gruene-oase", name: "Grüne Oase", desc: "nicht halal · viel Veggie, Fisch & Asiatisch", alc: "Nicht halal. Alkoholische Getränke und Alkohol in Speisen sind möglich – Hinweis unten beachten.", color: "#0E9AA7", a: "#4FE0DA", edge: "#076B74", fg: "#FFFFFF" },
    5: { key: "vegan", img: "vegan.png", name: "Pflanzen-Paradies", desc: "100 % vegan · nicht halal-zertifiziert", alc: "Komplett pflanzlich – kein Fleisch, keine Tierprodukte. Nicht halal-zertifiziert: alkoholische Getränke (Wein, Bier) sind möglich, bei Soßen & Desserts nachfragen.", color: "#E8891A", a: "#FFC94D", edge: "#A85A08", fg: "#FFFFFF" },
    4: { key: "supermarkt", name: "Halal-Basar", desc: "Halal-Supermärkte & Fleischhauer", alc: "Geschäft: Ob Alkohol im Sortiment ist, hängt vom Laden ab.", color: "#7442C8", a: "#B78BFA", edge: "#4F2A92", fg: "#FFFFFF" },
  };
  const ICON = "assets/icons/";
  // Küchen-Symbol je Ort (eigene SVGs unter assets/icons/cuisine)
  const CUISINE_RULES = [
    [/schmarrn|palatschink|strudel/, "dessert"], [/sushi|japan/, "sushi"], [/noodle|nudel|ramen|pho\b/, "noodles"], [/pizza/, "pizza"], [/burger/, "burger"],
    [/chicken|hähnchen|hendl/, "chicken"], [/falafel/, "falafel"], [/fish|fisch|seafood|meeres/, "fish"],
    [/schnitzel|wiener küche|austrian|österreich|viennese|wienerisch|heuriger/, "schnitzel"], [/indian|indisch|pakistan|curry|nepal|sri.?lank/, "curry"],
    [/persian|persisch|iran|arab|leban|libanes|syri|egypt|ägypt|levant|palästin|oriental|middle|zentralasiat|grill|barbecue/, "skewer"],
    [/kebab|kebap|döner|doner|turkish|türk|bosn|balkan|burek/, "kebab"],
    [/chinese|chines|asian|asiat|thai|vietnam|korea|dim.?sum|hot.?pot|wok/, "rice"], [/vegan|vegetar|salad|salat/, "leaf"],
    [/coffee|kaffee|cafe|café|breakfast|frühstück|tea\b/, "coffee"], [/ice.?cream|dessert|eis\b|gelato|cake/, "dessert"],
    [/bakery|bäcker|bread/, "bakery"], [/sausage|würstel|hot.?dog/, "sausage"],
  ];
  const CUISINES = ["restaurant", "basket", ...new Set(CUISINE_RULES.map((x) => x[1]))];
  const cuisineOf = (p) => {
    if (p.tier === 4) return "basket";
    if (p._k) return p._k;
    const t = `${p.cuisine || ""} ${p.name || ""}`.toLowerCase();
    return (p._k = (CUISINE_RULES.find(([re]) => re.test(t)) || [0, "restaurant"])[1]);
  };
  // Länderflaggen je Küche (Emoji); allgemeine Küchen wie „asiatisch“ bekommen bewusst keine Flagge
  const FLAG_RULES = [
    [/türk|turk|kebab|kebap|döner|doner/, "🇹🇷"], [/persi|iran/, "🇮🇷"], [/syri/, "🇸🇾"], [/liban|leban/, "🇱🇧"],
    [/paläst|palest/, "🇵🇸"], [/ägypt|egypt/, "🇪🇬"], [/afghan/, "🇦🇫"], [/pakistan/, "🇵🇰"],
    [/indisch|indian/, "🇮🇳"], [/nepal/, "🇳🇵"], [/sri.?lank/, "🇱🇰"], [/japan|sushi|ramen|sashimi|teppanyaki|izakaya/, "🇯🇵"],
    [/chines|chinese|dim.?sum|malatang/, "🇨🇳"], [/taiwan/, "🇹🇼"], [/thai/, "🇹🇭"], [/vietnam|pho\b/, "🇻🇳"], [/korea/, "🇰🇷"],
    [/ital|pizza|pasta|antipasti/, "🇮🇹"], [/griech|greek/, "🇬🇷"], [/kroat|croat/, "🇭🇷"], [/bosn/, "🇧🇦"], [/ungar|hungar/, "🇭🇺"],
    [/ukrain/, "🇺🇦"], [/franz|french/, "🇫🇷"], [/mexi/, "🇲🇽"], [/peru/, "🇵🇪"], [/hawai/, "🇺🇸"], [/american|burger|hot.?dog/, "🇺🇸"],
    [/österreich|austrian|wiener|viennese|regional|heuriger|kaiserschmarrn|schnitzel/, "🇦🇹"],
  ];
  const flagsOf = (p) => {
    if (p._f !== undefined) return p._f;
    const t = (p.cuisine || "").toLowerCase(), out = [];
    for (const [re, f] of FLAG_RULES) if (re.test(t) && !out.includes(f)) out.push(f);
    return (p._f = out.slice(0, 2).join(""));
  };
  const flagSpan = (p) => (flagsOf(p) ? `<span class="flags" role="img" aria-label="Küche aus ${esc(de(p.cuisine))}">${flagsOf(p)}</span>` : "");
  const ico = (name, cls = "") => `<span class="ico ${cls}" style="--i:url(${ICON}ui/${name}.svg)" aria-hidden="true"></span>`;
  const cico = (name, cls = "") => `<span class="ico ${cls}" style="--i:url(${ICON}cuisine/${name}.svg)" aria-hidden="true"></span>`;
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
  const active = new Set([1, 2, 3, 4, 5]);
  let places = window.PLACES.slice();
  let shown = [];
  let me = null;
  let limit = PAGE;
  let theme = localStorage.getItem("theme") || "tag";
  let three = localStorage.getItem("three") !== "0"; // optionale 3D-Gebäude
  const tilt = (v) => (three ? v : 0);
  let route = null; // GeoJSON-Linie des Wegpunkts

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const badge = (tier, cls) => `<img class="${cls}" src="${ICON}category/${TIERS[tier].img || TIERS[tier].key + ".svg"}" alt="${TIERS[tier].name}">`;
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
    container: "map", style: atlasStyle(theme, { three }), center: VIENNA, zoom: 14.2, pitch: tilt(55), bearing: three ? -17 : 0,
    minZoom: 9, maxZoom: 19, maxPitch: 70, maxBounds: [[15.6, 47.85], [17.2, 48.55]], renderWorldCopies: false,
    attributionControl: { compact: true }, cooperativeGestures: false,
  });
  const radar = new maplibregl.Map({
    container: "radar", style: atlasStyle(theme, { lite: true }), center: VIENNA, zoom: 12,
    interactive: false, attributionControl: false,
  });
  document.body.dataset.theme = theme;
  map.addControl(new maplibregl.ScaleControl({ unit: "metric", maxWidth: 90 }), "top-left");
  map.scrollZoom.setWheelZoomRate(1 / 300); // weicheres Zoomen mit Mausrad/Trackpad

  // Kartennadeln im Stil moderner Karten-Apps: Kategoriefarbe + Küchen-Symbol, auf Canvas gerendert
  const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const glyphSrc = {};
  const glyphImg = async (name, color) => {
    glyphSrc[name] ||= fetch(`${ICON}cuisine/${name}.svg`).then((r) => r.text());
    const svg = (await glyphSrc[name]).replace(/currentColor/g, color).replace('stroke-width="1.9"', 'stroke-width="2.2"');
    return loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
  };
  const SHIELD = new Path2D("M12 2.6 19 5.3v5.6c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V5.3z");
  const CRESCENT = new Path2D("M13.4 7.3a4.7 4.7 0 1 0 3 7.6 3.7 3.7 0 1 1-3-7.6z");
  // Kartennadel im „Wien Atlas“-Stil: dunkler Rahmen, cremefarbene Kontur, Kategoriefarbe innen, Küchen-Symbol
  const ATLAS_PIN = new Path2D("M36 2C17 2 3 16 3 35c0 18 17 32 33 43 16-11 33-25 33-43C69 16 55 2 36 2Z");
  async function markerImage(tier, cuisine) {
    const t = TIERS[tier], k = 1.25, W = Math.ceil(76 * k), H = Math.ceil(84 * k);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.save(); g.translate(2 * k, 1 * k); g.scale(k, k);
    g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 6; g.shadowOffsetY = 3;
    g.fillStyle = "#172e38"; g.fill(ATLAS_PIN);
    g.shadowColor = "transparent";
    g.lineWidth = 2.5; g.strokeStyle = "#f9e4b7"; g.stroke(ATLAS_PIN);
    const grad = g.createLinearGradient(0, 7, 0, 61); grad.addColorStop(0, t.a); grad.addColorStop(1, t.color);
    g.beginPath(); g.arc(36, 34, 27, 0, Math.PI * 2); g.fillStyle = grad; g.fill();
    g.lineWidth = 1; g.strokeStyle = "#f9e4b7"; g.stroke();
    if (tier === 5) { // Pflanzen-Paradies: eigenes Logo auf cremefarbenem Grund
      g.beginPath(); g.arc(36, 34, 23, 0, Math.PI * 2); g.fillStyle = "#fff8e6"; g.fill();
      const im = await loadImg(ICON + "category/vegan.png"), sz = 42;
      g.drawImage(im, 36 - sz / 2, 34 - sz / 2, sz, sz);
    } else {
      const im = await glyphImg(cuisine, tier === 1 ? t.fg : "#fff3d4"), sz = 32;
      g.drawImage(im, 36 - sz / 2, 34 - sz / 2, sz, sz);
    }
    if (tier === 1) { // Reines Gold: kleines Schild mit Halbmond (Kategorie, kein Zertifikat)
      g.save(); g.translate(48, -1); g.scale(1.05, 1.05);
      g.lineWidth = 3.4; g.strokeStyle = "#172e38"; g.stroke(SHIELD);
      const sg = g.createLinearGradient(0, 2, 0, 21); sg.addColorStop(0, t.a); sg.addColorStop(1, t.color);
      g.fillStyle = sg; g.fill(SHIELD); g.lineWidth = 1; g.strokeStyle = "#f9e4b7"; g.stroke(SHIELD);
      g.fillStyle = "#FFF8E1"; g.fill(CRESCENT); g.restore();
    }
    g.restore();
    return g.getImageData(0, 0, W, H);
  }

  // Orientierungspunkte mit den Atlas-SVG-Pins (Koordinaten aus OpenStreetMap)
  const LANDMARKS = [
    ["Stephansdom", 16.37313, 48.20849, "cathedral"], ["Karlskirche", 16.3719, 48.19828, "cathedral"],
    ["Hofburg", 16.36563, 48.20633, "palace"], ["Schloss Schönbrunn", 16.31157, 48.18499, "palace"],
    ["Oberes Belvedere", 16.38089, 48.19154, "palace"], ["Naturhistorisches Museum", 16.35976, 48.20527, "museum"],
    ["Riesenrad", 16.39591, 48.21674, "wheel"], ["Donauturm", 16.41005, 48.24024, "tower"],
    ["Wien Hauptbahnhof", 16.37794, 48.18499, "train"], ["Wien Westbahnhof", 16.33628, 48.19654, "train"],
    ["Kahlenberg", 16.33307, 48.27634, "mountain"], ["Islamisches Zentrum Wien (Moschee)", 16.39786, 48.24514, "mosque"],
    ["Flughafen Wien", 16.5849, 48.105, "airport"],
  ];
  const landmarkGeo = { type: "FeatureCollection", features: LANDMARKS.map(([name, lon, lat, icon]) =>
    ({ type: "Feature", geometry: { type: "Point", coordinates: [lon, lat] }, properties: { name, icon: "lm-" + icon } })) };
  const atlasImg = (icon) => new Promise((ok, no) => { const i = new Image(76 * 1.5, 84 * 1.5); i.onload = () => ok(i); i.onerror = no; i.src = `${ICON}atlas/${icon}.svg`; });

  const geo = () => ({
    type: "FeatureCollection",
    features: shown.map((p, i) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { i, tier: p.tier, m: p.tier === 5 ? "m-5-vegan" : `m-${p.tier}-${cuisineOf(p)}` } })),
  });
  const routeGeo = () => route || { type: "FeatureCollection", features: [] };

  async function setupLayers() {
    await Promise.all([1, 2, 3, 4, 5].flatMap((t) => (t === 4 ? ["basket"] : t === 5 ? ["vegan"] : CUISINES.filter((k) => k !== "basket")).map(async (k) => {
      const id = `m-${t}-${k}`;
      if (!map.hasImage(id)) { const img = await markerImage(t, k); if (!map.hasImage(id)) map.addImage(id, img, { pixelRatio: 2 }); }
    })));
    await Promise.all([...new Set(LANDMARKS.map((l) => l[3]))].map(async (icon) => {
      if (map.hasImage("lm-" + icon)) return;
      try { const im = await atlasImg(icon); if (!map.hasImage("lm-" + icon)) map.addImage("lm-" + icon, im, { pixelRatio: 3 }); } catch {}
    }));
    if (!map.getSource("landmarks")) map.addSource("landmarks", { type: "geojson", data: landmarkGeo });
    if (!map.getSource("places")) {
      map.addSource("places", { type: "geojson", data: geo(), cluster: true, clusterMaxZoom: 15, clusterRadius: 42 });
      map.addSource("route", { type: "geojson", data: routeGeo() });
    }
    const night = theme === "nacht", P = ATLAS_PALETTE[theme];
    map.addLayer({ id: "landmarks", type: "symbol", source: "landmarks", minzoom: 11,
      layout: { "icon-image": ["get", "icon"], "icon-anchor": "bottom", "icon-size": ["interpolate", ["linear"], ["zoom"], 11, 0.6, 16, 0.9],
        "text-field": ["step", ["zoom"], "", 13.5, ["get", "name"]], "text-font": ["Noto Sans Bold"], "text-size": 11, "text-anchor": "top", "text-offset": [0, 0.3],
        "text-optional": true, "icon-allow-overlap": false },
      paint: { "text-color": P.text, "text-halo-color": P.halo, "text-halo-width": 1.6 } });
    map.addLayer({ id: "route-glow", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#c13cff", "line-width": 14, "line-opacity": 0.35, "line-blur": 6 } });
    map.addLayer({ id: "route-line", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#b026ff", "line-width": 6 } });
    map.addLayer({ id: "clusters", type: "circle", source: "places", filter: ["has", "point_count"],
      paint: {
        "circle-color": "#172e38", "circle-opacity": 0.95,
        "circle-radius": ["step", ["get", "point_count"], 17, 10, 21, 40, 27],
        "circle-stroke-width": 2.5, "circle-stroke-color": "#f9e4b7",
      } });
    map.addLayer({ id: "cluster-count", type: "symbol", source: "places", filter: ["has", "point_count"],
      layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-allow-overlap": true },
      paint: { "text-color": "#ffcf80" } });
    map.addLayer({ id: "blips", type: "symbol", source: "places", filter: ["!", ["has", "point_count"]],
      layout: { "icon-image": ["get", "m"], "icon-anchor": "bottom", "icon-size": ["interpolate", ["linear"], ["zoom"], 12, 0.85, 17, 1.15],
        "icon-allow-overlap": true, "symbol-sort-key": ["-", 5, ["get", "tier"]] } });
  }
  map.on("style.load", setupLayers);

  radar.on("style.load", () => {
    radar.addSource("places", { type: "geojson", data: geo() });
    radar.addLayer({ id: "dots", type: "circle", source: "places",
      paint: { "circle-radius": 3, "circle-stroke-width": 1, "circle-stroke-color": "#fff",
        "circle-color": ["match", ["get", "tier"], 1, TIERS[1].color, 2, TIERS[2].color, 3, TIERS[3].color, 5, TIERS[5].color, TIERS[4].color] } });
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
      <p class="prow alcrow t${p.tier}">${ico(p.tier === 1 ? "no-alcohol" : "glass")}<span>${t.alc}</span></p>
      ${Reviews.popupBlock(p)}
      ${p.cuisine ? `<p class="prow">${cico(cuisineOf(p))}<span>${flagSpan(p)}${esc(de(p.cuisine))}</span></p>` : ""}
      ${p.addr ? `<p class="prow">${ico("pin")}<span>${esc(p.addr)}</span></p>` : ""}
      ${p.hours ? `<p class="prow">${ico("clock")}<span>${esc(p.hours)}</span></p>` : ""}
      ${p.note ? `<p class="prow">${ico("info")}<span>${esc(p.note)}</span></p>` : ""}
      <p class="psrc">Quelle: ${p.source_url && /^https:\/\//.test(p.source_url) ? `<a href="${esc(p.source_url)}" target="_blank" rel="noopener noreferrer">${esc(p.src)}</a>` : esc(p.src)}${me ? ` · ${fmt(p._d)}` : ""}</p>
      <div class="pact">
        <button class="btn way js-way" data-lat="${p.lat}" data-lon="${p.lon}" data-name="${esc(p.name)}">${ico("route")} Wegpunkt setzen</button>
        <a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">${ico("map")} Google Maps</a>
        ${p.web ? `<a class="btn ghost" href="${esc(p.web)}" target="_blank" rel="noopener">${ico("website")} Website</a>` : ""}
      </div>
    </div>`;
  }
  // Handy: Details als Bottom-Sheet (wie Karten-Apps), Desktop: klassisches Popup
  const isMobile = () => matchMedia("(max-width: 800px)").matches;
  const sheet = $("#sheet");
  let sheetPlace = null;
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove("open");
    document.body.classList.remove("sheet-open");
    sheetPlace = null;
    setTimeout(() => { if (!sheet.classList.contains("open")) sheet.hidden = true; }, 220);
  }
  function openSheet(p) {
    sheetPlace = p;
    sheet.querySelector(".sheet-body").innerHTML = popupHtml(p);
    sheet.querySelector(".sheet-body").scrollTop = 0;
    sheet.hidden = false;
    void sheet.offsetHeight; // Layout erzwingen, damit die Einblend-Animation startet
    sheet.classList.add("open"); document.body.classList.add("sheet-open");
    // Pin in den freien Kartenbereich über dem Sheet rücken
    {
      const mr = map.getContainer().getBoundingClientRect();
      const sheetTop = window.innerHeight - sheet.offsetHeight; // Endposition, unabhängig von der Animation
      const top = Math.max(mr.top, 0), bottom = Math.min(mr.bottom, sheetTop);
      const target = (top + bottom) / 2 - mr.top + 20; // +20: Nadelspitze
      map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 16), offset: [0, target - mr.height / 2], duration: 600 });
    }
  }
  const openPlace = (p) => {
    if (isMobile()) { popup.remove(); openSheet(p); }
    else { closeSheet(); popup.setLngLat([p.lon, p.lat]).setHTML(popupHtml(p)).addTo(map); }
  };
  sheet.querySelector(".sheet-x").onclick = closeSheet;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  // Nach unten wischen schließt das Sheet
  let dragY = null;
  sheet.addEventListener("touchstart", (e) => {
    if (sheet.querySelector(".sheet-body").scrollTop > 0 && !e.target.closest(".sheet-grip")) return;
    dragY = e.touches[0].clientY;
  }, { passive: true });
  sheet.addEventListener("touchmove", (e) => {
    if (dragY === null) return;
    const dy = Math.max(0, e.touches[0].clientY - dragY);
    sheet.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  sheet.addEventListener("touchend", (e) => {
    if (dragY === null) return;
    const dy = e.changedTouches[0].clientY - dragY;
    dragY = null; sheet.style.transform = "";
    if (dy > 70) closeSheet();
  });
  // Tippen auf leere Karte schließt das Sheet
  map.on("click", (e) => {
    if (picking || sheet.hidden) return;
    if (!map.queryRenderedFeatures(e.point, { layers: ["blips", "clusters", "landmarks"] }).length) closeSheet();
  });
  map.on("click", "blips", (e) => !picking && openPlace(shown[e.features[0].properties.i]));
  map.on("click", "landmarks", (e) => {
    if (picking || map.queryRenderedFeatures(e.point, { layers: ["blips", "clusters"] }).length) return;
    const f = e.features[0];
    new maplibregl.Popup({ offset: 30 }).setLngLat(f.geometry.coordinates).setHTML(`<div class="popup"><h3>${esc(f.properties.name)}</h3><p class="muted">Orientierungspunkt</p></div>`).addTo(map);
  });
  map.on("click", "clusters", async (e) => {
    if (picking) return;
    const f = e.features[0];
    const z = await map.getSource("places").getClusterExpansionZoom(f.properties.cluster_id);
    map.easeTo({ center: f.geometry.coordinates, zoom: z + 0.3 });
  });
  for (const l of ["blips", "clusters", "landmarks"]) {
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
      map.fitBounds(b, { padding: 80, pitch: tilt(50), maxZoom: 17 });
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
        <div class="meta">${cico(cuisineOf(p), "mi")} ${TIERS[p.tier].name}${p.cuisine ? " · " + flagSpan(p) + esc(de(p.cuisine)) : ""}${me ? " · " + walk(p._d) : ""}</div>
        ${p.addr ? `<div class="meta">${esc(p.addr)}</div>` : ""}</div>`;
      li.onclick = () => {
        if (!isMobile()) map.flyTo({ center: [p.lon, p.lat], zoom: 17, pitch: tilt(60), speed: 1.2, curve: 1.3 });
        if (isMobile()) { window.scrollTo({ top: 0, behavior: "smooth" }); openPlace(p); }
        else map.once("moveend", () => openPlace(p));
      };
      list.appendChild(li);
    });
    if (shown.length > limit) {
      const more = document.createElement("li");
      more.innerHTML = `<button class="btn ghost wide">Weitere ${Math.min(PAGE, shown.length - limit)} anzeigen (${shown.length - limit} übrig)</button>`;
      more.firstChild.onclick = () => { limit += PAGE; render(true); };
      list.appendChild(more);
    }
    const c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    shown.forEach((p) => c[p.tier]++);
    $("#status").textContent = me
      ? `${shown.length} Orte, nach Entfernung sortiert. Am nächsten: ${shown[0] ? `${shown[0].name} (${fmt(shown[0]._d)})` : "–"}`
      : `${shown.length} Orte · Reines Gold ${c[1]} · Halal-Hafen ${c[2]} · Grüne Oase ${c[3]} · Pflanzen-Paradies ${c[5]} · Halal-Basar ${c[4]}. Tippe unten rechts auf den Pfeil (GPS) oder die Nadel (Standort wählen).`;
  }

  // ---------- Standort ----------
  const meEl = document.createElement("div");
  meEl.className = "me";
  const meMarker = new maplibregl.Marker({ element: meEl, draggable: true });
  let picking = false;
  function setMe(lat, lon, fit = true) {
    me = { lat, lon };
    meMarker.setLngLat([lon, lat]).addTo(map);
    render();
    if (!fit) return;
    const b = new maplibregl.LngLatBounds([lon, lat], [lon, lat]);
    shown.slice(0, 5).forEach((p) => b.extend([p.lon, p.lat]));
    map.fitBounds(b, { padding: 90, pitch: tilt(55), maxZoom: 16.5 });
  }
  // Marker verschieben = Standort korrigieren
  meMarker.on("dragend", () => { const l = meMarker.getLngLat(); setMe(l.lat, l.lng, false); });
  const setPicking = (on) => {
    picking = on;
    $("#pickhint").hidden = !on;
    $("#pickme").classList.toggle("on", on);
    map.getCanvas().style.cursor = on ? "crosshair" : "";
  };
  $("#pickme").onclick = () => setPicking(!picking);
  $("#pick-cancel").onclick = () => setPicking(false);
  map.on("click", (e) => {
    if (!picking) return;
    setPicking(false);
    setMe(e.lngLat.lat, e.lngLat.lng);
  });
  $("#locate").onclick = () => {
    setPicking(false);
    if (!navigator.geolocation) return ($("#status").textContent = "Dein Browser unterstützt keine Standortbestimmung.");
    $("#status").textContent = "Suche deinen Standort …";
    navigator.geolocation.getCurrentPosition(
      (pos) => setMe(pos.coords.latitude, pos.coords.longitude),
      () => { $("#status").textContent = "Standort nicht verfügbar – tippe auf die Nadel und wähle ihn auf der Karte."; setPicking(true); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // ---------- HUD-Knöpfe ----------
  const setThemeBtn = () => ($("#theme").innerHTML = theme === "tag" ? `${ico("night")}<span>Nacht</span>` : `${ico("day")}<span>Tag</span>`);
  setThemeBtn();
  $("#theme").onclick = () => {
    theme = theme === "tag" ? "nacht" : "tag";
    localStorage.setItem("theme", theme);
    document.body.dataset.theme = theme;
    setThemeBtn();
    map.setStyle(atlasStyle(theme, { three }), { diff: false });
    radar.setStyle(atlasStyle(theme, { lite: true }), { diff: false });
  };
  const setTiltBtn = () => {
    $("#tilt").innerHTML = three ? `${ico("2d")}<span>2D</span>` : `${ico("3d")}<span>3D</span>`;
    $("#tilt").setAttribute("aria-pressed", String(three));
  };
  setTiltBtn();
  $("#tilt").onclick = () => {
    three = !three;
    localStorage.setItem("three", three ? "1" : "0");
    if (map.getLayer("building-3d")) {
      map.setLayoutProperty("building-3d", "visibility", three ? "visible" : "none");
      map.setLayoutProperty("building-flat", "visibility", three ? "none" : "visible");
    }
    map.easeTo({ pitch: three ? 60 : 0, bearing: three ? map.getBearing() : 0, zoom: three ? Math.max(map.getZoom(), 15) : map.getZoom(), duration: 900 });
    setTiltBtn();
  };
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
    btn.innerHTML = `${ico("refresh", "spin")} Lade Live-Daten …`;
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
        const curated = window.PLACES.slice();
        const fresh = [];
        for (const e of els) {
          const t = e.tags || {};
          if (!t.name) continue;
          const tier = classify(t);
          if (!tier) continue;
          const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
          const normName = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]/g, "");
          const liveKey = normName(t.name);
          if (curated.concat(fresh).some((p) => {
            const d = km(p, { lat, lon }), k = normName(p.name);
            return d < 0.008 || (d < 0.15 && (k === liveKey || (Math.min(k.length, liveKey.length) >= 5 && (k.includes(liveKey) || liveKey.includes(k)))));
          })) continue;
          const old = window.PLACES.find((p) => p.name === t.name && Math.abs(p.lat - lat) < 0.002);
          fresh.push({
            name: t.name, tier, lat, lon, src: "OpenStreetMap", note: old?.note || "",
            addr: [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" "),
            _k: undefined, _f: undefined, cuisine: tier === 4 ? t.shop : (t.cuisine || "").replace(/;/g, ", "), nick: old?.nick || "",
            web: t.website || t["contact:website"] || "", hours: t.opening_hours || "",
          });
        }
        places = [...curated, ...fresh];
        render();
        btn.innerHTML = `${ico("check")} ${fresh.length} Live-Einträge geladen`;
        btn.disabled = false;
        return;
      } catch (_) { /* nächsten Server probieren */ }
    }
    btn.innerHTML = `${ico("warning")} Server ausgelastet – später nochmal`;
    btn.disabled = false;
  };

  render();
  Reviews.init(() => { render(true); if (sheetPlace) sheet.querySelector(".sheet-body").innerHTML = popupHtml(sheetPlace); });
  window.addEventListener("resize", () => { map.resize(); radar.resize(); });
  window.__map = map; // zum Debuggen

  // ---------- Als App installierbar (Homescreen) + offline ----------
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isAndroid = /android/i.test(navigator.userAgent);
  let installEvt = null;
  if (!standalone && (isIOS || isAndroid)) $("#install").hidden = false;
  if (standalone) document.querySelectorAll(".howto-foot").forEach((b) => (b.hidden = true));
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvt = e;
    $("#install").hidden = false;
    const b = $("#install-btn");
    b.hidden = false;
    b.onclick = async () => { e.prompt(); await e.userChoice; $("#install").hidden = true; };
  });

  // ---------- Ganz einfache Anleitung: Seite als App aufs Handy ----------
  const STEPS = {
    iphone: [
      ["Öffne diese Seite in <b>Safari</b> (der blaue Kompass).", "Bist du gerade in Instagram, WhatsApp oder TikTok? Dann zuerst auf <b>⋯</b> bzw. <b>Teilen</b> tippen und <b>„In Safari öffnen“</b> wählen."],
      [`Tippe unten auf das <b>Teilen-Symbol</b> ${ico("share")} – das Quadrat mit dem Pfeil nach oben.`, "Siehst du keine Leiste? Einmal kurz nach oben wischen, dann erscheint sie."],
      ["Wische im Menü etwas nach unten und tippe auf <b>„Zum Home-Bildschirm“</b>.", "Steht es nicht da? Ganz unten auf <b>„Aktionen bearbeiten“</b> tippen und es hinzufügen."],
      ["Tippe oben rechts auf <b>„Hinzufügen“</b>.", ""],
      ["<b>Fertig!</b> Auf deinem Home-Bildschirm ist jetzt das grüne Halal-in-a-Map-Symbol. Einfach antippen – öffnet sich wie eine normale App.", ""],
    ],
    android: [
      ["Öffne diese Seite in <b>Google Chrome</b>.", "Bist du gerade in Instagram, WhatsApp oder TikTok? Dann oben rechts auf <b>⋮</b> tippen und <b>„In Chrome öffnen“</b> wählen."],
      ["Tippe oben rechts auf die <b>drei Punkte ⋮</b>.", ""],
      ["Tippe auf <b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b>.", ""],
      ["Bestätige mit <b>„Installieren“</b>.", ""],
      ["<b>Fertig!</b> Das grüne Halal-in-a-Map-Symbol ist jetzt bei deinen Apps. Einfach antippen.", ""],
    ],
  };
  function openHowto(which) {
    const d = $("#modal"), os = which || (isAndroid ? "android" : "iphone");
    const steps = STEPS[os].map(([t, h], i) => `<li><span class="hnum">${i + 1}</span><div>${t}${h ? `<small>${h}</small>` : ""}</div></li>`).join("");
    d.querySelector(".modal-body").innerHTML = `<div class="howto">
      <h2>${ico("install")} Als App aufs Handy</h2>
      <p class="muted">Kostenlos · kein App Store nötig · dauert 30 Sekunden</p>
      <div class="htabs" role="tablist">
        <button role="tab" class="${os === "iphone" ? "on" : ""}" data-os="iphone" aria-selected="${os === "iphone"}">iPhone</button>
        <button role="tab" class="${os === "android" ? "on" : ""}" data-os="android" aria-selected="${os === "android"}">Android</button>
      </div>
      ${os === "android" && installEvt ? `<button class="btn primary wide js-direct">${ico("install")} Jetzt direkt installieren</button><p class="muted center">…oder so:</p>` : ""}
      <ol class="hsteps">${steps}</ol>
    </div>`;
    d.querySelectorAll(".htabs button").forEach((b) => (b.onclick = () => openHowto(b.dataset.os)));
    const dir = d.querySelector(".js-direct");
    if (dir) dir.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; d.close(); };
    d.querySelector(".modal-x").onclick = () => d.close();
    if (!d.open) d.showModal();
  }
  document.addEventListener("click", (e) => { if (e.target.closest(".js-howto")) openHowto(); });
})();
