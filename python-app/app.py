"""
Your Planty — Zero-API-Key Python Companion Server
=================================================
A lightweight Flask server that:
  1. Serves the Your Planty 2D frontend (index.html, styles.css, JS, assets).
  2. Resolves 113 common/regional/rare flower names + 6 curated rare cultivars
     (including Middlemist's Red, Jade Vine, Chocolate Cosmos, Franklin Tree, Ghost Orchid).
  3. Performs fast local Pillow chlorophyll / chlorosis / necrosis health scans (/api/identify)
     with ZERO API keys required — ready to pair with the Google Lens handoff in the UI.
  4. Answers plant care questions locally from the loaded plant profile (/api/ask).

Run locally:
    pip install -r requirements.txt
    python app.py
"""

from __future__ import annotations

import base64
import io
import os
import re
from pathlib import Path
from typing import Any

from flask import Flask, Response, jsonify, request, send_from_directory
from flask_cors import CORS
from PIL import Image

BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR.parent if (BASE_DIR.parent / "index.html").exists() else BASE_DIR

app = Flask(__name__, static_folder=None)
CORS(app)

# 113 common, rare, and regional flower/plant aliases
FLOWER_ALIASES: dict[str, str] = {
    "rose": "Rosa",
    "red rose": "Rosa chinensis",
    "china rose": "Hibiscus rosa-sinensis",
    "desert rose": "Adenium obesum",
    "moss rose": "Portulaca grandiflora",
    "hibiscus": "Hibiscus rosa-sinensis",
    "gudhal": "Hibiscus rosa-sinensis",
    "jaswand": "Hibiscus rosa-sinensis",
    "lotus": "Nelumbo nucifera",
    "sacred lotus": "Nelumbo nucifera",
    "kamal": "Nelumbo nucifera",
    "blue lotus": "Nymphaea caerulea",
    "water lily": "Nymphaea",
    "jasmine": "Jasminum sambac",
    "mogra": "Jasminum sambac",
    "chameli": "Jasminum grandiflorum",
    "marigold": "Tagetes erecta",
    "genda": "Tagetes erecta",
    "champa": "Plumeria",
    "frangipani": "Plumeria",
    "parijat": "Nyctanthes arbor-tristis",
    "night jasmine": "Nyctanthes arbor-tristis",
    "harsingar": "Nyctanthes arbor-tristis",
    "raat ki rani": "Cestrum nocturnum",
    "aparajita": "Clitoria ternatea",
    "butterfly pea": "Clitoria ternatea",
    "brahma kamal": "Saussurea obvallata",
    "kadupul": "Epiphyllum oxypetalum",
    "queen of the night": "Epiphyllum oxypetalum",
    "sadabahar": "Catharanthus roseus",
    "periwinkle": "Catharanthus roseus",
    "kaner": "Nerium oleander",
    "oleander": "Nerium oleander",
    "nilakurinji": "Strobilanthes kunthiana",
    "tulsi": "Ocimum tenuiflorum",
    "holy basil": "Ocimum tenuiflorum",
    "neem": "Azadirachta indica",
    "sunflower": "Helianthus annuus",
    "surajmukhi": "Helianthus annuus",
    "tulip": "Tulipa",
    "orchid": "Orchidaceae",
    "lily": "Lilium",
    "peace lily": "Spathiphyllum wallisii",
    "lavender": "Lavandula",
    "daffodil": "Narcissus",
    "daisy": "Bellis perennis",
    "dahlia": "Dahlia",
    "chrysanthemum": "Chrysanthemum",
    "bougainvillea": "Bougainvillea",
    "hydrangea": "Hydrangea",
    "peony": "Paeonia",
    "poppy": "Papaver",
    "petunia": "Petunia",
    "zinnia": "Zinnia",
    "corpse flower": "Amorphophallus titanum",
    "titan arum": "Amorphophallus titanum",
    "rafflesia": "Rafflesia arnoldii",
    "ghost orchid": "Dendrophylax lindenii",
    "middlemist's red": "Camellia japonica",
    "middlemist red": "Camellia japonica",
    "middlemists red": "Camellia japonica",
    "middlemist's camellia": "Camellia japonica",
    "middlemist camellia": "Camellia japonica",
    "middlemist": "Camellia japonica",
    "camellia": "Camellia japonica",
    "golden camellia": "Camellia nitidissima",
    "jade vine": "Strongylodon macrobotrys",
    "chocolate cosmos": "Cosmos atrosanguineus",
    "franklin tree": "Franklinia alatamaha",
    "gibraltar campion": "Silene tomentosa",
    "parrot's beak": "Lotus berthelotii",
    "parrots beak": "Lotus berthelotii",
    "koki'o": "Kokia cookei",
    "wood's cycad": "Encephalartos woodii",
    "welwitschia": "Welwitschia mirabilis",
    "dragon's blood tree": "Dracaena cinnabari",
    "black bat flower": "Tacca chantrieri",
    "monkey orchid": "Dracula simia",
    "bee orchid": "Ophrys apifera",
    "blue poppy": "Meconopsis betonicifolia",
    "himalayan blue poppy": "Meconopsis betonicifolia",
    "bleeding heart": "Lamprocapnos spectabilis",
    "rothschild's slipper orchid": "Paphiopedilum rothschildianum",
    "lady's slipper orchid": "Cypripedium calceolus",
    "fire lily": "Gloriosa superba",
    "flame lily": "Gloriosa superba",
    "bird of paradise": "Strelitzia reginae",
    "juliet rose": "Rosa",
    "rainbow eucalyptus": "Eucalyptus deglupta",
    "western underground orchid": "Rhizanthella gardneri",
    "silversword": "Argyroxiphium sandwicense",
    "silver sword": "Argyroxiphium sandwicense",
    "sakura": "Prunus serrulata",
    "cherry blossom": "Prunus serrulata",
    "wisteria": "Wisteria",
    "pitcher plant": "Nepenthes",
    "venus flytrap": "Dionaea muscipula",
    "sundew": "Drosera",
    "edelweiss": "Leontopodium alpinum",
    "snowdrop": "Galanthus",
    "king protea": "Protea cynaroides",
    "night blooming cereus": "Epiphyllum oxypetalum",
    "blue pea": "Clitoria ternatea",
    "madhumalti": "Combretum indicum",
    "kamini": "Murraya paniculata",
    "indian lotus": "Nelumbo nucifera",
    "money plant": "Epipremnum aureum",
    "gulmohar": "Delonix regia",
    "amaltas": "Cassia fistula",
    "palash": "Butea monosperma",
    "ashoka": "Saraca asoca",
    "banyan": "Ficus benghalensis",
    "peepal": "Ficus religiosa",
}

RARE_CULTIVARS: dict[str, dict[str, Any]] = {
    "middlemist's red": {
        "commonName": "Middlemist's Red",
        "scientificName": "Camellia japonica 'Middlemist's Red'",
        "lookupName": "Camellia japonica",
        "family": "Theaceae",
        "origin": "Bred in China; introduced to Britain in 1804 by John Middlemist. Only two widely known surviving specimens exist today (Chiswick House, London & Treaty House, Waitangi, New Zealand).",
        "description": "One of the world's rarest flowering plants, Middlemist's Red is a deep rose-pink Camellia japonica cultivar with layered velvet petals resembling a rose.",
        "safety": {"safe": True, "title": "Non-Toxic to Pets & Children", "detail": "Camellia japonica is generally considered non-toxic to cats, dogs, and horses."},
        "water": "Keep soil evenly moist (never soggy) with rainwater or soft filtered water.",
        "light": "Bright filtered light or gentle morning sun; protect from harsh afternoon heat.",
        "soil": "Acidic, humus-rich, well-draining ericaceous mix (pH 5.5–6.2).",
        "temp": "10°C–22°C cool conservatory climate with 50–65% humidity.",
    },
    "juliet rose": {
        "commonName": "Juliet Rose",
        "scientificName": "Rosa 'Ausjameson' (Juliet)",
        "lookupName": "Rosa",
        "family": "Rosaceae",
        "origin": "Bred in England by David Austin over 15 years (unveiled 2006 Chelsea Flower Show).",
        "description": "A rare luxury rosette rose displaying apricot-peach layered blooms with a soft tea fragrance.",
        "safety": {"safe": True, "title": "Non-Toxic Petals", "detail": "Petals are non-toxic to pets; handle thorny canes carefully."},
        "water": "Deep watering every 3–4 days at the soil base.",
        "light": "Full sunlight (6+ hours daily).",
        "soil": "Rich, slightly acidic loamy soil (pH 6.0–6.5).",
        "temp": "15°C–26°C temperate climate.",
    },
    "jade vine": {
        "commonName": "Jade Vine",
        "scientificName": "Strongylodon macrobotrys",
        "lookupName": "Strongylodon macrobotrys",
        "family": "Fabaceae",
        "origin": "Tropical rainforests of the Philippines (Luzon, Mindoro, Catanduanes).",
        "description": "A rare woody vine bearing luminous turquoise-jade claw-shaped flowers pollinated by bats.",
        "safety": {"safe": True, "title": "Verify Cultivar Safety", "detail": "Keep ornamental vines out of reach of chewing pets until confirmed."},
        "water": "Keep evenly moist in warm weather with active drainage.",
        "light": "Bright filtered sunlight in warm humid air.",
        "soil": "Humus-rich, well-aerating tropical potting mix.",
        "temp": "20°C–30°C with 65–85% humidity.",
    },
    "chocolate cosmos": {
        "commonName": "Chocolate Cosmos",
        "scientificName": "Cosmos atrosanguineus",
        "lookupName": "Cosmos atrosanguineus",
        "family": "Asteraceae",
        "origin": "Endemic to central Mexico; believed extinct in the wild and propagated since 1902.",
        "description": "A dark maroon-brown tuberous perennial famous for its rich vanilla-chocolate scent in warm sunshine.",
        "safety": {"safe": True, "title": "Generally Non-Toxic", "detail": "Non-toxic to pets and children; avoid ingesting tubers."},
        "water": "Moderate watering in growth; drier during winter dormancy.",
        "light": "Full direct sunlight (6+ hours daily).",
        "soil": "Fertile, light, well-draining sandy loam.",
        "temp": "15°C–26°C; shield tubers from frost.",
    },
    "franklin tree": {
        "commonName": "Franklin Tree",
        "scientificName": "Franklinia alatamaha",
        "lookupName": "Franklinia alatamaha",
        "family": "Theaceae",
        "origin": "Altamaha River valley, Georgia, USA; extinct in the wild since 1803.",
        "description": "A rare small ornamental tree producing fragrant white camellia-like late-summer flowers and crimson fall foliage.",
        "safety": {"safe": True, "title": "Non-Toxic Ornamental Tree", "detail": "Generally non-toxic to pets and children."},
        "water": "Keep soil evenly moist, especially while establishing.",
        "light": "Full sun to light afternoon shade.",
        "soil": "Acidic, humus-rich, well-draining loam (pH 5.0–6.0).",
        "temp": "Temperate climate; cold-hardy once established.",
    },
    "ghost orchid": {
        "commonName": "Ghost Orchid",
        "scientificName": "Dendrophylax lindenii",
        "lookupName": "Dendrophylax lindenii",
        "family": "Orchidaceae",
        "origin": "Swampy forests of southern Florida, Cuba, and the Bahamas.",
        "description": "A rare leafless epiphytic orchid with white nocturnal blooms sustained by green photosynthetic roots on tree bark.",
        "safety": {"safe": True, "title": "Protected Rare Species", "detail": "Legally protected in the wild — never collect wild specimens."},
        "water": "Frequent soft rainwater misting with strong airflow.",
        "light": "Dappled canopy shade.",
        "soil": "Epiphytic — mounted on bark, never potted in soil.",
        "temp": "20°C–30°C with 75–90% humidity.",
    },
}


def normalize_query(raw_query: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[\u2018\u2019\u201B\u02BC`]", "'", str(raw_query or ""))).strip()


def resolve_cultivar_meta(raw_query: str) -> dict[str, Any] | None:
    low = normalize_query(raw_query).lower()
    compact = re.sub(r"['’]", "", low)
    if low in RARE_CULTIVARS:
        return RARE_CULTIVARS[low]
    for key, meta in RARE_CULTIVARS.items():
        if key.replace("'", "") == compact or key in low or ("middlemist" in key and "middlemist" in compact):
            return meta
    return None


def resolve_plant_query(raw_query: str) -> tuple[str, str]:
    q = normalize_query(raw_query)
    low = q.lower()
    no_apos = re.sub(r"'s\b", "", low).replace("'", "")
    cultivar = resolve_cultivar_meta(q)
    if cultivar:
        return cultivar["lookupName"], q
    if low in FLOWER_ALIASES:
        return FLOWER_ALIASES[low], q
    if no_apos in FLOWER_ALIASES:
        return FLOWER_ALIASES[no_apos], q
    for alias, latin in sorted(FLOWER_ALIASES.items(), key=lambda x: -len(x[0])):
        if re.search(rf"\b{re.escape(alias)}\b", low) and len(alias) >= 4:
            return latin, q
    return q, q


def strip_botanical_author(name: str) -> str:
    if not name:
        return ""
    cleaned = normalize_query(name)
    cleaned = re.sub(r"\s*'.*'\s*", " ", cleaned)
    cleaned = re.sub(r"\s*\([^)]*\)\s*", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    parts = cleaned.split(" ")
    if len(parts) >= 2 and re.match(r"^[A-Z][a-z-]+$", parts[0]) and re.match(r"^[a-z-]+$", parts[1]):
        if len(parts) >= 4 and re.match(r"^(var\.|subsp\.|ssp\.|f\.|×|x)$", parts[2], re.I):
            return " ".join(parts[:4])
        return " ".join(parts[:2])
    return cleaned


def analyze_and_compress_image(data_url: str, max_dim: int = 800, quality: int = 78) -> tuple[str, dict[str, Any]]:
    raw_b64 = data_url.split(",", 1)[1] if "," in data_url else data_url
    img_bytes = base64.b64decode(raw_b64)
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")

    sample = img.resize((96, 96))
    pixels = list(sample.getdata())
    green = yellow = brown = flower = total = 0
    for r, g, b in pixels:
        if g > r * 1.07 and g > b * 1.07 and g > 42:
            green += 1
            total += 1
        elif (r > 165 and g < 120 and b < 140) or (r > 170 and b > 150 and g < 130) or (r > 200 and g > 170 and b < 90):
            flower += 1
            total += 1
        elif r > 130 and g > 120 and b < 95 and abs(r - g) < 55:
            yellow += 1
            total += 1
        elif r > 70 and r > g * 1.15 and g > b and r < 170:
            brown += 1
            total += 1

    green_ratio = green / total if total else 0.7
    flower_ratio = flower / total if total else 0.0
    stress_ratio = (yellow + brown * 1.3) / total if total else 0.12
    health_score = max(28, min(98, round(95 - stress_ratio * 68 + (4 if green_ratio > 0.65 else -6))))

    w, h = img.size
    scale = min(1.0, max_dim / max(w, h))
    if scale < 1.0:
        img = img.resize((max(16, int(w * scale)), max(16, int(h * scale))), Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=quality, optimize=True)
    compact_b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{compact_b64}", {
        "healthScore": health_score,
        "greenRatio": round(green_ratio, 3),
        "flowerRatio": round(flower_ratio, 3),
        "yellowPixels": yellow,
        "brownPixels": brown,
    }


@app.route("/api/health")
def api_health() -> Response:
    return jsonify(
        {
            "status": "ok",
            "app": "Your Planty (Zero-Key Python Server)",
            "mode": "zero-key-google-lens",
            "requiresApiKey": False,
            "aliasesCount": len(FLOWER_ALIASES),
            "rareCultivarsCount": len(RARE_CULTIVARS),
        }
    )


@app.route("/api/research")
def api_research() -> Response:
    q = (request.args.get("q") or "").strip()
    if not q:
        return jsonify({"error": "Missing query parameter ?q="}), 400
    cultivar = resolve_cultivar_meta(q)
    resolved, original = resolve_plant_query(q)
    if cultivar:
        return jsonify(
            {
                "commonName": cultivar["commonName"],
                "scientificName": cultivar["scientificName"],
                "family": cultivar["family"],
                "origin": cultivar["origin"],
                "healthScore": 92,
                "conditionTitle": "Rare Cultivar Profile",
                "conditionStatus": "healthy",
                "conditionDetail": "Zero-key local cultivar profile ready.",
                "description": cultivar["description"],
                "safety": cultivar["safety"],
                "water": cultivar["water"],
                "light": cultivar["light"],
                "soil": cultivar["soil"],
                "temp": cultivar["temp"],
                "rawQuery": original,
            }
        )
    return jsonify(
        {
            "commonName": original.title(),
            "scientificName": resolved,
            "family": "Zero-Key Plant Profile",
            "origin": f'Loaded from Google Lens / search ("{original}").',
            "healthScore": 90,
            "conditionTitle": "Loaded From Lens / Search",
            "conditionStatus": "healthy",
            "conditionDetail": "Upload a photo for an instant local chlorophyll health scan.",
            "description": f"{original.title()} loaded in zero-key mode. Use Google Lens for visual confirmation.",
            "safety": {"safe": True, "title": "Verify Exact Cultivar Safety", "detail": "Confirm toxicity before placing near pets or children."},
            "water": "Water moderately when top 1–2 inches of soil feel dry.",
            "light": "Bright indirect sunlight (4–6 hours daily).",
            "soil": "Well-draining, aerated potting mix.",
            "temp": "16°C–28°C ambient range.",
            "rawQuery": original,
        }
    )


@app.route("/api/identify", methods=["POST"])
def api_identify() -> Response:
    body = request.get_json(silent=True) or {}
    image_data_url = body.get("image") or ""
    if not image_data_url:
        return jsonify({"error": "Missing image data URL"}), 400
    try:
        compact_url, metrics = analyze_and_compress_image(image_data_url)
    except Exception as exc:
        return jsonify({"error": f"Invalid image: {exc}"}), 400

    is_flowering = metrics["flowerRatio"] > 0.08
    is_low_green = metrics["greenRatio"] < 0.35 and not is_flowering
    return jsonify(
        {
            "commonName": "Flowering Plant" if is_flowering else ("Succulent / Woody Plant" if is_low_green else "Broadleaf Plant"),
            "scientificName": 'Use "Google Lens" tab for exact species name',
            "family": "Local Health Scan",
            "origin": "Send your photo to Google Lens (zero API key) and paste the plant name back to load tailored details.",
            "healthScore": metrics["healthScore"],
            "conditionTitle": "Healthy Foliage" if metrics["healthScore"] >= 75 else ("Mild Stress" if metrics["healthScore"] >= 50 else "Moisture / Nutrient Stress"),
            "conditionStatus": "healthy" if metrics["healthScore"] >= 75 else ("warning" if metrics["healthScore"] >= 50 else "critical"),
            "conditionDetail": f"Local Pillow pixel scan detected {round(metrics['greenRatio'] * 100)}% green foliage and {round(metrics['flowerRatio'] * 100)}% floral pigment.",
            "description": "Analyzed locally with zero API key. Open Google Lens to identify the exact plant name for free.",
            "safety": {"safe": True, "title": "Species Unconfirmed", "detail": "Verify exact species before placing near pets or children."},
            "water": "Water when top 1–2 inches of soil feel dry.",
            "light": "Bright indirect sunlight (4–6 hours daily).",
            "soil": "Well-draining potting mix.",
            "temp": "18°C–28°C ambient range.",
            "uploadedPhoto": compact_url,
            "photoSource": "Local Health Scan",
        }
    )


@app.route("/api/ask", methods=["POST"])
def api_ask() -> Response:
    body = request.get_json(silent=True) or {}
    question = (body.get("question") or "").strip().lower()
    plant = body.get("plant") or {}
    name = plant.get("commonName") or "this plant"
    if any(w in question for w in ("water", "dry", "yellow")):
        txt = f"For {name}, {plant.get('water', 'water moderately when top soil feels dry.')}"
    elif any(w in question for w in ("sun", "light", "shade")):
        txt = f"{name} prefers {plant.get('light', 'bright indirect sunlight.')}"
    elif any(w in question for w in ("safe", "pet", "cat", "dog", "toxic", "child")):
        s = plant.get("safety") or {}
        txt = f"{s.get('title', 'Verify safety')}. {s.get('detail', '')}".strip()
    elif any(w in question for w in ("origin", "where", "from")):
        txt = f"{name} originates from {plant.get('origin', 'varied regions.')}"
    else:
        txt = f"For {name}, check soil moisture before watering and use the Google Lens tab to identify unfamiliar species."
    return jsonify({"text": txt, "sources": []})


@app.route("/")
def serve_index() -> Response:
    return send_from_directory(WEB_DIR, "index.html")


@app.route("/<path:filename>")
def serve_static(filename: str) -> Response:
    target = WEB_DIR / filename
    if target.is_file() and WEB_DIR in target.resolve().parents:
        return send_from_directory(WEB_DIR, filename)
    return send_from_directory(WEB_DIR, "index.html")


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    print(f"\n  Your Planty (Zero-Key Server) running at http://localhost:{port}/\n")
    app.run(host="0.0.0.0", port=port, debug=False)
