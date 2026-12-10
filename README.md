# ☪︎ Halal in a Map · Wien

Dein Halal-Kompass für Wien: Die App zeigt dir auf einer Karte die **nächsten Halal-Restaurants**,
sortiert nach Entfernung, mit Gehzeit und Route.

## Die vier Kategorien

| | Name | Bedeutung |
|---|---|---|
| 🥇 | **Reines Gold** | 100 % halal, **kein Alkohol** im Lokal |
| 🌙 | **Halal-Hafen** | Fleisch ist halal, Alkohol kann ausgeschenkt werden |
| 🍣 | **Grüne Oase** | Nicht halal, aber viele vegetarische, vegane, Fisch- & asiatische Gerichte |
| 🛒 | **Halal-Basar** | Halal-Supermärkte & Fleischhauer (z. B. Etsan, Güvenli, SE&PAŞ) |

Jedes Lokal bekommt außerdem einen kreativen Spitznamen (z. B. *„Schnitzel-Schatzkammer“*).

## Funktionen

- 📍 Standort → Lokale nach Entfernung sortiert, mit Gehzeit
- Filter pro Kategorie und Suche nach Name, Küche oder Adresse
- 🧭 Route per Google Maps
- 🔄 Live-Daten direkt aus OpenStreetMap nachladen
- 📲 Als App auf den Homescreen legen (PWA), funktioniert auch offline
- Über 800 Orte in ganz Wien inkl. Floridsdorf, mit Marker-Clustering
- 🎮 3D-Spielkarte mit Tag/Nacht, Radar-Minikarte, lila Wegpunkt-Route und Tastatursteuerung (WASD, Q/E, R/F)
- ⭐ Bewertungen & Legit-Check der Community mit XP, Levels, Abzeichen und Bestenliste

## Login & Bewertungen einrichten (kostenlos, Supabase)

Ohne Einrichtung läuft die App im **Demo-Modus**: Bewertungen bleiben nur auf dem eigenen Gerät.
Für gemeinsame Bewertungen:

1. Auf [supabase.com](https://supabase.com) kostenlos ein Projekt anlegen.
2. Im Projekt: **SQL Editor** → Inhalt von `supabase/schema.sql` einfügen → **Run**.
3. **Authentication → URL Configuration**: als Site URL `https://mmalayeri-tech.github.io/halal/` eintragen.
4. **Project Settings → API**: „Project URL“ und „anon public key“ in `config.js` eintragen.

Der anon-Key ist für den Browser gedacht. Geschützt wird alles durch die Row-Level-Security-Regeln:
Jeder darf lesen, aber nur die eigenen Bewertungen schreiben. Pro Person und Ort gibt es eine Bewertung.

**Glaubwürdigkeit:** Jede Stimme (✅ legit / ⚠️ Zweifel / ❌ nicht halal) zählt, erfahrene Spieler stärker
(+50 % pro Level). Ab 3 Stimmen mit ≥ 75 % „legit“ → ✅ Community-bestätigt, ab 10 mit ≥ 85 % → 🏆 Gold-Vertrauen.

## Starten

Statische Website ohne Build-Schritt:

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen. Live: **<https://mmalayeri-tech.github.io/halal/>** Für den Standort brauchst du `localhost` oder HTTPS (z. B. GitHub Pages).

**GitHub Pages:** Repository → *Settings → Pages* → Branch `main`, Ordner `/ (root)`.

## Daten

- `scripts/build_data.py` erzeugt `data.js` aus einer **kuratierten Liste** (Recherche in Zabihah, Halalfoodle und HalalSpy,
  Stand Dez. 2026) und einem **OpenStreetMap-Snapshot** (`scripts/osm-snapshot.json`).
- Einordnung der OSM-Daten: `diet:halal=only` ohne Alkohol → 🥇, `diet:halal=yes/only` → 🌙,
  Fisch-/Veggie-Küche ohne Halal-Angabe → 🐟.
- Einträge mit dem Abzeichen „recherchiert“ wurden gegen mehrere Quellen geprüft.
- `scripts/nutzerliste.json`: zusätzliche Liste mit Halal-Nachweis **A** (Lokal wirbt selbst mit halal) bzw.
  **B** (in Halal-Verzeichnis gelistet). Diese Orte landen im 🌙 Halal-Hafen – im 🥇 Reinen Gold nur, wenn eine
  Quelle ausdrücklich „kein Alkohol“ belegt.

> ⚠️ **Hinweis:** In Österreich gibt es keine einheitliche Pflicht-Zertifizierung für Halal. Angaben können
> veraltet sein. Wenn es dir wichtig ist, frag bitte vor Ort nach. Korrekturen sind sehr willkommen (Issue oder PR).

Karten & Daten © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende (ODbL).

## Kartendesign „Wien Atlas“
- Kartenstil: `mapstyle.js` (`atlasStyle`) – Tag- und Nachtpalette aus dem Wien-Atlas-Paket, angewendet auf echte OpenStreetMap-Vektordaten (OpenFreeMap, OpenMapTiles-Schema). Keine Bildtexturen, keine erfundenen Straßen.
- Gebäude: 2D-Grundrisse oder optionale 3D-Gebäude aus OSM-Höhenangaben (Schalter 3D/2D, wird gespeichert).
- Orientierungspunkte mit den Atlas-SVG-Pins (`assets/icons/atlas/`), Koordinaten per OpenStreetMap/Nominatim geprüft.
- Restaurant-Pins im Atlas-Rahmen mit Kategoriefarbe und eigenem Küchen-Symbol.
- Der Atlas-Pin `halal.svg` enthält den Schriftzug „HALAL“ und wird bewusst nicht als Kategorie-Markierung verwendet, damit nichts wie ein Zertifikat wirkt.
- Kartendaten: © OpenStreetMap-Mitwirkende (ODbL), OpenMapTiles, OpenFreeMap – https://www.openstreetmap.org/copyright
