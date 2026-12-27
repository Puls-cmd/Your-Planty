# Your Planty

> **Android APK & Presentation:** **[`Your-Planty.apk`](./Your-Planty.apk)** | **[`Your-Planty-Presentation.pptx`](./Your-Planty-Presentation.pptx)** | **[GitHub Releases](../../releases/tag/v1.0-apk)** | **[Live Web App](https://puls-cmd.github.io/Your-Planty/)** | **[Web Pitch Deck](https://puls-cmd.github.io/Your-Planty/presentation.html)**

A fast, lightweight **2D, zero-API-key** plant care, local leaf health scanner, **Google Lens** companion, and **42-language Talking AI** web app, Python server (`python-app/`), and Android APK (`Your-Planty.apk`) — built for instant performance on low-budget phones.

## Screenshots

### Home Overview & Real Plant Photography
![Your Planty Home Overview](./screenshots/home-overview.png)

### Fixed Solid Top Navigation Bar
![Your Planty Top Navigation Bar](./screenshots/top-navigation-bar.png)

| Plant Scanner & Instant Specimens | Google Lens (No API Key Needed) |
| :---: | :---: |
| ![Plant Scanner Sidebar](./screenshots/plant-scanner-sidebar.png) | ![Google Lens Modal](./screenshots/google-lens-modal.png) |

## Key Features
- **100% Zero API Keys Needed:** No accounts, no Settings modal, and no keys required anywhere.
- **Dedicated Google Lens Tab:**
  - **Android APK (`Your-Planty.apk`):** Saves the captured photo to app cache and opens the native Android Share Sheet (`@capacitor/share` + `@capacitor/filesystem`) so you tap **Google Lens** in one step.
  - **Mobile Browsers:** Uses Web Share API (`navigator.share({ files })`).
  - **Desktop / Fallback:** Copies the image to the clipboard for quick `Ctrl+V` at `lens.google.com` (with a **Save Photo** fallback).
  - **Instant Paste-Back Loader:** Paste the plant name from Google Lens into the **Load** box (or top search bar) to view its profile, care guide, safety badge, real photo, and spoken AI report.
  - *(Note: Google blocks embedding `lens.google.com` inside third-party frames and does not offer a free no-key Lens API, so Your Planty uses the official Share / Lens handoff.)*
- **Local Chlorophyll Health Scan:** Instant 96×96 pixel health scan (~15 ms) detects healthy green tissue, yellowing (chlorosis), browning (necrosis), and flowering pigments — works completely offline.
- **113 Flower & Regional Aliases + 6 Rare Cultivars:** Resolves regional and rare names including *Middlemist's Red* (`Camellia japonica 'Middlemist's Red'`), *Jade Vine*, *Chocolate Cosmos*, *Franklin Tree*, *Ghost Orchid*, *Kadupul*, *Gudhal*, *Mogra*, *Parijat*, and *Aparajita*, paired with real plant photography.
- **42-Language Talking AI:** Local voice-ready Q&A on watering, sunlight, soil, temperature, safety, and origin — native Android Text-to-Speech & Speech Recognition inside `Your-Planty.apk`, plus chunked Web Speech APIs in browsers.
- **Pure Lightweight 2D UI:** Solid fixed top bar, high-temperature amber/obsidian theme, zero WebGL/3D overhead, zero blur filters, and auto-compressed `800px` JPEG uploads.

## Python Backend App (`python-app/`)
Double-click **`python-app/run-python.bat`** (or `pip install -r python-app/requirements.txt && python python-app/app.py`) to run the zero-API-key Flask server at `http://localhost:5000/` with local Pillow health scanning (`/api/identify`), alias/cultivar lookup (`/api/research`), and local Q&A (`/api/ask`).

## Download Android APK
**[Releases → `Your-Planty.apk`](../../releases/tag/v1.0-apk)**

## Live Web App
**[https://puls-cmd.github.io/Your-Planty/](https://puls-cmd.github.io/Your-Planty/)**
