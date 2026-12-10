"""Erzeugt alle eigenen SVG-Symbole unter assets/icons/.

Ein gemeinsames 24×24-Raster, 1,9er Strich, runde Enden – damit alle Symbole gleich wirken.
- ui/, cuisine/: einfarbig (currentColor) → werden per CSS-Maske eingefärbt (hell & dunkel)
- category/, markers/: farbige Abzeichen und Kartennadeln (transparenter Hintergrund)
Keines der Kategorie-Symbole ist ein offizielles Halal-Zertifikat – bewusst ohne Schriftzug.
"""
import os

ROOT = os.path.join(os.path.dirname(__file__), "..", "assets", "icons")
STROKE = 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'
F = 'fill="currentColor" stroke="none"'

# ---------- Glyphen (24er Raster) ----------
CUISINE = {
    "restaurant": '<path d="M6.5 3v6a2.5 2.5 0 0 0 5 0V3M9 3v18"/><path d="M17.5 21V3c-2.2 1.6-3.3 4.2-3.3 7.4 0 2.4 1 3.6 3.3 3.6"/>',
    "kebab": '<path d="M12 2.5v19"/><path d="M8 6.5h8l-1.3 11h-5.4z"/><path d="M8.5 10.2h7M9 13.9h6"/>',
    "skewer": '<path d="M3.5 20.5 20.5 3.5"/><rect x="5.6" y="13.9" width="4.4" height="4.4" rx="1.2" transform="rotate(45 7.8 16.1)"/><rect x="9.8" y="9.8" width="4.4" height="4.4" rx="1.2" transform="rotate(45 12 12)"/><rect x="14" y="5.6" width="4.4" height="4.4" rx="1.2" transform="rotate(45 16.2 7.8)"/>',
    "pizza": f'<path d="M12 21 3.4 6.6a14.5 14.5 0 0 1 17.2 0z"/><path d="M5.3 9.6a11.4 11.4 0 0 1 13.4 0"/><circle cx="10.2" cy="12.4" r="1.15" {F}/><circle cx="14" cy="12.8" r="1.15" {F}/><circle cx="12" cy="16.4" r="1.15" {F}/>',
    "burger": '<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3.5 14.5c1.4-1.2 2.8-1.2 4.2 0s2.8 1.2 4.3 0 2.8-1.2 4.3 0 2.8 1.2 4.2 0"/><path d="M4.5 17.5h15v.6a2.4 2.4 0 0 1-2.4 2.4H6.9a2.4 2.4 0 0 1-2.4-2.4z"/>',
    "chicken": '<path d="M9.6 14.4C7 11.8 7.8 6.5 11 4.4c3-2 7.3-1.3 8.8 1.8 1.6 3.2-.1 7.4-3.6 8.8-2.4 1-5 .9-6.6-.6z"/><path d="m9.6 14.4-3 3"/><circle cx="5.3" cy="17.1" r="1.7"/><circle cx="6.9" cy="18.7" r="1.7"/>',
    "fish": f'<path d="M7 12c2.3-3.3 5.2-5 8.4-5 3 0 5.2 2 6.1 5-.9 3-3.1 5-6.1 5-3.2 0-6.1-1.7-8.4-5z"/><path d="M7 12 2.5 8.4v7.2z"/><circle cx="17.3" cy="11.2" r="1" {F}/>',
    "sushi": '<path d="M3.6 13.4c1-3.3 4.4-4.9 8.4-4.9s7.4 1.6 8.4 4.9"/><path d="M4 14h16v2.6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M10.5 9v10.6M13.5 9v10.6"/>',
    "noodles": '<path d="M3.5 12h17a8.5 7.5 0 0 1-17 0z"/><path d="M14.5 9.5 20.5 3.5M11.5 9.5l6.5-5.5"/><path d="M6 12V9.8M9 12V8.8"/>',
    "rice": '<path d="M3.5 12h17a8.5 7.5 0 0 1-17 0z"/><path d="M6.3 12a5.7 4 0 0 1 11.4 0"/><path d="M15.5 6.5 21 3M13.8 5.6 19.5 2.4"/>',
    "curry": '<path d="M3 11.5h18a9 7.5 0 0 1-18 0z"/><path d="M8.5 3.2c-1 1.2 1 2.3 0 3.6M12 3.2c-1 1.2 1 2.3 0 3.6M15.5 3.2c-1 1.2 1 2.3 0 3.6"/>',
    "falafel": '<circle cx="8" cy="13.6" r="2.7"/><circle cx="12.6" cy="9.6" r="2.7"/><circle cx="16.4" cy="14.2" r="2.7"/><path d="M3 19.8h18"/>',
    "schnitzel": f'<path d="M3.8 13c0-4 4-7 9-7 4.4 0 7.4 2.6 7.4 5.8 0 3.6-3.4 6.2-8.4 6.2C6.6 18 3.8 16.5 3.8 13z"/><circle cx="9" cy="11" r=".8" {F}/><circle cx="12.4" cy="9.4" r=".8" {F}/><circle cx="11.4" cy="13.6" r=".8" {F}/><circle cx="15.4" cy="12" r=".8" {F}/><path d="M16.2 16.4a3.2 3.2 0 0 0 4.6 2.4"/>',
    "coffee": '<path d="M4.5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.6a2.5 2.5 0 0 1 0 5h-1.9"/><path d="M4 21.5h14"/><path d="M9 3.4c-.8 1 .8 2 0 3M12.5 3.4c-.8 1 .8 2 0 3"/>',
    "dessert": '<path d="M8 10.5 12 21l4-10.5"/><path d="M7.4 10.5a4.6 4.6 0 1 1 9.2 0z"/><path d="M9.6 13.6h4.8"/>',
    "bakery": '<path d="M4 12a8 5.6 0 0 1 16 0v6.4a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.4z"/><path d="m9 9.3 1.4 2.6M13.2 8.9l1.4 2.6"/>',
    "leaf": '<path d="M5 19.5C5 11 10.6 5 20 5c0 9.4-6 15-14.5 15"/><path d="M5 19.5c3-4.3 6.3-7.3 10.4-9.8"/>',
    "sausage": '<path d="M5.6 15.6 15.6 5.6a2.9 2.9 0 0 1 4.1 4.1l-10 10a2.9 2.9 0 0 1-4.1-4.1z"/><path d="m9.2 13.2 1.4-.2.2-1.4 1.4-.2.2-1.4 1.4-.2.2-1.4"/>',
    "basket": '<path d="M3.5 9.5h17l-1.8 9.1a2 2 0 0 1-2 1.6H7.3a2 2 0 0 1-2-1.6z"/><path d="M8 9.5 10.6 4M16 9.5 13.4 4"/><path d="M9 13v3.6M12 13v3.6M15 13v3.6"/>',
}

UI = {
    "search": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5.1 5.1"/>',
    "location": f'<path d="M20.2 3.8 4.6 10.4c-.8.4-.7 1.5.1 1.7l6.2 1.5 1.5 6.2c.2.8 1.3.9 1.7.1z" {F}/>',
    "location-outline": '<path d="M20.2 3.8 4.6 10.4c-.8.4-.7 1.5.1 1.7l6.2 1.5 1.5 6.2c.2.8 1.3.9 1.7.1z"/>',
    "compass": f'<circle cx="12" cy="12" r="9"/><path d="M12 5.6 14.4 12H9.6z" {F}/><path d="M9.6 12h4.8L12 18.4z"/>',
    "filter": '<path d="M4 7h16M7 12h10M10 17h4"/>',
    "day": '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    "night": '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z"/>',
    "3d": '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    "2d": '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    "zoom-in": '<path d="M12 5v14M5 12h14"/>',
    "zoom-out": '<path d="M5 12h14"/>',
    "install": '<rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M12 7.5v6.5M9.3 11.4 12 14l2.7-2.6M10.5 18.5h3"/>',
    "refresh": '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20.2 3.8v4.6h-4.6"/>',
    "close": '<path d="m6 6 12 12M18 6 6 18"/>',
    "user": '<circle cx="12" cy="8.4" r="3.9"/><path d="M4.5 20.2a7.5 7.5 0 0 1 15 0"/>',
    "star": f'<path d="m12 3.2 2.6 5.5 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z" {F}/>',
    "star-outline": '<path d="m12 3.2 2.6 5.5 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z"/>',
    "route": '<path d="M12 2.8 21.2 12 12 21.2 2.8 12z"/><path d="M9.5 14.6V12a1.6 1.6 0 0 1 1.6-1.6h3.6"/><path d="m13 8.4 2.2 2-2.2 2"/>',
    "website": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.6 3.5 5.6 3.5 9s-1.1 6.4-3.5 9c-2.4-2.6-3.5-5.6-3.5-9S9.6 5.6 12 3z"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    "info": f'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1" {F}/>',
    "warning": f'<path d="M10.3 4.2 2.9 17.6A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-2.9L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.4"/><circle cx="12" cy="17" r="1.1" {F}/>',
    "check": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    "check-circle": '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16.2 9.6"/>',
    "x-circle": '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    "question": f'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7"/><circle cx="12" cy="17" r="1.1" {F}/>',
    "pin": '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    "glass": '<path d="M7.5 3h9l-.7 5.6a3.8 3.8 0 0 1-7.6 0z"/><path d="M12 12.4V20M8.5 20.5h7"/>',
    "no-alcohol": '<path d="M7.5 3h9l-.7 5.6a3.8 3.8 0 0 1-7.6 0z"/><path d="M12 12.4V20M8.5 20.5h7"/><path d="m3.5 3.5 17 17"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-right": '<path d="m9 6 6 6-6 6"/>',
    "list": '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r=".6"/><circle cx="4.8" cy="12" r=".6"/><circle cx="4.8" cy="17.5" r=".6"/>',
    "trophy": '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4"/><path d="M12 13.5V17M8.5 20.5h7M9.5 17h5l.5 3.5h-6z"/>',
    "crown": '<path d="m3.5 8 4.2 3.6L12 5l4.3 6.6L20.5 8l-1.8 10H5.3z"/><path d="M5.3 20.5h13.4"/>',
    "binoculars": '<circle cx="6.8" cy="15.6" r="3.6"/><circle cx="17.2" cy="15.6" r="3.6"/><path d="M10.4 15.6h3.2M5 12.6 7.4 5.2h2.4l.6 7M19 12.6l-2.4-7.4h-2.4l-.6 7"/>',
    "magnifier-check": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5.1 5.1"/><path d="m7.8 10.6 1.9 1.9 3.3-3.4"/>',
    "scroll": '<path d="M7 4h11a2 2 0 0 1 2 2v1.5h-4"/><path d="M16 7.5V18a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 18v-1.5h9.5V18a2.5 2.5 0 0 0 2.5 2.5"/><path d="M7 4a2.5 2.5 0 0 1 2.5 2.5v10M9.5 9.5h4M9.5 12.8h4"/>',
    "sprout": '<path d="M12 20.5V12"/><path d="M12 12c0-4-3-6.3-7.2-6.3 0 4 3 6.3 7.2 6.3z"/><path d="M12 10c0-3.6 2.6-5.6 6.8-5.6 0 3.6-2.6 5.6-6.8 5.6z"/>',
    "flag": '<path d="M5.5 21V3.8"/><path d="M5.5 4h11.5l-2.4 4.2 2.4 4.3H5.5"/>',
    "map": '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    "bolt": f'<path d="M13.2 2.5 5 13.6h6.2L10.6 21.5l8.4-11.2h-6.2z" {F}/>',
    "level-up": '<circle cx="12" cy="12" r="9"/><path d="M12 16.5v-9M8 11.4l4-4 4 4"/>',
    "logout": '<path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14"/><path d="M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5"/>',
    "mail": '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.8 7 8.2 6 8.2-6"/>',
    "plate": '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/>',
    "share": '<path d="M12 3.5v11M8 7.3l4-3.8 4 3.8"/><path d="M8.5 10.5H6.8a1.8 1.8 0 0 0-1.8 1.8v6.4a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-6.4a1.8 1.8 0 0 0-1.8-1.8h-1.7"/>',
    "store": '<path d="M4 9.5 5.4 4.5h13.2L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 11.7V20h13v-8.3M10 20v-4.5h4V20"/>',
    "crescent": f'<path d="M14.6 4.4a7.8 7.8 0 1 0 5 12.7 6.2 6.2 0 1 1-5-12.7z" {F}/>',
    "gift": '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8c-1.5-3.5-5.5-3.6-5.5-1.4C6.5 8 9 8 12 8zm0 0c1.5-3.5 5.5-3.6 5.5-1.4C17.5 8 15 8 12 8z"/>',
}

def glyph(inner):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><g {STROKE}>{inner}</g></svg>\n'

# ---------- Farbige Kategorie-Abzeichen & Nadeln ----------
CATS = {
    "reines-gold": dict(a="#FBE08A", b="#D9A21C", edge="#9C6B05", fg="#5B3A00", glyph=None),
    "halal-hafen": dict(a="#34D399", b="#0B8A57", edge="#06623D", fg="#FFFFFF", glyph="restaurant"),
    "gruene-oase": dict(a="#4FE0DA", b="#0E9AA7", edge="#076B74", fg="#FFFFFF", glyph="leaf"),
    "supermarkt": dict(a="#B78BFA", b="#7442C8", edge="#4F2A92", fg="#FFFFFF", glyph="basket"),
}
SHIELD = "M48 9 79 20.5v23.6c0 19.4-12.8 34.6-31 42.4C29.8 78.7 17 63.5 17 44.1V20.5z"
CRESCENT = "M53.5 30.4a15.4 15.4 0 1 0 9.8 25 12.2 12.2 0 1 1-9.8-25z"

def defs(k, c):
    return (f'<defs><linearGradient id="g-{k}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{c["a"]}"/><stop offset="1" stop-color="{c["b"]}"/></linearGradient>'
            f'<linearGradient id="h-{k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/>'
            f'<stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>')

def white_glyph(name, color, x, y, size):
    s = size / 24
    inner = CUISINE[name].replace("currentColor", color)
    return f'<g transform="translate({x} {y}) scale({s:.4f})" fill="none" stroke="{color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">{inner}</g>'

def badge(k, c):
    if k == "reines-gold":
        body = (f'<path d="{SHIELD}" fill="url(#g-{k})" stroke="{c["edge"]}" stroke-width="2.5" stroke-linejoin="round"/>'
                f'<path d="{SHIELD}" fill="url(#h-{k})" transform="translate(48 47.7) scale(.86) translate(-48 -47.7)"/>'
                f'<path d="{CRESCENT}" fill="#FFF8E1" stroke="{c["edge"]}" stroke-width="1.6" stroke-linejoin="round"/>'
                f'<path d="m66.5 30.5 1.6 3.5 3.8.4-2.9 2.6.8 3.8-3.3-1.9-3.3 1.9.8-3.8-2.9-2.6 3.8-.4z" fill="#FFF8E1"/>')
    else:
        body = (f'<circle cx="48" cy="48" r="40" fill="url(#g-{k})" stroke="{c["edge"]}" stroke-width="2.5"/>'
                f'<ellipse cx="48" cy="30" rx="30" ry="18" fill="url(#h-{k})"/>'
                + white_glyph(c["glyph"], c["fg"], 24, 24, 48))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">{defs(k, c)}{body}</svg>\n'

def marker(k, c):
    # Kartennadel: runder Kopf mit kleiner Spitze, weißer Rand, Schatten über CSS/Canvas
    head = "M48 6a34 34 0 0 1 12.6 65.6L48 88 35.4 71.6A34 34 0 0 1 48 6z"
    glyph_svg = (f'<path d="M48 19 64 25v12.2c0 10-6.6 17.8-16 21.8-9.4-4-16-11.8-16-21.8V25z" fill="#FFF8E1" stroke="{c["edge"]}" stroke-width="1.4"/>'
                 f'<path d="M50.8 28.6a8 8 0 1 0 5.1 13 6.3 6.3 0 1 1-5.1-13z" fill="{c["edge"]}"/>') if k == "reines-gold" \
        else white_glyph(c["glyph"], c["fg"], 30, 22, 36)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">{defs(k, c)}'
            f'<path d="{head}" fill="url(#g-{k})" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'
            f'<ellipse cx="48" cy="24" rx="22" ry="12" fill="url(#h-{k})"/>{glyph_svg}</svg>\n')

LOGO = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">'
        '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14805A"/><stop offset="1" stop-color="#0A3F2C"/></linearGradient>'
        '<linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE08A"/><stop offset="1" stop-color="#D9A21C"/></linearGradient></defs>'
        '<rect x="2" y="2" width="92" height="92" rx="22" fill="url(#bg)"/>'
        '<g transform="translate(48 48) scale(.78) translate(-48 -48)">'
        f'<path d="{SHIELD}" fill="url(#gd)" stroke="#9C6B05" stroke-width="2.5" stroke-linejoin="round"/>'
        f'<path d="{CRESCENT}" fill="#0F5132"/></g>'
        '<circle cx="70" cy="71" r="9" fill="#fff"/><path d="M70 64.6a5 5 0 0 1 5 5c0 3.6-5 7.6-5 7.6s-5-4-5-7.6a5 5 0 0 1 5-5z" fill="#0F5132"/>'
        '</svg>\n')

COMPASS_NEEDLE = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">'
                  '<path d="M12 2.5 15 12H9z" fill="#FF3B30"/><path d="M9 12h6l-3 9.5z" fill="#F2F2F7"/>'
                  '<circle cx="12" cy="12" r="1.5" fill="#1C1C1E"/></svg>\n')

def write(rel, text):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f:
        f.write(text)

for n, g in CUISINE.items(): write(f"cuisine/{n}.svg", glyph(g))
for n, g in UI.items(): write(f"ui/{n}.svg", glyph(g))
for k, c in CATS.items():
    write(f"category/{k}.svg", badge(k, c))
    write(f"markers/{k}.svg", marker(k, c))
write("logo.svg", LOGO)
write("ui/compass-needle.svg", COMPASS_NEEDLE)
print("cuisine", len(CUISINE), "ui", len(UI) + 1, "category", len(CATS), "markers", len(CATS))
