"""Erzeugt data.js aus kuratierter Liste + OpenStreetMap-Snapshot."""
import json, math, os, hashlib
here = os.path.dirname(__file__)

# Kuratierte Einträge (Recherche Dez. 2026: Zabihah, Halalfoodle, HalalSpy)
CURATED = [
 # tier 1 = 100 % halal, kein Alkohol
 dict(name="Döner'ci", tier=1, lat=48.1760057, lon=16.3658404, addr="Quellenstraße 171, 1100 Wien", cuisine="Döner", note="Österreichisches Halal-Zeichen sichtbar, kein Alkohol (Zabihah)."),
 dict(name="Berliner Döner", tier=1, lat=48.20111, lon=16.3448447, addr="Zieglergasse 33, 1070 Wien", cuisine="Döner", note="Halal-Schild im Lokal, kein Alkohol (Zabihah)."),
 dict(name="Das Göxl", tier=1, lat=48.2304508, lon=16.3736287, addr="Wallensteinstraße 48, 1200 Wien", cuisine="Wiener Küche", note="Halal-Schnitzel! Als 100 % halal, zertifiziert, ohne Alkohol gelistet."),
 dict(name="Jasmin Al Sham", tier=1, lat=48.232647, lon=16.3554266, addr="Heiligenstädter Straße 9, 1090 Wien", cuisine="Syrisch", note="Vollständig halal, kein Alkohol (Zabihah)."),
 dict(name="Malak Al-Aqsa", tier=1, lat=48.2548921, lon=16.3948127, addr="Floridsdorfer Hauptstraße 21, 1210 Wien", cuisine="Palästinensisch", note="Floridsdorf! Laut Zabihah vollständig halal, kein Alkohol."),
 dict(name="Mazaj", tier=1, lat=48.1801082, lon=16.3307061, addr="Reschgasse 23, 1120 Wien", cuisine="Arabisch", note="Fully halal, kein Alkohol (Halalfoodle)."),
 # tier 2 = Fleisch halal, Alkohol möglich
 dict(name="Pars", tier=2, lat=48.2082654, lon=16.3408277, addr="Lerchenfelder Straße 148, 1080 Wien", cuisine="Persisch", note="Essen vollständig halal, Alkohol auf der Karte."),
 dict(name="Der Wiener Deewan", tier=2, lat=48.2170517, lon=16.3627577, addr="Liechtensteinstraße 10, 1090 Wien", cuisine="Pakistanisch", note="Halal-Curry, Zahl-was-du-willst. Laut Zabihah Alkoholausschank."),
 dict(name="Kent", tier=2, lat=48.1780653, lon=16.3777135, addr="Gudrunstraße 120, 1100 Wien", cuisine="Türkisch", note="Fleisch halal, Alkohol wird serviert."),
 dict(name="Indien Village", tier=2, lat=48.2135155, lon=16.3658763, addr="Rockhgasse 3, 1010 Wien", cuisine="Indisch", note="Halal-Lamm, Alkohol erhältlich."),
 dict(name="Levante", tier=2, lat=48.2093447, lon=16.3674012, addr="Wallnerstraße, 1010 Wien", cuisine="Levantinisch", note="Halal-Schnitzel empfohlen, Alkohol erhältlich."),
 dict(name="Schesch Besch", tier=2, lat=48.2032192, lon=16.3731937, addr="Schwarzenbergstraße 4, 1010 Wien", cuisine="Zentralasiatisch, Orientalisch", note="Laut Zabihah halal-zertifiziert, Alkohol wird serviert."),
 dict(name="Zushi Market", tier=2, lat=48.2030162, lon=16.3626141, addr="Babenbergerstraße 5, 1010 Wien", cuisine="Sushi, Asiatisch (All you can eat)", note="Laut Betreiber sind alle Gerichte halal-zertifiziert. Alkohol: bitte nachfragen."),
 dict(name="Tat Schnitzel", tier=2, lat=48.2661373, lon=16.3928805, addr="Prager Straße 57, 1210 Wien", cuisine="Schnitzel", note="Floridsdorf. Auf Lieferandos Halal-Liste – Status vor Ort bestätigen."),
 # tier 3 = nicht halal, viel Vegetarisch/Fisch
 dict(name="Tian", tier=3, lat=48.2052633, lon=16.3745292, addr="Himmelpfortgasse 23, 1010 Wien", cuisine="Vegetarisch (Fine Dining)", note="Komplett fleischlos. Alkohol wird serviert."),
 dict(name="Noodle King", tier=3, lat=48.1948524, lon=16.3866884, addr="Schützengasse 2, 1030 Wien", cuisine="Asiatische Nudeln", note="Viele Gemüse-, Tofu- und Garnelen-Nudeln."),
 dict(name="Asia Restaurant Yang", tier=3, lat=48.2705294, lon=16.4520049, addr="Haberditzlgasse 1, 1210 Wien", cuisine="Asiatisch", note="Floridsdorf. Halal-Angabe nur auf einem Portal – unbestätigt."),
 dict(name="Asia Haus Hui Chun Yuan", tier=3, lat=48.193195, lon=16.3194489, addr="Felberstraße 108, 1150 Wien", cuisine="Chinesisch", note="Halal-Angabe nur auf einem Portal – unbestätigt."),
 dict(name="Swing Kitchen", tier=3, lat=48.2112102, lon=16.3786622, addr="Schwedenplatz 3-4, 1010 Wien", cuisine="Vegane Burger", note="100 % vegan, kein Fleisch."),
 dict(name="Swing Kitchen", tier=3, lat=48.1971811, lon=16.3438398, addr="Schottenfeldgasse 3, 1070 Wien", cuisine="Vegane Burger", note="100 % vegan, kein Fleisch."),
 # Jaffa Street Food (Nutzerwunsch): vegan, Getränkekarte ohne Alkohol
dict(name="Jaffa Street Food", tier=5, lat=48.2308314, lon=16.3755023, addr="Rauscherstraße 1, 1200 Wien", cuisine="Falafel, Hummus, nahöstlich, vegan", web="https://www.jaffastreetfood.at/en", hours="Mo–So 11:00–22:00", note="Rein veganes Falafel-Lokal (Falafel, Hummus, Fateh). Laut Getränkekarte kein Alkohol. Kein Fleisch – daher keine Halal-Zertifizierung nötig/vorhanden."),
# Kaiser's – Kaiser'schmarrn (Nutzerwunsch): Kaiserschmarrn ohne Alkohol
 dict(name="Kaiser's – Kaiser'schmarrn", tier=3, lat=48.2113006, lon=16.3778752, addr="Franz-Josefs-Kai 13, 1010 Wien", cuisine="Kaiserschmarrn, österreichisch", web="https://kaisers-original.com/", note="Kaiserschmarrn-Spezialist, laut Lokal ohne Alkohol (auch ohne Rosinen möglich). Vegetarisch, nicht halal-zertifiziert."),
 dict(name="Kaiser's – Kaiser'schmarrn", tier=3, lat=48.1962145, lon=16.3423306, addr="Mariahilfer Straße 119, 1070 Wien", cuisine="Kaiserschmarrn, österreichisch", web="https://kaisers-original.com/", note="Kaiserschmarrn-Spezialist, laut Lokal ohne Alkohol (auch ohne Rosinen möglich). Vegetarisch, nicht halal-zertifiziert."),
 dict(name="Kaiser's – Kaiser'schmarrn", tier=3, lat=48.1804312, lon=16.3758922, addr="Favoritenstraße 83, 1100 Wien", cuisine="Kaiserschmarrn, österreichisch", web="https://kaisers-original.com/", note="Kaiserschmarrn-Spezialist, laut Lokal ohne Alkohol (auch ohne Rosinen möglich). Vegetarisch, nicht halal-zertifiziert."),
 dict(name="Kaiser's – Kaiser'schmarrn", tier=3, lat=48.1834800, lon=16.3746785, addr="Favoritenstraße, 1100 Wien", cuisine="Kaiserschmarrn, österreichisch", web="https://kaisers-original.com/", note="Kaiserschmarrn-Spezialist, laut Lokal ohne Alkohol (auch ohne Rosinen möglich). Vegetarisch, nicht halal-zertifiziert."),
 dict(name="Kaiser's – Kaiser'schmarrn", tier=3, lat=48.2404445, lon=16.3853429, addr="Wehlistraße, 1200 Wien", cuisine="Kaiserschmarrn, österreichisch", web="https://kaisers-original.com/", note="Kaiserschmarrn-Spezialist, laut Lokal ohne Alkohol (auch ohne Rosinen möglich). Vegetarisch, nicht halal-zertifiziert."),
 dict(name="Kaiser's – Kaiser'schmarrn", tier=3, lat=48.2428281, lon=16.4349819, addr="Wagramer Straße 94 (Donauzentrum), 1220 Wien", cuisine="Kaiserschmarrn, österreichisch", web="https://kaisers-original.com/", note="Kaiserschmarrn-Spezialist, laut Lokal ohne Alkohol (auch ohne Rosinen möglich). Vegetarisch, nicht halal-zertifiziert."),
 # Österreichische Fischlokale
 dict(name="Gasthaus Birner", tier=3, lat=48.2505348, lon=16.4043571, addr="An der oberen Alten Donau 46, 1210 Wien", cuisine="Fisch, österreichisch", note="Traditionsgasthaus an der Alten Donau mit Fischgerichten. Nicht halal, Alkohol im Ausschank."),
 dict(name="LieblingsFisch!", tier=3, lat=48.2175560, lon=16.3771804, addr="Haidgasse, 1020 Wien", cuisine="Fisch", note="Fischhandlung mit Snacks und einfachen Fischgerichten (Karmeliterviertel)."),
 dict(name="Goldfisch", tier=3, lat=48.2065164, lon=16.3521930, addr="Lerchenfelder Straße, 1070 Wien", cuisine="Fisch, Meeresfrüchte", note="Fischlokal & Fischhandel."),
 dict(name="Fisch Gruber", tier=3, lat=48.1995866, lon=16.3656366, addr="Naschmarkt, 1060 Wien", cuisine="Fisch, Meeresfrüchte", note="Fischstand am Naschmarkt mit Imbiss."),
]

NICK = {  # kreative Spitznamen nach Küche
 "kebab": ["Döner-Dynastie", "Spieß-Palast", "Kebap-Kompass"],
 "pizza": ["Pizza-Paradies", "Ofen-Oase"],
 "burger": ["Burger-Basar", "Patty-Pascha"],
 "turkish": ["Bosporus-Biss", "Anatolien-Eck"],
 "arab": ["Levante-Lounge", "Gewürz-Karawane"],
 "persian": ["Safran-Salon"],
 "chicken": ["Hähnchen-Hafen"],
 "fish": ["Fisch-Fjord", "Donau-Fang", "Kiemen-Kantine"],
 "seafood": ["Meeres-Melodie", "Muschel-Mosaik"],
 "vegetarian": ["Grünzeug-Garten", "Gemüse-Galaxie"],
 "vegan": ["Pflanzen-Palast"],
 "noodle": ["Nudel-Nirwana"], "ramen": ["Ramen-Reich"],
 "italian": ["Bella-Halal"], "indian": ["Curry-Kosmos", "Masala-Mondschein"], "falafel": ["Falafel-Fabrik"],
 "sushi": ["Sushi-Samurai", "Maki-Meer", "Reis-Riff"], "japanese": ["Tokio-Tafel", "Kirschblüten-Küche"],
 "chinese": ["Drachen-Dampfgarten", "Wok-Wunderland", "Peking-Pavillon"], "thai": ["Bangkok-Basilikum", "Kokos-Kanal"],
 "vietnamese": ["Pho-Phänomen", "Saigon-Suppe"], "korean": ["Kimchi-Kosmos", "Seoul-Schüssel"], "asian": ["Asia-Aroma", "Stäbchen-Station"],
 "nepalese": ["Himalaya-Happen"], "noodles": ["Nudel-Nirwana"],
 "supermarket": ["Basar-Brücke", "Vorrats-Kammer", "Gewürz-Gewölbe"], "convenience": ["Ecken-Basar"], "butcher": ["Fleisch-Vertrauen"],
}
CUR_NICK = {"Jaffa Street Food":"Falafel-Fähre aus Jaffa","Döner'ci":"Der Favoritner Fleischmeister","Berliner Döner":"Spree trifft Donau","Das Göxl":"Schnitzel-Schatzkammer",
 "Jasmin Al Sham":"Damaskus-Duft","Mazaj":"Meidlinger Mezze-Magie","Pars":"Persischer Teppich der Teller","Der Wiener Deewan":"Curry nach Herzenslust",
 "Kent":"Kebap-Kathedrale","Indien Village":"Lamm-Lagune","Levante":"Schnitzel aus dem Morgenland","Tian":"Himmlisches Grün","Swing Kitchen":"Vegane Burger-Bühne",
 "Malak Al-Aqsa":"Floridsdorfer Falafel-Festung","Schesch Besch":"Seidenstraßen-Schmaus","Zushi Market":"Halal-Sushi-Karussell",
 "Tat Schnitzel":"Prager Panier-Paradies","Noodle King":"König der Nudeln","Asia Restaurant Yang":"Yin & Yang vom Wok","Asia Haus Hui Chun Yuan":"Drachen-Dampfgarten",
 "Kaiser's – Kaiser'schmarrn":"Schmarrn-Thron des Kaisers","Gasthaus Birner":"Zander vom Donauufer","LieblingsFisch!":"Fischers Liebling","Goldfisch":"Goldene Flosse","Fisch Gruber":"Naschmarkt-Netz"}

def nick(name, cuisine):
    h = int(hashlib.md5(name.encode()).hexdigest(), 16)
    for c in (cuisine or "").split(";"):
        if c in NICK: return NICK[c][h % len(NICK[c])]
    return ["Geheimtipp-Grotte", "Gaumen-Galerie", "Wiener Wunderküche"][h % 3]

ASIAN = ("sushi", "japanese", "chinese", "thai", "vietnamese", "korean", "asian", "indian", "nepalese", "noodle", "ramen")
CHAINS = ("billa", "spar", "hofer", "penny", "lidl", "nah & frisch", "merkur", "unimarkt", "miso")

def dist(a, b):
    return math.hypot((a["lat"]-b["lat"])*111000, (a["lon"]-b["lon"])*74000)

places = []
for c in CURATED:
    places.append({**c, "nick": CUR_NICK.get(c["name"], ""), "src": "Recherche"})

osm = json.load(open(os.path.join(here, "osm-snapshot.json")))["elements"]
for e in osm:
    t = e["tags"]; name = t.get("name")
    if not name: continue
    shop = t.get("shop")
    if shop and shop not in ("supermarket", "convenience", "butcher", "greengrocer"): continue
    if not shop and t.get("amenity") not in ("restaurant", "fast_food", "cafe"): continue
    lat = e.get("lat") or e.get("center", {}).get("lat"); lon = e.get("lon") or e.get("center", {}).get("lon")
    halal = t.get("diet:halal"); alc = t.get("drink:alcohol") or t.get("alcohol")
    cui = t.get("cuisine", "")
    low = name.lower()
    if shop:
        if any(c in low for c in CHAINS): continue  # normale Ketten mit nur ein paar Halal-Produkten
        tier = 4; cui = shop
    elif "zushi" in low: tier = 2
    elif halal == "only" and alc != "yes": tier = 1
    elif halal in ("only", "yes"): tier = 2
    elif any(k in cui for k in ("fish", "seafood", "vegetarian", "vegan") + ASIAN) or t.get("diet:vegetarian") in ("yes","only") or t.get("diet:vegan") in ("yes","only"): tier = 3
    else: continue
    p = dict(name=name, tier=tier, lat=lat, lon=lon,
             addr=" ".join(x for x in [t.get("addr:street",""), t.get("addr:housenumber","")] if x).strip() or "",
             cuisine=cui.replace(";", ", "), note=("Laut Betreiber halal-zertifiziert (Kette). Alkohol: bitte nachfragen." if "zushi" in low else ""), src="OpenStreetMap", nick=nick(name, cui),
             web=t.get("website") or t.get("contact:website") or "", hours=t.get("opening_hours",""))
    if any(q["name"].lower() == name.lower() and dist(q, p) < 150 for q in places): continue
    places.append(p)

# ---- Nutzerliste (Halal-Nachweis A/B) einarbeiten ----
CUI_DE = {"Turkish": "türkisch", "Lebanese": "libanesisch", "Egyptian": "ägyptisch", "Middle Eastern": "orientalisch",
  "Indian": "indisch", "Pakistani": "pakistanisch", "Burgers": "Burger", "Iranian": "persisch", "Mediterranean": "mediterran",
  "Schnitzel": "Schnitzel", "Bosnian": "bosnisch", "Chicken": "Hähnchen", "Pizza & kebab": "Pizza & Kebap",
  "Pizza & burgers": "Pizza & Burger", "Syrian": "syrisch", "International": "international", "Kebab & pizza": "Kebap & Pizza",
  "Fast food": "Fast Food", "Pizza": "Pizza"}
PROOF = {"A": "Halal-Nachweis A: Lokal wirbt selbst mit halal.", "B": "Halal-Nachweis B: in einem Halal-Verzeichnis gelistet."}
NOTES = {"Diwan|1200": "Gleiche Adresse wie „Das Göxl“ – möglicherweise Nachfolger, bitte vor Ort prüfen.",
         "Rialto Pizzeria Jackson|2320": "Standort nur ungefähr (Schwechat)."}
def toks(n): return {t for t in n.lower().replace("’", "").replace("-", " ").split() if len(t) > 2}
for u in json.load(open(os.path.join(here, "nutzerliste.json"))):
    if u["lat"] is None: continue
    q = dict(lat=u["lat"], lon=u["lon"])
    match = None
    for p in places:
        d = dist(p, q)
        if d < 150 and toks(p["name"]) & toks(u["name"]):
            if p["tier"] != 4: match = p; break
    note = " ".join(x for x in [PROOF[u["status"]], NOTES.get(f'{u["name"]}|{u["pc"]}', "")] if x)
    addr = u["addr"] + ("" if "," in u["addr"] else f', {u["pc"]} {"Wien" if u["pc"].startswith("1") else ""}'.rstrip())
    if match:
        match["tier"] = 1 if match["tier"] == 1 else 2   # Reines Gold nur bei belegtem Alkoholverzicht
        match["note"] = (match.get("note", "") + " " + note).strip()
        match["proof"] = u["status"]
        if not match.get("addr") or match["src"] == "OpenStreetMap": match["addr"] = addr
        if match["src"] == "OpenStreetMap": match["src"] = "Nutzerliste + OpenStreetMap"
        if not match.get("cuisine"): match["cuisine"] = CUI_DE.get(u["cuisine"], u["cuisine"])
    else:
        places.append(dict(name=u["name"], tier=2, lat=u["lat"], lon=u["lon"], addr=addr,
            cuisine=CUI_DE.get(u["cuisine"], u["cuisine"]), note=note, src="Nutzerliste", proof=u["status"],
            nick=CUR_NICK.get(u["name"]) or nick(u["name"], {"Turkish": "turkish", "Burgers": "burger", "Chicken": "chicken",
              "Iranian": "persian", "Indian": "indian", "Pizza": "pizza"}.get(u["cuisine"], "")), web="", hours=""))

# Vienna research TSV import
import csv, unicodedata, re
def research_key(value):
    return "".join(c for c in unicodedata.normalize("NFKD",value.casefold()) if c.isascii() and c.isalnum())
with open(os.path.join(here,"vienna-research.tsv"),encoding="utf-8",newline="") as src_file:
    for row in csv.DictReader(src_file,delimiter="\t"):
        p={k:row[k] for k in ("name","addr","note","cuisine")}
        p.update(tier=int(row["tier"]), lat=float(row["lat"]), lon=float(row["lon"]), src=("OpenStreetMap" if "www.openstreetmap.org/" in row["source"] else "Recherche"), source_url=row["source"], checked="2026-12-10", nick="")
        n=research_key(p["name"])
        # Exact branch identity or overlapping named pins. Allow distinct signed mall units.
        def overlaps(q):
            m=research_key(q["name"])
            same=n==m
            if same and q.get("addr") and research_key(q["addr"])==research_key(p["addr"]): return True
            return dist(p,q)<155 and (same or min(len(m),len(n))>=5 and (m in n or n in m))
        if not any(overlaps(q) for q in places): places.append(p)

# ---- Pflanzen-Paradies (Kategorie 5): 100 % vegane Lokale, Recherche 10.12.2026 ----
# Bereits vorhandene Pins desselben Lokals werden umgestuft statt doppelt angelegt.
VEGAN_NICK = {"JOLA":"Wurzel-Gourmet-Salon","Lara":"Brunch-Beet-Bühne","Pepper & Ginny":"Käse-ohne-Kuh-Kammer","Superfood Deli":"Açaí-Allee",
 "Swing Kitchen":"Burger-Ballsaal ohne Rind","Veggiezz am Opernring":"Oper der Erbsen","Veggiezz am Salzgries":"Salzgries-Sellerie-Saloon",
 "Bistro Deppat":"Hafer-Hafen-Brunch","Gaia Kitchen":"Seitan-Sultanat","Shiyu":"Tofu-Tempel am Prater","Das süß’kind":"Bio-Bohnen-Bistro",
 "Sattva Vegan":"Ayurveda-Atelier","We Vegan by Kaoo":"Buffet der Bambussprossen","Café Ausnahmsweise":"Ausnahme-Bäckerei","Maran Vegan Bistro":"Supermarkt-Suppenküche",
 "Formosa Vegan Restaurant":"Taiwan-Tofu-Taverne","Lin’s Veggie DUMPLIN’":"Teigtaschen-Tempel","Loving Hut Neubau":"Gürtel-Gemüse-Hütte",
 "Pizzi*s & Cream":"Pizza-Eis-Palast","SOULA":"Seelen-Salat-Salon","SUSURU":"Ramen-Ritual","Vevi":"Pho-Pflanzen-Pagode","Vevi Vegan Rolls & Pots":"Rollen-&-Töpfe-Reich",
 "Tisch":"Wiener Tisch ohne Tier","Velani Josefstadt":"Seitan-Schnitzel-Stube","Velani Meidling":"Grünes Gulasch-Gasthaus","Bistro Narrisch":"Närrischer Brunch-Bunker",
 "Bröselei":"Krümel-Kathedrale","UuDam":"Tee-und-Tofu-Tor","Loving Hut Wienerberg":"Wienerberg-Wok-Hütte","Hi Vegan":"Hallo-Hafer-Haus",
 "Vinavegana":"Reisnudel-Residenz","Bioparadies Naturkost":"Hietzinger Hülsen-Hof","Café Láska":"Liebes-Linsen-Café","TAU":"Donaustädter Tofu-Tau",
 "Vegan Kiss":"Seestadt-Schmatzer","ELOU Café & Bistro":"Liesinger Löwenzahn-Lounge","Planty Pizza":"Pop-up-Pflanzen-Pizza"}
for v in json.load(open(os.path.join(here, "vegan.json"), encoding="utf-8")):
    vk = research_key(v["name"])
    hit = None
    for q in places:
        qk = research_key(q["name"])
        if dist(v, q) < 120 and (qk == vk or (min(len(qk), len(vk)) >= 4 and (qk in vk or vk in qk))):
            hit = q; break
    if hit:
        hit.update(tier=5, note=v["note"], cuisine=v["cuisine"], source_url=v["source_url"], **({"web": v["web"]} if v["web"] else {}))
        if not hit.get("nick"): hit["nick"] = VEGAN_NICK.get(v["name"], "")
    else:
        p = {k: v[k] for k in ("name", "addr", "lat", "lon", "cuisine", "note", "source_url")}
        if v["web"]: p["web"] = v["web"]
        places.append({**p, "tier": 5, "src": "Recherche", "checked": "2026-12-10", "nick": VEGAN_NICK.get(v["name"], "")})

# ---- Persische Restaurants & Tybah (Nutzerwunsch, Recherche 10.12.2026) ----
# Stufe nur nach belegter Halal-Angabe; ohne Beleg Grüne Oase mit Hinweis.
for v in json.load(open(os.path.join(here, "persisch.json"), encoding="utf-8")):
    vk = research_key(v["name"].split("–")[0])
    hit = next((q for q in places if dist(v, q) < 120 and (research_key(q["name"]) == vk or (min(len(vk), len(research_key(q["name"]))) >= 4 and (vk in research_key(q["name"]) or research_key(q["name"]) in vk)))), None)
    if hit:
        hit.update({k: v[k] for k in v if k not in ("name", "lat", "lon", "nick")})
        hit.setdefault("nick", v["nick"]); hit["nick"] = hit["nick"] or v["nick"]
    else:
        places.append({**v, "src": "Recherche", "checked": "2026-12-10"})

# Community-Liste (Ömer): nur neue Orte anhängen; vorhandene behalten ihre Einstufung
for name, addr in {"Warung Salam": "Jägerstraße 26, 1200 Wien", "Ammi's Kitchen": "Herklotzgasse 5, 1150 Wien"}.items():
    for q in places:
        if q["name"] == name and not q.get("addr"):
            q["addr"] = addr
for v in json.load(open(os.path.join(here, "omer.json"), encoding="utf-8")):
    vk = research_key(v["name"])
    if not any(dist(v, q) < 120 and research_key(q["name"]) == vk for q in places):
        places.append(v)

# Alte Doppel-Pins am selben Ort (andere Schreibweise) bzw. dort geschlossen (Vegetasia → jetzt We Vegan by Kaoo)
VEGAN_DUPES = {"SUESS'KIND", "Vevi Vegan Rolls and Pots", "Tau Vegan Restaurant", "Vegetasia"}
places = [q for q in places if not (q["name"] in VEGAN_DUPES and q["tier"] != 5 and any(v["tier"] == 5 and dist(v, q) < 30 for v in places))]

with open(os.path.join(here, "..", "data.js"), "w") as f:
    f.write("// Automatisch erzeugt von scripts/build_data.py – nicht von Hand bearbeiten.\n")
    f.write("window.PLACES = " + json.dumps(places, ensure_ascii=False, indent=1) + ";\n")
from collections import Counter
print(len(places), Counter(p["tier"] for p in places))
