// Eigener Spiel-Kartenstil (Tag & Nacht) auf Basis der OpenFreeMap-Vektorkacheln (OpenMapTiles-Schema).
window.gameStyle = (theme = "tag", opts = {}) => {
  const P = {
    tag: {
      land: "#ece5d0", resid: "#e4dcc4", park: "#86d16f", wood: "#5db35a", grass: "#a6dd84",
      water: "#3fb0e0", waterLine: "#2a8fc0", sand: "#f3dc9b",
      build: "#f3c48e", buildTop: "#f7d3a8",
      road: "#ffffff", roadCase: "#2e333b", major: "#ffe066", majorCase: "#6b5200",
      motor: "#ff9f1c", motorCase: "#6e3a00", path: "#c9b98f", rail: "#7b8089",
      text: "#1d2126", halo: "#ffffff", place: "#14181d", waterText: "#0d4f73",
      light: { color: "#fff6e0", intensity: 0.45 },
    },
    nacht: {
      land: "#0e1424", resid: "#121a2e", park: "#0f3b2c", wood: "#0c3324", grass: "#123f2f",
      water: "#05253f", waterLine: "#0a4a73", sand: "#2a2a24",
      build: "#1f2a4a", buildTop: "#2c3b66",
      road: "#33456e", roadCase: "#070b14", major: "#21d4fd", majorCase: "#06323f",
      motor: "#ff3ea5", motorCase: "#3d0624", path: "#2a3552", rail: "#4b5675",
      text: "#d8e6ff", halo: "#0b1020", place: "#ffffff", waterText: "#5fc4ff",
      light: { color: "#9db8ff", intensity: 0.35 },
    },
  }[theme];
  const lite = !!opts.lite; // für das Radar: ohne Gebäude & Beschriftung
  const w = (base, stops) => ["interpolate", ["exponential", 1.6], ["zoom"], ...stops.flatMap(([z, v]) => [z, v * base])];
  const cls = (...c) => ["match", ["get", "class"], c, true, false];
  const font = ["Noto Sans Bold"];

  const roadPair = (id, filter, fill, cas, base, minzoom = 5) => [
    { id: id + "-case", type: "line", source: "omt", "source-layer": "transportation", filter, minzoom,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": cas, "line-width": w(base, [[8, 0.6], [12, 1.6], [15, 5], [18, 18]]) } },
    { id, type: "line", source: "omt", "source-layer": "transportation", filter, minzoom,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": fill, "line-width": w(base, [[8, 0.3], [12, 1], [15, 3.6], [18, 14]]) } },
  ];

  const layers = [
    { id: "bg", type: "background", paint: { "background-color": P.land } },
    { id: "resid", type: "fill", source: "omt", "source-layer": "landuse", filter: cls("residential", "suburb", "neighbourhood"), paint: { "fill-color": P.resid } },
    { id: "wood", type: "fill", source: "omt", "source-layer": "landcover", filter: cls("wood", "forest"), paint: { "fill-color": P.wood } },
    { id: "grass", type: "fill", source: "omt", "source-layer": "landcover", filter: cls("grass", "farmland", "meadow"), paint: { "fill-color": P.grass } },
    { id: "sand", type: "fill", source: "omt", "source-layer": "landcover", filter: cls("sand"), paint: { "fill-color": P.sand } },
    { id: "park", type: "fill", source: "omt", "source-layer": "park", paint: { "fill-color": P.park } },
    { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": P.water } },
    { id: "waterway", type: "line", source: "omt", "source-layer": "waterway", paint: { "line-color": P.waterLine, "line-width": w(1, [[10, 0.5], [16, 4]]) } },
    { id: "path", type: "line", source: "omt", "source-layer": "transportation", filter: cls("path", "track"), minzoom: 14,
      paint: { "line-color": P.path, "line-width": w(1, [[14, 0.6], [18, 3]]), "line-dasharray": [2, 1.5] } },
    ...roadPair("minor", cls("minor", "service"), P.road, P.roadCase, 0.8, 12),
    ...roadPair("major", cls("primary", "secondary", "tertiary", "trunk"), P.major, P.majorCase, 1.2, 8),
    ...roadPair("motorway", cls("motorway"), P.motor, P.motorCase, 1.4, 5),
    { id: "rail", type: "line", source: "omt", "source-layer": "transportation", filter: cls("rail", "transit"), minzoom: 11,
      paint: { "line-color": P.rail, "line-width": w(1, [[11, 0.6], [17, 3]]), "line-dasharray": [3, 2] } },
  ];

  if (!lite) {
    layers.push(
      { id: "building-3d", type: "fill-extrusion", source: "omt", "source-layer": "building", minzoom: 13.5,
        paint: {
          "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 8], 0, P.build, 40, P.buildTop],
          "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13.5, 0, 15, ["coalesce", ["get", "render_height"], 8]],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": 0.92,
        } },
      { id: "water-name", type: "symbol", source: "omt", "source-layer": "water_name",
        layout: { "text-field": ["coalesce", ["get", "name:de"], ["get", "name"]], "text-font": font, "text-size": 13, "text-letter-spacing": 0.15 },
        paint: { "text-color": P.waterText, "text-halo-color": P.halo, "text-halo-width": 1.2 } },
      { id: "road-name", type: "symbol", source: "omt", "source-layer": "transportation_name", minzoom: 14,
        layout: { "symbol-placement": "line", "text-field": ["get", "name"], "text-font": font, "text-size": ["interpolate", ["linear"], ["zoom"], 14, 10, 18, 14] },
        paint: { "text-color": P.text, "text-halo-color": P.halo, "text-halo-width": 1.6 } },
      { id: "place", type: "symbol", source: "omt", "source-layer": "place", filter: ["match", ["get", "class"], ["city", "town", "suburb", "quarter", "neighbourhood"], true, false],
        layout: {
          "text-field": ["upcase", ["coalesce", ["get", "name:de"], ["get", "name"]]], "text-font": font, "text-letter-spacing": 0.12,
          "text-size": ["match", ["get", "class"], "city", 20, "town", 16, "suburb", 13, 11],
        },
        paint: { "text-color": P.place, "text-halo-color": P.halo, "text-halo-width": 2 } }
    );
  }

  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      omt: { type: "vector", url: "https://tiles.openfreemap.org/planet",
        attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
    },
    light: { anchor: "viewport", position: [1.3, 210, 35], ...P.light },
    layers,
  };
};
