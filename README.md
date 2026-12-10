# ☪︎ Halal in a Map · Wien

Dein Halal-Kompass für Wien: Die App zeigt dir auf einer Karte die **nächsten Halal-Restaurants**,
sortiert nach Entfernung, mit Gehzeit und Route.

## Die drei Kategorien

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
- Über 770 Orte in ganz Wien inkl. Floridsdorf, mit Marker-Clustering

## Starten

Statische Website ohne Build-Schritt:

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen. Für den Standort brauchst du `localhost` oder HTTPS (z. B. GitHub Pages).

**GitHub Pages:** Repository → *Settings → Pages* → Branch `main`, Ordner `/ (root)`.

## Daten

- `scripts/build_data.py` erzeugt `data.js` aus einer **kuratierten Liste** (Recherche in Zabihah, Halalfoodle und HalalSpy,
  Stand Dez. 2026) und einem **OpenStreetMap-Snapshot** (`scripts/osm-snapshot.json`).
- Einordnung der OSM-Daten: `diet:halal=only` ohne Alkohol → 🥇, `diet:halal=yes/only` → 🌙,
  Fisch-/Veggie-Küche ohne Halal-Angabe → 🐟.
- Einträge mit dem Abzeichen „recherchiert“ wurden gegen mehrere Quellen geprüft.

> ⚠️ **Hinweis:** In Österreich gibt es keine einheitliche Pflicht-Zertifizierung für Halal. Angaben können
> veraltet sein. Wenn es dir wichtig ist, frag bitte vor Ort nach. Korrekturen sind sehr willkommen (Issue oder PR).

Karten & Daten © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende (ODbL).
