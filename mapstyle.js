// „Wien Atlas“-Kartenstil (Tag & Nacht) auf echten OpenStreetMap-Vektordaten
// über OpenFreeMap (OpenMapTiles-Schema). Keine Bildtexturen, nur Vektorgeometrie.
window.ATLAS_PALETTE = {
  tag: {
    land: "#dedbd0", urban: "#e8ddd0", forest: "#669b73", park: "#7fae7f", grass: "#a5bd87", farm: "#c8c69b", sand: "#e6d7ae",
    water: "#59b8c5", waterLine: "#4aa6b4", waterText: "#1f5f6b",
    building: "#cdbcaf", buildingEdge: "#bda99c", build3d: "#bda99c", build3dTop: "#d8c8bb",
    road: "#fffbeb", minor: "#f6f0df", major: "#f5bc69", motor: "#eba04a", casing: "#b6aa98", majorCase: "#c08a45",
    path: "#b3a68f", rail: "#938b80", border: "#a39484",
    text: "#263a40", halo: "#f0e9d9", place: "#1b2c31",
    light: { color: "#fff4dd", intensity: 0.4 },
  },
  nacht: {
    land: "#22343d", urban: "#30434b", forest: "#335b50", park: "#3a6455", grass: "#426554", farm: "#505c50", sand: "#4a4a3e",
    water: "#245d73", waterLine: "#2c6f88", waterText: "#9fd6e3",
    building: "#45565e", buildingEdge: "#516169", build3d: "#516169", build3dTop: "#63757d",
    road: "#70828a", minor: "#52666e", major: "#deaa65", motor: "#e8b46f", casing: "#28363c", majorCase: "#3a2d1c",
    path: "#5d6f76", rail: "#78848b", border: "#718189",
    text: "#f4ead5", halo: "#263940", place: "#fff6e2",
    light: { color: "#c9d8ff", intensity: 0.3 },
  },
};

window.atlasStyle = (theme = "tag", opts = {}) => {
  const P = window.ATLAS_PALETTE[theme] || window.ATLAS_PALETTE.tag;
  const lite = !!opts.lite; // Radar-Minikarte: ohne Gebäude & Beschriftung
  const three = !!opts.three;
  const w = (base, stops) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops.flatMap(([z, v]) => [z, v * base])];
  const cls = (...c) => ["match", ["get", "class"], c, true, false];
  const name = ["coalesce", ["get", "name:de"], ["get", "name"]];
  const bold = ["Noto Sans Bold"], reg = ["Noto Sans Regular"], ital = ["Noto Sans Italic"];

  const roadPair = (id, filter, fill, cas, base, minzoom) => [
    { id: id + "-case", type: "line", source: "omt", "source-layer": "transportation", filter, minzoom,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": cas, "line-width": w(base, [[8, 0.7], [12, 1.8], [15, 5.2], [18, 19]]) } },
    { id, type: "line", source: "omt", "source-layer": "transportation", filter, minzoom,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": fill, "line-width": w(base, [[8, 0.35], [12, 1.1], [15, 3.8], [18, 15]]) } },
  ];

  const layers = [
    { id: "bg", type: "background", paint: { "background-color": P.land } },
    { id: "urban", type: "fill", source: "omt", "source-layer": "landuse",
      filter: cls("residential", "suburb", "neighbourhood", "commercial", "industrial", "retail"), paint: { "fill-color": P.urban } },
    { id: "farm", type: "fill", source: "omt", "source-layer": "landcover", filter: cls("farmland"), paint: { "fill-color": P.farm } },
    { id: "forest", type: "fill", source: "omt", "source-layer": "landcover", filter: cls("wood", "forest"), paint: { "fill-color": P.forest } },
    { id: "grass", type: "fill", source: "omt", "source-layer": "landcover", filter: cls("grass", "meadow", "scrub"), paint: { "fill-color": P.grass } },
    { id: "sand", type: "fill", source: "omt", "source-layer": "landcover", filter: cls("sand"), paint: { "fill-color": P.sand } },
    { id: "park", type: "fill", source: "omt", "source-layer": "park", paint: { "fill-color": P.park, "fill-opacity": 0.85 } },
    { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": P.water } },
    { id: "waterway", type: "line", source: "omt", "source-layer": "waterway",
      paint: { "line-color": P.waterLine, "line-width": w(1, [[10, 0.5], [16, 4]]) } },
    { id: "boundary", type: "line", source: "omt", "source-layer": "boundary", filter: ["<=", ["get", "admin_level"], 6],
      paint: { "line-color": P.border, "line-width": w(1, [[8, 0.8], [14, 2]]), "line-dasharray": [3, 2], "line-opacity": 0.8 } },
    { id: "path", type: "line", source: "omt", "source-layer": "transportation", filter: cls("path", "track"), minzoom: 14,
      paint: { "line-color": P.path, "line-width": w(1, [[14, 0.6], [18, 2.6]]), "line-dasharray": [2, 1.5] } },
    ...roadPair("minor", cls("minor", "service"), P.minor, P.casing, 0.8, 12),
    ...roadPair("major", cls("primary", "secondary", "tertiary", "trunk"), P.major, P.majorCase, 1.15, 8),
    ...roadPair("motorway", cls("motorway"), P.motor, P.majorCase, 1.35, 5),
    { id: "rail", type: "line", source: "omt", "source-layer": "transportation", filter: cls("rail", "transit"), minzoom: 11,
      paint: { "line-color": P.rail, "line-width": w(1, [[11, 0.6], [17, 2.6]]), "line-dasharray": [3, 2] } },
  ];

  if (!lite) {
    layers.push(
      // 2D-Grundriss (immer korrekt georeferenziert); in 3D ausgeblendet
      { id: "building-flat", type: "fill", source: "omt", "source-layer": "building", minzoom: 13,
        layout: { visibility: three ? "none" : "visible" },
        paint: { "fill-color": P.building, "fill-outline-color": P.buildingEdge } },
      // Optionale 3D-Gebäude aus OSM-Höhenangaben
      { id: "building-3d", type: "fill-extrusion", source: "omt", "source-layer": "building", minzoom: 13.5,
        layout: { visibility: three ? "visible" : "none" },
        paint: {
          "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 8], 0, P.build3d, 40, P.build3dTop],
          "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13.5, 0, 15, ["coalesce", ["get", "render_height"], 8]],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": 0.86,
        } },
      { id: "water-name", type: "symbol", source: "omt", "source-layer": "water_name",
        layout: { "text-field": name, "text-font": ital, "text-size": 13, "text-letter-spacing": 0.12 },
        paint: { "text-color": P.waterText, "text-halo-color": P.halo, "text-halo-width": 1.2 } },
      { id: "road-name", type: "symbol", source: "omt", "source-layer": "transportation_name", minzoom: 14,
        layout: { "symbol-placement": "line", "text-field": name, "text-font": reg, "text-size": ["interpolate", ["linear"], ["zoom"], 14, 10, 18, 14] },
        paint: { "text-color": P.text, "text-halo-color": P.halo, "text-halo-width": 1.4 } },
      { id: "place", type: "symbol", source: "omt", "source-layer": "place",
        filter: ["match", ["get", "class"], ["city", "town", "village", "suburb", "quarter", "neighbourhood"], true, false],
        layout: {
          "text-field": ["upcase", name], "text-font": bold, "text-letter-spacing": 0.14,
          "text-size": ["match", ["get", "class"], "city", 19, "town", 15, "village", 12, "suburb", 12.5, 11],
        },
        paint: { "text-color": P.place, "text-halo-color": P.halo, "text-halo-width": 1.8 } }
    );
  }

  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      omt: { type: "vector", url: "https://tiles.openfreemap.org/planet",
        attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap-Mitwirkende</a> (ODbL)' },
    },
    light: { anchor: "viewport", position: [1.3, 210, 35], ...P.light },
    layers,
  };
};
// Rückwärtskompatibel
window.gameStyle = window.atlasStyle;
