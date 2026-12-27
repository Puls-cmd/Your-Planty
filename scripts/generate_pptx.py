"""Generate Your-Planty-Presentation.pptx (15-slide widescreen 16:9 PowerPoint deck).

Covers every aspect of Your Planty: problem, UI tour with real screenshots,
dual recognition (Gemini Vision + zero-key Google Lens), live multi-source
search engine, 8-tier photo waterfall, rare/regional flower accuracy fixes,
care/safety/health scan, 42-language Talking AI, who benefits & real-world
impact, full-stack architecture & privacy, verified metrics, comparison, and
roadmap.
"""

from __future__ import annotations

from pathlib import Path
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "Your-Planty-Presentation.pptx"

# Brand Palette (Your Planty warm obsidian / amber / vital green)
BG_DEEP = RGBColor(0x12, 0x0A, 0x07)
SURFACE = RGBColor(0x1C, 0x11, 0x0D)
CARD = RGBColor(0x24, 0x15, 0x0F)
CARD_GREEN = RGBColor(0x1A, 0x24, 0x14)
CARD_AMBER = RGBColor(0x2C, 0x19, 0x10)
BORDER = RGBColor(0x4A, 0x2C, 0x1F)
AMBER = RGBColor(0xFF, 0x9F, 0x2E)
GOLD = RGBColor(0xFF, 0xD1, 0x66)
CORAL = RGBColor(0xFF, 0x5E, 0x3A)
GREEN = RGBColor(0x8B, 0xE0, 0x4E)
TEXT = RGBColor(0xFF, 0xF4, 0xE8)
MUTED = RGBColor(0xC8, 0xA8, 0x92)
DIM = RGBColor(0x9E, 0x7D, 0x67)
DARK_TXT = RGBColor(0x16, 0x0C, 0x07)

FONT = "Calibri"
TOTAL_SLIDES = 15

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]


def set_bg(slide, color=BG_DEEP):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, x, y, w, h, fill=CARD, border=BORDER, radius=True, line_pt=1.0):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE
    sh = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    if border is not None:
        sh.line.color.rgb = border
        sh.line.width = Pt(line_pt)
    else:
        sh.line.fill.background()
    if radius and sh.adjustments:
        sh.adjustments[0] = 0.04
    sh.shadow.inherit = False
    return sh


def add_text(
    slide,
    x,
    y,
    w,
    h,
    text,
    size=14,
    color=TEXT,
    bold=False,
    italic=False,
    align=PP_ALIGN.LEFT,
    valign=MSO_ANCHOR.TOP,
    font_name=FONT,
):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    tf.vertical_anchor = valign
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.name = font_name
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.bold = bold
    run.font.italic = italic
    return tb


def add_bullets(slide, x, y, w, h, items, size=12.5, color=MUTED, lead_color=TEXT, space_after=8):
    """items: list of (bold_prefix, rest_text) tuples or plain strings."""
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        dot = p.add_run()
        dot.text = "●  "
        dot.font.name = FONT
        dot.font.size = Pt(max(9, size - 2.5))
        dot.font.color.rgb = AMBER
        if isinstance(item, tuple):
            r1 = p.add_run()
            r1.text = item[0] + " "
            r1.font.name = FONT
            r1.font.size = Pt(size)
            r1.font.bold = True
            r1.font.color.rgb = lead_color
            r2 = p.add_run()
            r2.text = item[1]
            r2.font.name = FONT
            r2.font.size = Pt(size)
            r2.font.color.rgb = color
        else:
            r = p.add_run()
            r.text = item
            r.font.name = FONT
            r.font.size = Pt(size)
            r.font.color.rgb = color
    return tb


def add_pill(slide, x, y, w, h, label, bg=CARD, border=BORDER, color=GOLD, size=10.5):
    sh = add_rect(slide, x, y, w, h, fill=bg, border=border, radius=True, line_pt=1.0)
    if sh.adjustments:
        sh.adjustments[0] = 0.45
    tf = sh.text_frame
    tf.word_wrap = False
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = Inches(0.06)
    tf.margin_right = Inches(0.06)
    tf.margin_top = Inches(0)
    tf.margin_bottom = Inches(0)
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = label
    r.font.name = FONT
    r.font.size = Pt(size)
    r.font.bold = True
    r.font.color.rgb = color
    return sh


def add_image_fit(slide, img_path: Path, x, y, max_w, max_h, frame=True, caption=None):
    pad = 0.08 if frame else 0.0
    cap_h = 0.30 if caption else 0.0
    if frame:
        add_rect(slide, x, y, max_w, max_h, fill=SURFACE, border=BORDER, radius=True, line_pt=1.0)
    avail_w = max_w - 2 * pad
    avail_h = max_h - 2 * pad - cap_h
    with Image.open(img_path) as im:
        iw, ih = im.size
    scale = min(avail_w / iw, avail_h / ih)
    dw = iw * scale
    dh = ih * scale
    dx = x + pad + (avail_w - dw) / 2
    dy = y + pad + (avail_h - dh) / 2
    slide.shapes.add_picture(str(img_path), Inches(dx), Inches(dy), Inches(dw), Inches(dh))
    if caption:
        add_text(slide, x + 0.08, y + max_h - 0.30, max_w - 0.16, 0.24, caption, size=9.5, color=DIM, align=PP_ALIGN.CENTER)


def add_notes(slide, text: str):
    notes_slide = slide.notes_slide
    notes_slide.notes_text_frame.text = text


def add_header(slide, eyebrow: str, title: str, num: int):
    set_bg(slide, BG_DEEP)
    # Top accent bar
    add_rect(slide, 0, 0, 13.333, 0.07, fill=AMBER, border=None, radius=False)
    # Eyebrow & title
    add_text(slide, 0.65, 0.32, 11.2, 0.28, eyebrow.upper(), size=10.5, color=AMBER, bold=True)
    add_text(slide, 0.65, 0.58, 12.0, 0.58, title, size=27, color=TEXT, bold=True)
    # Thin divider
    add_rect(slide, 0.65, 1.24, 12.03, 0.015, fill=BORDER, border=None, radius=False)
    # Footer
    add_rect(slide, 0.65, 6.96, 12.03, 0.012, fill=BORDER, border=None, radius=False)
    add_text(slide, 0.65, 7.04, 8.5, 0.28, "Your Planty  ·  github.com/Puls-cmd/Your-Planty  ·  puls-cmd.github.io/Your-Planty", size=9.5, color=DIM)
    add_text(slide, 11.2, 7.04, 1.48, 0.28, f"{num:02d} / {TOTAL_SLIDES:02d}", size=9.5, color=GOLD, bold=True, align=PP_ALIGN.RIGHT)


def add_card_title(slide, x, y, w, h, title, body, fill=CARD, border=BORDER, title_color=GOLD, title_size=14, body_size=11.8):
    add_rect(slide, x, y, w, h, fill=fill, border=border, radius=True)
    add_text(slide, x + 0.22, y + 0.18, w - 0.44, 0.34, title, size=title_size, color=title_color, bold=True)
    add_text(slide, x + 0.22, y + 0.56, w - 0.44, h - 0.72, body, size=body_size, color=MUTED)


# =====================================================================
# SLIDE 1 — TITLE SLIDE
# =====================================================================
s1 = prs.slides.add_slide(BLANK)
set_bg(s1, BG_DEEP)
add_rect(s1, 0, 0, 13.333, 0.10, fill=AMBER, border=None, radius=False)
add_rect(s1, 0.55, 0.55, 12.23, 6.40, fill=SURFACE, border=BORDER, radius=True, line_pt=1.5)

# Decorative subtle right panel showing real app overview screenshot
add_image_fit(
    s1,
    ROOT / "screenshots" / "home-overview.png",
    7.65,
    1.15,
    4.65,
    4.75,
    frame=True,
    caption="Live app: Red Rose Hero Card & Plant Scanner",
)

# Logo + Title
add_rect(s1, 1.05, 1.18, 1.15, 1.15, fill=BG_DEEP, border=AMBER, radius=True, line_pt=2.0)
s1.shapes.add_picture(str(ROOT / "icon-192.png"), Inches(1.13), Inches(1.26), Inches(0.99), Inches(0.99))
add_text(s1, 2.40, 1.24, 4.9, 0.30, "PROJECT PRESENTATION  ·  COMPLETE OVERVIEW", size=10.5, color=AMBER, bold=True)
add_text(s1, 2.40, 1.56, 4.9, 0.78, "Your Planty", size=44, color=TEXT, bold=True)

add_text(
    s1,
    1.05,
    2.62,
    6.20,
    1.25,
    "Fast 2D Plant Identification, Real-World Photography, Health Diagnosis, "
    "Pet & Child Safety Alerts, Live Botanical Research, and a 42-Language Talking AI — "
    "built for everyone, including low-budget Android phones.",
    size=15.5,
    color=MUTED,
)

add_pill(s1, 1.05, 4.25, 2.00, 0.42, "3.99 MB Android APK", bg=CARD_GREEN, border=GREEN, color=GREEN)
add_pill(s1, 3.18, 4.25, 1.75, 0.42, "Web App & PWA", bg=CARD_AMBER, border=AMBER, color=GOLD)
add_pill(s1, 5.06, 4.25, 2.15, 0.42, "Python Flask Server", bg=CARD, border=BORDER, color=GOLD)
add_pill(s1, 1.05, 4.82, 2.25, 0.42, "42 Spoken Languages", bg=CARD, border=BORDER, color=GOLD)
add_pill(s1, 3.43, 4.82, 2.40, 0.42, "Zero-Key Google Lens", bg=CARD_GREEN, border=GREEN, color=GREEN)

add_text(s1, 1.05, 5.88, 6.2, 0.32, "Created by Palash   ·   Open Source on GitHub", size=12, color=TEXT, bold=True)
add_text(s1, 1.05, 6.20, 6.2, 0.30, "https://puls-cmd.github.io/Your-Planty/", size=11, color=AMBER)

add_notes(
    s1,
    "Opening hook: Welcome judges and viewers. Your Planty is a lightweight, fast, open-source plant care "
    "and identification platform available as a web app, PWA, Python Flask server, and 3.99 MB Android APK. "
    "It combines real-time botanical research, verified plant photos, health diagnosis, safety alerts, "
    "and spoken guidance in 42 languages — designed specifically to run smoothly even on low-budget phones.",
)

# =====================================================================
# SLIDE 2 — AGENDA & WHAT THIS DECK COVERS
# =====================================================================
s2 = prs.slides.add_slide(BLANK)
add_header(s2, "Overview", "What We Will Cover in This Presentation", 2)

agenda = [
    ("01  The Problem", "Why existing plant apps fail rare flowers, non-English speakers, families, and budget phones."),
    ("02  Product Tour", "Real screenshots of the home overview, solid top navigation bar, scanner, and Google Lens flow."),
    ("03  Vision & Live Search", "Dual scan stack (Gemini Vision + zero-key Google Lens), 8-tier photo waterfall, and live research engine."),
    ("04  Rare Species Accuracy", "How Middlemist's Red exposed 5 real API bugs — and how 113 aliases + Plantae filtering fixed them."),
    ("05  Safety & 42 Languages", "Pet/child toxicity warnings, tailored care plans, and native Android Talking AI in 42 world languages."),
    ("06  Impact, Tech & Roadmap", "Who benefits and how, full-stack architecture, privacy, verified metrics, and Play/App Store roadmap."),
]
for idx, (heading, desc) in enumerate(agenda):
    col = idx % 3
    row = idx // 3
    x = 0.65 + col * 4.10
    y = 1.62 + row * 2.40
    add_rect(s2, x, y, 3.83, 2.08, fill=CARD, border=AMBER if idx in (2, 5) else BORDER)
    add_rect(s2, x + 0.22, y + 0.22, 0.55, 0.08, fill=GREEN if idx == 4 else AMBER, border=None, radius=False)
    add_text(s2, x + 0.22, y + 0.44, 3.39, 0.40, heading, size=16.5, color=GOLD, bold=True)
    add_text(s2, x + 0.22, y + 0.92, 3.39, 0.95, desc, size=12.5, color=MUTED)

add_notes(
    s2,
    "Briefly walk through the 6 sections so judges know this pitch covers not only the UI and features, "
    "but also real engineering fixes, real-world social benefits, privacy, and next steps.",
)

# =====================================================================
# SLIDE 3 — THE PROBLEM
# =====================================================================
s3 = prs.slides.add_slide(BLANK)
add_header(s3, "01 · Problem Statement", "Four Real-World Gaps in Existing Plant Apps", 3)

probs = [
    (
        "Misidentified & Missing Rare Plants",
        "Rare cultivars like Middlemist's Red and regional Indian names (Gudhal, Mogra, Parijat, Aparajita) "
        "break naive lookup tools — producing 404s, broken images, or even wrong animal matches (like a snake "
        "returned for 'Jade Vine'!).",
        CORAL,
    ),
    (
        "Preventable Deaths & Safety Risks",
        "Beginners overwater or misplace plants in wrong sunlight, and families often don't realize common "
        "houseplants like Peace Lily, Monstera, or Oleander can be toxic to curious cats, dogs, and toddlers.",
        AMBER,
    ),
    (
        "Language & Literacy Barriers",
        "Most botanical apps are English-only text walls. Millions of home gardeners, elders, and local "
        "growers need clear spoken answers in Hindi, Bengali, Tamil, Marathi, Spanish, Arabic, and more.",
        GOLD,
    ),
    (
        "Heavy, Laggy & Paywalled Apps",
        "Bloated 3D viewers, heavy blur shaders, and steep monthly paywalls cause lag or crashes on "
        "low-budget Android phones and lock out users who just want fast, accurate plant care help.",
        CORAL,
    ),
]
for idx, (t, b, accent) in enumerate(probs):
    col = idx % 2
    row = idx // 2
    x = 0.65 + col * 6.18
    y = 1.62 + row * 2.48
    add_rect(s3, x, y, 5.85, 2.20, fill=CARD, border=BORDER)
    add_rect(s3, x, y, 0.12, 2.20, fill=accent, border=None, radius=False)
    add_text(s3, x + 0.34, y + 0.24, 5.25, 0.40, t, size=17, color=TEXT, bold=True)
    add_text(s3, x + 0.34, y + 0.72, 5.25, 1.30, b, size=13, color=MUTED)

add_notes(
    s3,
    "Every gap listed here directly motivated a feature in Your Planty: our 113 aliases + rare cultivar engine, "
    "SAFE/CAUTION pet toxicity banners, 42-language Talking AI, and pure 2D lightweight architecture.",
)

# =====================================================================
# SLIDE 4 — SOLUTION OVERVIEW (HOME SCREEN)
# =====================================================================
s4 = prs.slides.add_slide(BLANK)
add_header(s4, "02 · Product Tour", "Your Planty — Clean, Aesthetic & Built for Instant Answers", 4)

add_image_fit(
    s4,
    ROOT / "screenshots" / "home-overview.png",
    0.65,
    1.55,
    7.45,
    4.95,
    frame=True,
    caption="Real Desktop Screenshot: Plant Scanner, Instant Specimens, Red Rose Hero Card & 4 Tabs",
)

add_rect(s4, 8.35, 1.55, 4.33, 4.95, fill=CARD, border=BORDER)
add_text(s4, 8.60, 1.78, 3.85, 0.36, "Designed for Clarity & Speed", size=17, color=GOLD, bold=True)
add_bullets(
    s4,
    8.60,
    2.28,
    3.85,
    3.95,
    [
        ("Pure 2D High-Contrast UI:", "Solid warm obsidian & amber cards with zero WebGL lag and zero GPU blur."),
        ("Real Plant Photography:", "Hero card displays authentic species photos fetched live from verified sources."),
        ("Health Score Ring:", "Instant 0–100% vitality ring with status pill (Healthy / Warning / Critical)."),
        ("4 Focused Tabs:", "Overview, Care, Google (in-app results), and Talking AI — nothing cluttered."),
        ("Bottom Action Dock:", "One-tap thumb navigation on phones: Scan, Camera, Ask AI, Details."),
    ],
    size=12.2,
    space_after=11,
)

add_notes(
    s4,
    "Point out that this is a real screenshot from the deployed app — not a mockup. "
    "We intentionally removed heavy 3D/Three.js rendering after testing for low-budget phone smoothness.",
)

# =====================================================================
# SLIDE 5 — TOP NAVIGATION BAR & EVERY CONTROL
# =====================================================================
s5 = prs.slides.add_slide(BLANK)
add_header(s5, "02 · Product Tour", "Solid Fixed Top Bar — Every Core Control in One Glance", 5)

add_image_fit(
    s5,
    ROOT / "screenshots" / "top-navigation-bar.png",
    0.65,
    1.62,
    12.03,
    1.45,
    frame=True,
    caption="Actual Screenshot of the Solid Fixed Top Navigation Bar (Zero Glassy Blur Overhead)",
)

controls = [
    ("Brand & Custom Logo", "Original watermark-free sprout emblem paired with Sora / Inter / IBM Plex Mono typography."),
    ("Search & In-App Google", "Type any common, scientific, rare, or regional plant name — results stay right inside the app."),
    ("Live Net / Offline Badge", "Shows real-time internet status so users know when live botanical research is active."),
    ("Install App (PWA)", "Prompts instant home-screen install in browsers (automatically hidden inside Android APK)."),
    ("42-Language Switcher", "Translates displayed care info and switches voice recognition + speech output language live."),
    ("Voice Toggle & Settings", "Mute/unmute spoken AI anytime; Settings stores optional Gemini / CSE keys privately on device."),
]
for idx, (t, b) in enumerate(controls):
    col = idx % 3
    row = idx // 3
    x = 0.65 + col * 4.10
    y = 3.38 + row * 1.68
    add_card_title(s5, x, y, 3.83, 1.45, t, b, title_size=13.5, body_size=11.4)

add_notes(
    s5,
    "Highlight user preferences honored here: solid fixed top bar (not glassy/blurry), centered controls, "
    "clean typography, zero unnecessary emojis, and a custom watermark-free sprout logo.",
)

# =====================================================================
# SLIDE 6 — DUAL RECOGNITION (AI VISION + ZERO-KEY GOOGLE LENS)
# =====================================================================
s6 = prs.slides.add_slide(BLANK)
add_header(s6, "03 · Plant Recognition", "Two Ways to Identify Any Plant — With or Without an API Key", 6)

add_image_fit(
    s6,
    ROOT / "screenshots" / "plant-scanner-sidebar.png",
    0.65,
    1.52,
    3.60,
    5.15,
    frame=True,
    caption="Plant Scanner Sidebar & Real Gallery",
)
add_image_fit(
    s6,
    ROOT / "screenshots" / "google-lens-modal.png",
    4.45,
    1.52,
    4.65,
    3.00,
    frame=True,
    caption="Zero-Key Google Lens Modal + Return Lookup",
)

# Three comparison strips right side + bottom center
add_card_title(
    s6,
    9.30,
    1.52,
    3.38,
    1.56,
    "1. Gemini Vision (Primary)",
    "Supports new AQ. auth keys & legacy AIza keys via x-goog-api-key header, plus optional OpenRouter/Grok. Returns species name, health diagnosis & care JSON.",
    fill=CARD_AMBER,
    border=AMBER,
    title_color=GOLD,
    title_size=13,
    body_size=10.8,
)
add_card_title(
    s6,
    9.30,
    3.24,
    3.38,
    1.56,
    "2. Zero-Key Google Lens",
    "Native Android Share Sheet (Capacitor Share + Filesystem) sends photos straight to Google Lens. Paste the name back inside Your Planty for the full care report.",
    fill=CARD_GREEN,
    border=GREEN,
    title_color=GREEN,
    title_size=13,
    body_size=10.8,
)
add_card_title(
    s6,
    9.30,
    4.96,
    3.38,
    1.71,
    "3. Offline Chlorophyll Scan",
    "Instant 96x96 Canvas/Pillow scan measures green chlorophyll, yellow chlorosis, brown necrosis & flower pigment in ~15 ms — works with zero internet or keys.",
    fill=CARD,
    border=BORDER,
    title_color=GOLD,
    title_size=13,
    body_size=10.8,
)
add_card_title(
    s6,
    4.45,
    4.68,
    4.65,
    1.99,
    "Auto-Compressed for Mobile Speed",
    "Every uploaded or camera-captured photo is automatically resized to max 800 px JPEG (~60–140 KB) before leaving the phone — eliminating slow timeouts, HTTP 413 errors, and wasted mobile data. Also parses <think> blocks and markdown fences robustly.",
    fill=CARD,
    border=BORDER,
    title_color=AMBER,
    title_size=13,
    body_size=11.0,
)

add_notes(
    s6,
    "Important honesty point for judges: Google blocks iframe embedding of lens.google.com and offers no free "
    "no-key Lens API. Instead of scraping or bypassing CAPTCHAs, Your Planty uses the official native Android "
    "Share Sheet handoff plus an instant paste-back loader inside the modal — zero API key required!",
)

# =====================================================================
# SLIDE 7 — LIVE MULTI-SOURCE SEARCH ENGINE ARCHITECTURE
# =====================================================================
s7 = prs.slides.add_slide(BLANK)
add_header(s7, "03 · Search Engine", "Real-Time Multi-Source Botanical Research — Shown In-App", 7)

# Native vector flow diagram
def flow_box(x, y, w, h, heading, lines, fill=CARD, border=BORDER, hcolor=GOLD):
    add_rect(s7, x, y, w, h, fill=fill, border=border, radius=True, line_pt=1.5)
    add_text(s7, x + 0.14, y + 0.14, w - 0.28, 0.30, heading, size=11.5, color=hcolor, bold=True, align=PP_ALIGN.CENTER)
    add_text(s7, x + 0.14, y + 0.48, w - 0.28, h - 0.56, lines, size=10.5, color=MUTED, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)


def arrow_right(x, y, w=0.38):
    sh = s7.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(x), Inches(y), Inches(w), Inches(0.24))
    sh.fill.solid()
    sh.fill.fore_color.rgb = AMBER
    sh.line.fill.background()


flow_box(0.65, 2.58, 2.05, 1.55, "USER QUERY", "Typed name, voice\ncommand, or photo\n\nNormalized quotes", fill=CARD_AMBER, border=AMBER, hcolor=GOLD)
arrow_right(2.77, 3.24, 0.36)

flow_box(3.20, 2.38, 2.25, 1.95, "RESOLVER ENGINE", "113 flower & regional\naliases\n\n6 rare cultivar records\n\nCultivar quote stripper", fill=CARD_GREEN, border=GREEN, hcolor=GREEN)
arrow_right(5.52, 2.15, 0.36)
arrow_right(5.52, 3.24, 0.36)
arrow_right(5.52, 4.33, 0.36)

flow_box(5.95, 1.62, 3.45, 1.25, "GOOGLE GROUNDING & CSE", "Gemini tools:[{google_search:{}}]\ngroundingSupports -> real snippets\nOptional Custom Search JSON API (web + image)", fill=CARD_AMBER, border=GOLD, hcolor=GOLD)
flow_box(5.95, 3.02, 3.45, 1.25, "WIKIPEDIA · WIKIDATA · COMMONS", "Botanical-text filter rejects movies/cars\nFuzzy search fallback when REST returns 404\nStaggered loads prevent HTTP 429", fill=CARD, border=AMBER, hcolor=AMBER)
flow_box(5.95, 4.42, 3.45, 1.25, "GBIF · INATURALIST · OPENALEX", "Full-text vernacular search (highertaxonKey=6)\nStrict iconic_taxon_name == 'Plantae' filter\nWild sightings + peer-reviewed papers", fill=CARD_GREEN, border=GREEN, hcolor=GREEN)

arrow_right(9.47, 2.15, 0.36)
arrow_right(9.47, 3.24, 0.36)
arrow_right(9.47, 4.33, 0.36)

flow_box(9.90, 2.28, 2.78, 2.15, "IN-APP RESULTS", "Overview Google Card\n+ Full 'Google' Tab\n\nIn-app Photo Lightbox\n\nGBIF/iNat stats & DOIs\n\nLive RAG -> Talking AI", fill=CARD, border=AMBER, hcolor=GOLD)

# Bottom honesty & zero-key strip
add_rect(s7, 0.65, 5.98, 12.03, 0.72, fill=SURFACE, border=BORDER, radius=True)
add_text(
    s7,
    0.90,
    6.11,
    11.53,
    0.46,
    "100% Official APIs — Zero HTML Scraping  ·  Works with zero keys (Wikipedia / Wikidata / iNaturalist / GBIF / Commons / OpenAlex), "
    "and upgrades automatically to live Google Search Grounding when an AQ. or AIza Gemini key is added in Settings.",
    size=11.3,
    color=TEXT,
    align=PP_ALIGN.CENTER,
    valign=MSO_ANCHOR.MIDDLE,
)

add_notes(
    s7,
    "Walk left-to-right across the architecture: every search stays 100% in-app (window.open count in app.js is 0). "
    "When Gemini Google Search Grounding runs, we map groundingSupports directly to groundingChunks to show real "
    "snippets and webSearchQueries chips inside the app.",
)

# =====================================================================
# SLIDE 8 — 8-TIER REAL PLANT PHOTO WATERFALL
# =====================================================================
s8 = prs.slides.add_slide(BLANK)
add_header(s8, "03 · Visual Proof", "8-Tier Real Plant Photo Waterfall (Zero Broken Images)", 8)

add_text(
    s8,
    0.65,
    1.44,
    12.0,
    0.42,
    "Rare and endemic plants often lack a single photo source. Your Planty queries multiple botanical registries "
    "in parallel, scores candidates, strips maps/SVGs/diagrams, and cascades automatically on any image error:",
    size=12.8,
    color=MUTED,
)

tiers = [
    ("Tier 0", "Google Images (Custom Search API)", "Highest priority when CSE key + cx are set (direct image + HTTPS thumb).", 100, GOLD),
    ("Tier 1", "Wikipedia REST Summary", "Verified lead botanical photo thumbnail & original high-res URL.", 96, AMBER),
    ("Tier 2", "Wikipedia Fuzzy Search + PageImages", "Catches spelling variations, synonyms & rare common names.", 90, AMBER),
    ("Tier 3", "iNaturalist Plantae Taxa API", "Vernacular names in 100+ languages — strictly filtered to Plantae.", 86, GREEN),
    ("Tier 4", "iNaturalist Wild Field Observations", "Community field photos even when taxon lacks a default photo.", 80, GREEN),
    ("Tier 5", "GBIF Occurrence Herbarium / Field", "400,000+ global plant species with verified occurrence images.", 72, CORAL),
    ("Tier 6", "Wikimedia Commons Bitmap Search", "Millions of rare botanical JPEGs/PNGs (skips maps & icons).", 64, MUTED),
    ("Tier 7", "In-App Lightbox & onerror Cascade", "Stale photo clears immediately; every fallback URL auto-retries.", 54, GREEN),
]

for idx, (tag, name, detail, pct, bar_color) in enumerate(tiers):
    y = 2.02 + idx * 0.58
    add_rect(s8, 0.65, y, 12.03, 0.48, fill=CARD, border=BORDER, radius=True)
    add_pill(s8, 0.78, y + 0.08, 0.90, 0.32, tag, bg=BG_DEEP, border=bar_color, color=bar_color, size=9.5)
    add_text(s8, 1.82, y + 0.10, 3.35, 0.28, name, size=11.5, color=TEXT, bold=True)
    add_text(s8, 5.20, y + 0.10, 4.95, 0.28, detail, size=10.2, color=MUTED)
    # Priority bar
    bar_bg_x = 10.30
    bar_bg_w = 2.15
    add_rect(s8, bar_bg_x, y + 0.16, bar_bg_w, 0.16, fill=BG_DEEP, border=None, radius=True)
    add_rect(s8, bar_bg_x, y + 0.16, bar_bg_w * (pct / 100.0), 0.16, fill=bar_color, border=None, radius=True)

add_notes(
    s8,
    "Judges often test rare plants to break student apps. This cascading waterfall guarantees users get real "
    "photographs, clears stale photos immediately on every new query, and filters out distribution maps, SVGs, "
    "coats of arms, and herbarium labels where wild flower photos exist.",
)

# =====================================================================
# SLIDE 9 — RARE & REGIONAL ACCURACY CASE STUDY
# =====================================================================
s9 = prs.slides.add_slide(BLANK)
add_header(s9, "04 · Accuracy Engineering", "Case Study: Fixing Rare Cultivars Like Middlemist's Red", 9)

add_rect(s9, 0.65, 1.56, 5.75, 3.35, fill=CARD_AMBER, border=AMBER)
add_text(s9, 0.92, 1.78, 5.20, 0.34, "Middlemist's Red — Live Fix", size=17, color=GOLD, bold=True)
add_bullets(
    s9,
    0.92,
    2.24,
    5.20,
    2.45,
    [
        ("Rarity:", "One of Earth's rarest flowering plants — only 2 widely known surviving specimens (Chiswick House, London & Waitangi, New Zealand)."),
        ("Why It Broke:", "No standalone binomial Wikipedia article (HTTP 404), GBIF returned KINGDOM: Plantae, iNaturalist returned empty."),
        ("Now Shows:", "Middlemist's Red — Camellia japonica 'Middlemist's Red' (Theaceae), origin, acidic soil mix (pH 5.5–6.2), pet safety & real camellia photos with zero API key!"),
    ],
    size=12.0,
    space_after=10,
)

add_rect(s9, 6.68, 1.56, 6.00, 3.35, fill=CARD, border=BORDER)
add_text(s9, 6.95, 1.78, 5.45, 0.34, "5 Systemic Bugs Caught & Eliminated", size=17, color=GREEN, bold=True)
add_bullets(
    s9,
    6.95,
    2.24,
    5.45,
    2.50,
    [
        ("1. Curly Apostrophes:", "Phone keyboards type ’ instead of ' — normalized automatically."),
        ("2. Cultivar Stripping:", "Regex strips 'Middlemist's Red' cleanly to Camellia japonica."),
        ("3. GBIF Vernacular Search:", "Added /species/search?highertaxonKey=6 for common names."),
        ("4. Animal False Hits:", "Filtered out Oriental Whipsnake returned by iNat for 'Jade Vine'!"),
        ("5. Wikimedia HTTP 429:", "Staggered startup demo tiles (2 at a time, 320 ms pause)."),
    ],
    size=11.8,
    space_after=9,
)

# Chips showcase
add_text(s9, 0.65, 5.14, 12.0, 0.28, "SAMPLE RARE, GLOBAL & REGIONAL FLOWERS SUPPORTED OUT OF THE BOX (113 ALIASES + 6 CULTIVARS):", size=10, color=AMBER, bold=True)
chips = [
    "Middlemist's Red → Camellia japonica",
    "Jade Vine → Strongylodon macrobotrys",
    "Chocolate Cosmos → Cosmos atrosanguineus",
    "Franklin Tree → Franklinia alatamaha",
    "Ghost Orchid → Dendrophylax lindenii",
    "Kadupul → Epiphyllum oxypetalum",
    "Gudhal → Hibiscus rosa-sinensis",
    "Mogra → Jasminum sambac",
    "Parijat → Nyctanthes arbor-tristis",
    "Aparajita → Clitoria ternatea",
    "Brahma Kamal → Saussurea obvallata",
    "Palash → Butea monosperma",
]
for idx, label in enumerate(chips):
    col = idx % 4
    row = idx // 4
    add_pill(s9, 0.65 + col * 3.04, 5.48 + row * 0.44, 2.94, 0.34, label, bg=SURFACE, border=BORDER, color=TEXT, size=8.6)

add_notes(
    s9,
    "This slide proves real engineering rigor! We didn't just hardcode a single word — we ran live API "
    "diagnostics across Wikipedia, GBIF, and iNaturalist, discovered the snake leak on Jade Vine and HTTP 429 "
    "startup flooding, and locked down fixes with automated CI tests in python-check.yml.",
)

# =====================================================================
# SLIDE 10 — CARE GUIDE, HEALTH SCORE & SAFETY FIRST
# =====================================================================
s10 = prs.slides.add_slide(BLANK)
add_header(s10, "05 · Care & Safety", "Actionable Care Blueprints & Family Safety Protection", 10)

# Safety banner card
add_rect(s10, 0.65, 1.56, 12.03, 1.24, fill=CARD_GREEN, border=GREEN, line_pt=1.5)
add_pill(s10, 0.92, 1.94, 1.50, 0.44, "SAFE / CAUTION", bg=GREEN, border=GREEN, color=DARK_TXT, size=10.5)
add_text(s10, 2.62, 1.76, 9.75, 0.34, "Prominent Pet & Child Toxicity Alerts", size=17, color=TEXT, bold=True)
add_text(
    s10,
    2.62,
    2.14,
    9.75,
    0.50,
    "Every species surfaces a color-coded safety badge explaining exact risks — such as calcium oxalate crystals "
    "(Peace Lily, Monstera), saponins (Snake Plant), toxic sap (Aloe latex), thorns (Rose), or wild protection laws (Ghost Orchid).",
    size=12.0,
    color=MUTED,
)

care_cards = [
    ("Watering Schedule", "Exact cadence & method (root-zone soaking, bottom watering, aquatic depth, or cactus dry-down) to prevent root rot."),
    ("Sunlight Requirement", "Hours & intensity (full sun, dappled canopy, bright indirect, or shade) tailored to each plant's natural habitat."),
    ("Soil & Substrate Mix", "pH range & drainage mix (ericaceous acidic loam for Camellia, chunky aroid mix for Monstera, sandy grit for Aloe)."),
    ("Temperature & Humidity", "Ideal °C range and ambient moisture guidance — plus cool dormancy or misting instructions where needed."),
]
for idx, (t, b) in enumerate(care_cards):
    col = idx % 2
    row = idx // 2
    x = 0.65 + col * 6.18
    y = 3.06 + row * 1.48
    add_card_title(s10, x, y, 5.85, 1.28, t, b, title_color=GOLD, title_size=14.5, body_size=11.6)

add_rect(s10, 0.65, 6.06, 12.03, 0.66, fill=CARD, border=AMBER, radius=True)
add_text(
    s10,
    0.92,
    6.20,
    11.50,
    0.38,
    "PLUS:  4-Step Practical Nurture Checklist  ·  Chlorophyll / Yellowing / Browning Health Score (0–100%)  ·  Photo View Brightness & Contrast Sliders",
    size=11.8,
    color=GOLD,
    bold=True,
    align=PP_ALIGN.CENTER,
    valign=MSO_ANCHOR.MIDDLE,
)

add_notes(
    s10,
    "Care info isn't generic fluff — it directly prevents the #1 causes of houseplant death (overwatering, "
    "wrong light, poor drainage) and protects kids and pets from accidental poisoning.",
)

# =====================================================================
# SLIDE 11 — 42-LANGUAGE TALKING AI & LIVE RESEARCH
# =====================================================================
s11 = prs.slides.add_slide(BLANK)
add_header(s11, "05 · Accessibility & Voice", "42-Language Talking AI Grounded in Live Web Facts", 11)

voice_cols = [
    (
        "Speak & Listen Natively",
        "Inside Your-Planty.apk, native Android plugins (@capacitor-community/text-to-speech & speech-recognition) "
        "power crystal-clear voice input and output. In browsers, chunked Web Speech APIs handle long replies smoothly.",
        CARD_AMBER,
        AMBER,
    ),
    (
        "Live RAG Citations",
        "Before answering any question, Talking AI pulls fresh context from Wikipedia, OpenAlex, Google CSE & "
        "current plant metrics (conservation status, GBIF count, countries) and attaches clickable source links.",
        CARD_GREEN,
        GREEN,
    ),
    (
        "Instant Report Translation",
        "Switch language once — the full plant condition, origin, safety note, watering advice, and spoken "
        "diagnosis adapt into the selected language with caching for instant repeat playback.",
        CARD,
        BORDER,
    ),
]
for idx, (t, b, fill, brd) in enumerate(voice_cols):
    add_card_title(s11, 0.65 + idx * 4.10, 1.56, 3.83, 2.38, t, b, fill=fill, border=brd, title_color=GREEN if fill == CARD_GREEN else GOLD, title_size=15, body_size=11.8)

add_rect(s11, 0.65, 4.22, 12.03, 2.46, fill=SURFACE, border=BORDER, radius=True)
add_text(s11, 0.92, 4.44, 11.4, 0.32, "ALL 42 SUPPORTED WORLD LANGUAGES (INCLUDING 10+ INDIAN REGIONAL LANGUAGES):", size=10.5, color=AMBER, bold=True)

langs = [
    "English", "Hindi (हिन्दी)", "Bengali (বাংলা)", "Marathi (मराठी)", "Tamil (தமிழ்)", "Telugu (తెలుగు)",
    "Gujarati (ગુજરાતી)", "Kannada (ಕನ್ನಡ)", "Malayalam (മലയാളം)", "Punjabi (ਪੰਜਾਬੀ)", "Urdu (اردو)", "Spanish",
    "French", "German", "Japanese", "Chinese (Simplified)", "Chinese (Traditional)", "Arabic",
    "Portuguese", "Korean", "Russian", "Italian", "Turkish", "Vietnamese",
    "Thai", "Indonesian", "Malay", "Filipino", "Dutch", "Polish",
    "Ukrainian", "Swedish", "Norwegian", "Danish", "Finnish", "Czech",
    "Romanian", "Hungarian", "Greek", "Hebrew", "Persian", "Swahili",
]
for idx, lg in enumerate(langs):
    col = idx % 6
    row = idx // 6
    add_pill(s11, 0.92 + col * 1.94, 4.86 + row * 0.25, 1.86, 0.21, lg, bg=CARD, border=BORDER, color=TEXT, size=7.6)

add_notes(
    s11,
    "Ask judges to pick any language on stage! Show how the app translates the Red Rose or Middlemist's Red "
    "report and reads it aloud — making plant care genuinely accessible across India and worldwide.",
)

# =====================================================================
# SLIDE 12 — HOW IT BENEFITS OTHERS & REAL-WORLD IMPACT
# =====================================================================
s12 = prs.slides.add_slide(BLANK)
add_header(s12, "06 · Who Benefits", "How Your Planty Helps People & The Planet", 12)

audiences = [
    ("Home Gardeners & Beginners", "Turns guesswork into clear watering, sun, soil pH & pruning steps — keeping balcony, indoor, and terrace plants thriving longer.", AMBER),
    ("Pet Owners & Parents", "Flags toxic plants (Peace Lily, Monstera, Oleander, Aloe latex) immediately, helping prevent accidental household poisonings.", CORAL),
    ("Students & Researchers", "Delivers live GBIF taxonomy, wild iNaturalist sightings, conservation status & peer-reviewed OpenAlex paper links in one tab.", GOLD),
    ("Local-Language Communities", "Breaks the English barrier with 42-language spoken AI (incl. 10+ Indian languages) — ideal for elders, families & local growers.", GREEN),
    ("Low-Budget Phone Users", "3.99 MB APK, pure 2D UI, zero WebGL lag, and auto-compressed photo uploads make modern plant tech accessible without pricey phones.", AMBER),
    ("Conservation & Rare Flora", "Educates people about endangered species (Ghost Orchid, Franklin Tree, Middlemist's Red) and reminds users never to poach wild plants.", GREEN),
]
for idx, (t, b, clr) in enumerate(audiences):
    col = idx % 3
    row = idx // 3
    x = 0.65 + col * 4.10
    y = 1.60 + row * 2.15
    add_rect(s12, x, y, 3.83, 1.92, fill=CARD, border=BORDER)
    add_rect(s12, x, y, 3.83, 0.08, fill=clr, border=None, radius=False)
    add_text(s12, x + 0.22, y + 0.22, 3.39, 0.36, t, size=14.8, color=TEXT, bold=True)
    add_text(s12, x + 0.22, y + 0.66, 3.39, 1.08, b, size=11.8, color=MUTED)

add_rect(s12, 0.65, 6.00, 12.03, 0.72, fill=CARD_GREEN, border=GREEN, radius=True)
add_text(
    s12,
    0.90,
    6.12,
    11.53,
    0.48,
    "Core Mission:  Better plant survival  ·  Safer homes for kids & pets  ·  Inclusive access in 42 languages  ·  Free knowledge for every smartphone",
    size=13.0,
    color=GREEN,
    bold=True,
    align=PP_ALIGN.CENTER,
    valign=MSO_ANCHOR.MIDDLE,
)

add_notes(
    s12,
    "This is the heart of the 'Why It Matters' judging rubric: Your Planty isn't just a tech demo — "
    "it saves money and plants for households, protects children and pets, supports education with scholarly "
    "data, includes non-English speakers, runs on affordable phones, and promotes rare-plant conservation.",
)

# =====================================================================
# SLIDE 13 — FULL-STACK ARCHITECTURE & PRIVACY
# =====================================================================
s13 = prs.slides.add_slide(BLANK)
add_header(s13, "06 · Technical Architecture", "Full-Stack Engineering, Security & Privacy by Design", 13)

arch_cols = [
    (
        "Frontend Web App & PWA",
        [
            ("Zero Bundler Overhead:", "Plain HTML, CSS & modular JS (index.html, styles.css, app.js, plant-engine.js, i18n.js, voice-ai.js)."),
            ("Mobile-First 2D:", "Flat solid cards, single-column <= 960 px layout, zero GPU blur."),
            ("Service Worker:", "Network-first cache (your-planty-v18) delivers instant updates."),
            ("Client Compression:", "800 px JPEG canvas resize before AI requests."),
        ],
    ),
    (
        "Android APK (Capacitor 6)",
        [
            ("Always-Online Shell:", "Loads puls-cmd.github.io/Your-Planty/ so web fixes go live immediately."),
            ("Native Voice & Camera:", "Bundled TTS, Speech Recognition & camera permissions."),
            ("Native Photo Sharing:", "@capacitor/share + @capacitor/filesystem for Google Lens."),
            ("CORS Bypass:", "CapacitorHttp calls APIs natively without browser CORS blocks."),
        ],
    ),
    (
        "Python Flask Backend",
        [
            ("Companion Server:", "Zero-CORS python-app/app.py with ThreadPoolExecutor parallel lookups."),
            ("Pillow Health Scan:", "Server-side resize + chlorophyll/petal metrics."),
            ("REST Endpoints:", "/api/health, /api/research, /api/google-search, /api/identify, /api/ask."),
            ("Cloud Ready:", "Includes Dockerfile, Procfile, render.yaml & run-python.bat."),
        ],
    ),
]
for idx, (heading, bullets) in enumerate(arch_cols):
    x = 0.65 + idx * 4.10
    add_rect(s13, x, 1.56, 3.83, 3.92, fill=CARD, border=BORDER)
    add_text(s13, x + 0.22, 1.78, 3.39, 0.36, heading, size=15.0, color=GOLD, bold=True)
    add_bullets(s13, x + 0.22, 2.24, 3.39, 3.05, bullets, size=11.0, space_after=10)

# Privacy & Security strip
add_rect(s13, 0.65, 5.72, 12.03, 0.98, fill=CARD_AMBER, border=AMBER, radius=True)
add_text(s13, 0.92, 5.86, 11.45, 0.28, "PRIVACY, SECURITY & COMPLIANCE", size=10.5, color=AMBER, bold=True)
add_text(
    s13,
    0.92,
    6.16,
    11.45,
    0.42,
    "Zero hardcoded private API keys in public GitHub  ·  User keys stay privately in localStorage or gitignored .env  ·  "
    "SSRF-allowlisted /api/image-proxy  ·  Official APIs only (no scraping or CAPTCHA bypass)  ·  3 automated CI checks on every push.",
    size=11.2,
    color=TEXT,
)

add_notes(
    s13,
    "Highlight production-level discipline: secrets are never committed to public repos, image-proxy restricts "
    "hostnames against SSRF, and three GitHub Actions workflows verify Python tests, Pages deployment, and "
    "Android APK compilation automatically on every push.",
)

# =====================================================================
# SLIDE 14 — VERIFIED METRICS & COMPARISON
# =====================================================================
s14 = prs.slides.add_slide(BLANK)
add_header(s14, "06 · Metrics & Differentiation", "Verified Codebase Numbers & Why Your Planty Stands Out", 14)

kpis = [
    ("42", "World Languages", "Native APK voice + UI translation", GREEN),
    ("113", "Flower & Regional Aliases", "+ 6 curated rare cultivar profiles", AMBER),
    ("3.99 MB", "Android APK Size", "Built automatically via Capacitor 6 CI", GOLD),
    ("3 / 3", "CI Workflows Passing", "APK · Python tests · GitHub Pages", GREEN),
]
for idx, (num, label, desc, clr) in enumerate(kpis):
    x = 0.65 + idx * 3.04
    add_rect(s14, x, 1.54, 2.86, 1.46, fill=CARD, border=clr)
    add_text(s14, x + 0.20, 1.72, 2.46, 0.56, num, size=31, color=clr, bold=True, align=PP_ALIGN.CENTER)
    add_text(s14, x + 0.20, 2.30, 2.46, 0.26, label.upper(), size=9.2, color=TEXT, bold=True, align=PP_ALIGN.CENTER)
    add_text(s14, x + 0.16, 2.57, 2.54, 0.34, desc, size=9.5, color=DIM, align=PP_ALIGN.CENTER)

# Comparison table
rows = [
    ("Feature / Capability", "Your Planty", "Typical Commercial Plant App"),
    ("Cost & Zero-Key Scanning", "Free & open source · Google Lens (No Key)", "Strict paywall ($30–$60 / yr)"),
    ("Budget Phone Performance", "3.99 MB pure 2D · Zero WebGL / blur", "Heavy 50–120 MB apps that lag"),
    ("Rare & Regional Flowers", "113 aliases + rare cultivar metadata", "Often misses regional/cultivar names"),
    ("Multilingual Talking AI", "42 languages incl. 10+ Indian languages", "Mostly English-only text output"),
    ("Live Scholarly & Field Data", "GBIF + iNaturalist + OpenAlex DOIs", "Static copy-pasted care blurbs"),
    ("Privacy & Key Control", "Local-only keys · Zero forced account", "Mandatory signup & ad tracking"),
]
tbl_shape = s14.shapes.add_table(len(rows), 3, Inches(0.65), Inches(3.26), Inches(12.03), Inches(3.40))
tbl = tbl_shape.table
tbl.columns[0].width = Inches(3.35)
tbl.columns[1].width = Inches(4.53)
tbl.columns[2].width = Inches(4.15)

for r_idx, row_vals in enumerate(rows):
    for c_idx, val in enumerate(row_vals):
        cell = tbl.cell(r_idx, c_idx)
        cell.fill.solid()
        if r_idx == 0:
            cell.fill.fore_color.rgb = CARD_AMBER
        elif r_idx % 2 == 1:
            cell.fill.fore_color.rgb = SURFACE
        else:
            cell.fill.fore_color.rgb = CARD
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        cell.margin_left = Inches(0.14)
        cell.margin_right = Inches(0.12)
        p = cell.text_frame.paragraphs[0]
        p.alignment = PP_ALIGN.LEFT
        run = p.add_run()
        run.text = val
        run.font.name = FONT
        run.font.size = Pt(11.5 if r_idx > 0 else 12)
        run.font.bold = r_idx == 0 or c_idx == 0
        if r_idx == 0:
            run.font.color.rgb = GOLD
        elif c_idx == 1:
            run.font.color.rgb = GREEN
        elif c_idx == 2:
            run.font.color.rgb = MUTED
        else:
            run.font.color.rgb = TEXT

add_notes(
    s14,
    "Every metric on this slide is pulled straight from the verified repository (42 languages in i18n.js, "
    "113 aliases & 6 rare cultivars in plant-engine.js, 4,185,036 B = 3.99 MB APK in GitHub Releases, "
    "3/3 green GitHub Actions workflows).",
)

# =====================================================================
# SLIDE 15 — ROADMAP, LIVE LINKS & THANK YOU
# =====================================================================
s15 = prs.slides.add_slide(BLANK)
add_header(s15, "06 · Future & Closing", "Roadmap, Live Links & Thank You", 15)

add_rect(s15, 0.65, 1.56, 6.45, 3.65, fill=CARD, border=BORDER)
add_text(s15, 0.92, 1.78, 5.9, 0.34, "What's Next on the Roadmap", size=17, color=GOLD, bold=True)
add_bullets(
    s15,
    0.92,
    2.24,
    5.9,
    2.78,
    [
        ("Pl@ntNet Free Botanical Vision:", "Optional 500 IDs/day species-specialized camera API right inside the app with confidence bars."),
        ("Google Play Store Release:", "Privacy Policy page, signed release .aab targeting Android 16 (API 36), and 14-day closed testing with 12+ testers."),
        ("Apple App Store Release:", "Offline-bundled Capacitor iOS build packaged via macOS/Xcode CI for App Store Guideline 4.2 compliance."),
        ("Personal Garden Tracker:", "Local watering reminders, photo timelines, and plant recovery logs stored on device."),
    ],
    size=12.0,
    space_after=12,
)

add_rect(s15, 7.38, 1.56, 5.30, 3.65, fill=CARD_GREEN, border=GREEN, line_pt=1.5)
s15.shapes.add_picture(str(ROOT / "icon-192.png"), Inches(9.45), Inches(1.90), Inches(1.12), Inches(1.12))
add_text(s15, 7.65, 3.20, 4.76, 0.60, "Thank You!  Questions?", size=26, color=TEXT, bold=True, align=PP_ALIGN.CENTER)
add_text(
    s15,
    7.78,
    3.86,
    4.50,
    0.95,
    "Try searching \"Middlemist's Red\", \"Kadupul\", or \"Gudhal\" live — or scan any leaf with zero API key!",
    size=13.0,
    color=MUTED,
    align=PP_ALIGN.CENTER,
)

links = [
    ("LIVE WEB APP", "https://puls-cmd.github.io/Your-Planty/"),
    ("GITHUB REPOSITORY", "https://github.com/Puls-cmd/Your-Planty"),
    ("ANDROID APK DOWNLOAD", "github.com/Puls-cmd/Your-Planty/releases/tag/v1.0-apk"),
    ("INTERACTIVE WEB DECK", "puls-cmd.github.io/Your-Planty/presentation.html"),
]
for idx, (lbl, url) in enumerate(links):
    x = 0.65 + idx * 3.04
    add_rect(s15, x, 5.52, 2.86, 1.12, fill=SURFACE, border=AMBER)
    add_text(s15, x + 0.16, 5.68, 2.54, 0.26, lbl, size=9.2, color=AMBER, bold=True)
    add_text(s15, x + 0.16, 5.98, 2.54, 0.56, url, size=9.6, color=TEXT, bold=True)

add_notes(
    s15,
    "Close with a confident summary and invite judges to test the live app or install the 3.99 MB APK right on "
    "their Android phone. Offer a live search demo of Middlemist's Red, Kadupul, or Gudhal — and switch languages "
    "live to showcase the 42-language Talking AI.",
)

prs.save(str(OUT_PATH))
print(f"Saved {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes, {len(prs.slides)} slides)")
