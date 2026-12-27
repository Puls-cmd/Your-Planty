/**
 * Your Planty — Zero-API-Key 2D Controller
 * Focused on Google Lens handoff + instant paste-back plant loader + local health scan + 42-language voice.
 */
(function () {
  let currentPlant = window.FloraEngine.SPECIMENS[0];
  let uploadedImageDataUrl = null;
  let uploadedFileName = '';
  let cameraStream = null;
  let cameraFacing = 'environment';
  let activePhotoToken = 0;
  let pendingLensAfterUpload = false;

  // DOM References
  const langSelect = document.getElementById('language-select');
  const voiceToggle = document.getElementById('voice-global-toggle');
  const voiceIconOn = document.getElementById('voice-icon-on');
  const voiceIconOff = document.getElementById('voice-icon-off');

  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const uploadPrompt = document.getElementById('upload-prompt');
  const previewWrap = document.getElementById('preview-wrap');
  const previewImg = document.getElementById('preview-img');
  const scanBar = document.getElementById('scan-bar');
  const stageScanBar = document.getElementById('stage-scan-bar');
  const analyzeBtn = document.getElementById('analyze-btn');
  const clearImgBtn = document.getElementById('clear-img-btn');
  const rescanBtn = document.getElementById('rescan-btn');
  const scanStatusNote = document.getElementById('scan-status-note');
  const demoGrid = document.getElementById('demo-chips');

  const simSun = document.getElementById('sim-sun');
  const simWater = document.getElementById('sim-water');
  const globalSearchInput = document.getElementById('global-plant-search');
  const globalSearchBtn = document.getElementById('global-search-btn');

  const stageRealPhoto = document.getElementById('stage-real-photo');
  const stagePhotoLoading = document.getElementById('stage-photo-loading');
  const stageSourceBadge = document.getElementById('stage-source-badge');

  const cameraModal = document.getElementById('camera-modal');
  const cameraVideo = document.getElementById('camera-video');
  const cameraLiveReadout = document.getElementById('camera-live-readout');

  const onlineStatusPill = document.getElementById('online-status-pill');
  const onlineStatusText = document.getElementById('online-status-text');

  const lensPreviewBox = document.getElementById('lens-preview-box');
  const lensPreviewImg = document.getElementById('lens-preview-img');
  const lensStatusText = document.getElementById('lens-status-text');
  const lensDownloadLink = document.getElementById('lens-download-link');
  const lensResultInput = document.getElementById('lens-result-input');
  const installModal = document.getElementById('install-modal');

  function updateOnlineBadge() {
    const online = navigator.onLine;
    if (onlineStatusPill) onlineStatusPill.classList.toggle('offline', !online);
    if (onlineStatusText) onlineStatusText.textContent = online ? 'Online' : 'Offline';
  }
  window.addEventListener('online', updateOnlineBadge);
  window.addEventListener('offline', updateOnlineBadge);
  updateOnlineBadge();

  // 1. Language Selector (42 World Languages)
  window.FloraI18n.populateLanguageSelector(langSelect);
  langSelect.addEventListener('change', async () => {
    const lang = window.FloraI18n.setLanguage(langSelect.value);
    if (lang.short !== 'en') {
      await translateDisplayedPlant(lang.short);
    } else {
      renderPlantReport(currentPlant, false);
    }
  });

  // 2. Tabs
  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.toggle('active', c.id === `tab-${tabName}`));
  }
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  function scrollToHero() {
    document.getElementById('hero-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // 3. Cascading Real Plant Photo Loader
  function applyStagePhoto(url, sourceLabel, fallbackUrl = null, candidates = null) {
    const queue = [];
    const seen = new Set();
    const push = (u, src) => {
      if (!u || seen.has(u)) return;
      seen.add(u);
      queue.push({ url: u, source: src || sourceLabel || 'Real Photo' });
    };
    if (Array.isArray(candidates) && candidates.length) candidates.forEach((c) => push(c.url, c.source));
    push(url, sourceLabel);
    push(fallbackUrl, sourceLabel);

    if (!queue.length) {
      stageRealPhoto.removeAttribute('src');
      stageSourceBadge.textContent = 'No Photo';
      stagePhotoLoading.classList.add('hidden');
      return;
    }

    const token = ++activePhotoToken;
    let idx = 0;
    function tryNext() {
      if (token !== activePhotoToken) return;
      if (idx >= queue.length) {
        stageRealPhoto.removeAttribute('src');
        stageSourceBadge.textContent = 'Photo Unavailable';
        stagePhotoLoading.classList.add('hidden');
        return;
      }
      const item = queue[idx];
      stageSourceBadge.textContent = item.source;
      stageRealPhoto.onerror = () => {
        if (token !== activePhotoToken) return;
        idx++;
        tryNext();
      };
      stageRealPhoto.onload = () => {
        if (token !== activePhotoToken) return;
        stagePhotoLoading.classList.add('hidden');
      };
      stageRealPhoto.src = item.url;
    }
    tryNext();
  }

  async function loadRealPhotoForPlant(plant) {
    if (plant.uploadedPhoto) {
      applyStagePhoto(plant.uploadedPhoto, plant.photoSource || 'Captured Photo');
      return;
    }
    if (plant.photoCandidates?.length) {
      applyStagePhoto(plant.thumbnailUrl, plant.photoSource || 'Real Photo', plant.fallbackThumbnailUrl, plant.photoCandidates);
      return;
    }
    if (plant.thumbnailUrl) {
      applyStagePhoto(plant.thumbnailUrl, plant.photoSource || 'Real Photo', plant.fallbackThumbnailUrl);
      return;
    }

    const requestToken = ++activePhotoToken;
    stageRealPhoto.removeAttribute('src');
    stageSourceBadge.textContent = 'Finding photo...';
    stagePhotoLoading.classList.remove('hidden');

    const fetched = await window.FloraEngine.fetchRealPlantImage(
      plant.scientificName,
      plant.commonName,
      plant.rawQuery || ''
    );
    if (requestToken !== activePhotoToken) return;

    if (currentPlant.commonName === plant.commonName && fetched?.url) {
      plant.thumbnailUrl = fetched.url;
      plant.fallbackThumbnailUrl = fetched.fallbackUrl || null;
      plant.photoCandidates = fetched.candidates || null;
      plant.photoSource = fetched.source;
      applyStagePhoto(fetched.url, fetched.source, fetched.fallbackUrl, fetched.candidates);
    } else if (currentPlant.commonName === plant.commonName) {
      stagePhotoLoading.classList.add('hidden');
      stageSourceBadge.textContent = 'Use Google Lens';
    }
  }

  // 4. Render Plant Report
  function renderPlantReport(plant, speakNow = false) {
    currentPlant = plant;

    document.getElementById('plant-common-name').textContent = plant.commonName;
    document.getElementById('plant-sci-name').textContent = `${plant.scientificName} • ${plant.family || 'Plantae'}`;
    document.getElementById('plant-origin').textContent = plant.origin;
    document.getElementById('plant-condition-detail').textContent = plant.conditionDetail;
    document.getElementById('plant-description').textContent = plant.description;

    const score = Math.max(0, Math.min(100, plant.healthScore ?? 88));
    document.getElementById('health-score').textContent = score;
    const ring = document.getElementById('health-ring-progress');
    ring.style.strokeDashoffset = 264 - (score / 100) * 264;
    ring.style.stroke = score >= 75 ? '#8be04e' : score >= 50 ? '#ff9f2e' : '#ff4757';

    const badge = document.getElementById('condition-badge');
    badge.textContent = plant.conditionTitle;
    badge.className = `health-pill-overlay ${plant.conditionStatus || 'healthy'}`;

    document.getElementById('telemetry-text').textContent = `Health ${score}% • Zero API Key`;

    const safetyBanner = document.getElementById('safety-banner');
    const isSafe = Boolean(plant.safety?.safe);
    safetyBanner.className = `card max-card safety-banner ${isSafe ? 'safe' : ''}`;
    document.getElementById('safety-badge').textContent = isSafe ? 'SAFE' : 'CAUTION';
    document.getElementById('safety-title').textContent = plant.safety?.title || 'Verify Safety';
    document.getElementById('safety-detail').textContent = plant.safety?.detail || '';

    document.getElementById('care-water').textContent = plant.water;
    document.getElementById('care-light').textContent = plant.light;
    document.getElementById('care-soil').textContent = plant.soil;
    document.getElementById('care-temp').textContent = plant.temp;

    const list = document.getElementById('nurture-steps');
    list.innerHTML = '';
    (plant.nurtureSteps || []).forEach((step) => {
      const li = document.createElement('li');
      li.textContent = step;
      list.appendChild(li);
    });

    loadRealPhotoForPlant(plant);
    if (speakNow) speakCurrentReport();
  }

  async function translateDisplayedPlant(targetShort) {
    if (targetShort === 'en') return;
    const t = window.FloraI18n.translateText;
    const [condTitle, condDetail, origin, desc, safetyTitle, safetyDetail, water, light, soil, temp] = await Promise.all([
      t(currentPlant.conditionTitle, targetShort),
      t(currentPlant.conditionDetail, targetShort),
      t(currentPlant.origin, targetShort),
      t(currentPlant.description, targetShort),
      t(currentPlant.safety?.title || '', targetShort),
      t(currentPlant.safety?.detail || '', targetShort),
      t(currentPlant.water, targetShort),
      t(currentPlant.light, targetShort),
      t(currentPlant.soil, targetShort),
      t(currentPlant.temp, targetShort),
    ]);
    document.getElementById('condition-badge').textContent = condTitle;
    document.getElementById('plant-condition-detail').textContent = condDetail;
    document.getElementById('plant-origin').textContent = origin;
    document.getElementById('plant-description').textContent = desc;
    document.getElementById('safety-title').textContent = safetyTitle;
    document.getElementById('safety-detail').textContent = safetyDetail;
    document.getElementById('care-water').textContent = water;
    document.getElementById('care-light').textContent = light;
    document.getElementById('care-soil').textContent = soil;
    document.getElementById('care-temp').textContent = temp;
  }

  async function speakCurrentReport() {
    const lang = window.FloraI18n.getLanguage();
    const cond = document.getElementById('condition-badge').textContent;
    const origin = document.getElementById('plant-origin').textContent;
    const detail = document.getElementById('plant-condition-detail').textContent;
    const water = document.getElementById('care-water').textContent;
    const safety = document.getElementById('safety-title').textContent;

    let speech = `${currentPlant.commonName}. Status: ${cond}. Origin: ${origin}. ${detail} Safety: ${safety}. Watering: ${water}`;
    if (lang.short !== 'en') speech = await window.FloraI18n.translateText(speech, lang.short);
    window.FloraVoice.speak(speech, lang.code);
  }

  document.getElementById('speak-report-btn').addEventListener('click', speakCurrentReport);
  document.getElementById('stop-voice-btn')?.addEventListener('click', () => window.FloraVoice.stopSpeaking());

  // 5. Instant Specimens Gallery (staggered 2 at a time to avoid rate limits)
  const demoTileImgs = [];
  window.FloraEngine.SPECIMENS.forEach((spec) => {
    const tile = document.createElement('button');
    tile.className = 'demo-tile';
    const img = document.createElement('img');
    img.alt = spec.commonName;
    img.loading = 'lazy';
    const label = document.createElement('span');
    label.textContent = spec.commonName;
    tile.appendChild(img);
    tile.appendChild(label);
    tile.addEventListener('click', async () => {
      switchTab('diagnosis');
      renderPlantReport(spec, false);
      scrollToHero();
      const lang = window.FloraI18n.getLanguage();
      if (lang.short !== 'en') await translateDisplayedPlant(lang.short);
      speakCurrentReport();
    });
    demoGrid.appendChild(tile);
    demoTileImgs.push({ spec, img });
  });

  (async () => {
    for (let i = 0; i < demoTileImgs.length; i += 2) {
      const batch = demoTileImgs.slice(i, i + 2);
      await Promise.all(batch.map(async ({ spec, img }) => {
        const fetched = await window.FloraEngine.fetchRealPlantImage(spec.scientificName, spec.commonName);
        if (fetched?.url) {
          spec.thumbnailUrl = fetched.url;
          spec.fallbackThumbnailUrl = fetched.fallbackUrl || null;
          spec.photoCandidates = fetched.candidates || null;
          spec.photoSource = fetched.source;
          const tileQueue = fetched.candidates?.length ? fetched.candidates.map((c) => c.url) : [fetched.url, fetched.fallbackUrl].filter(Boolean);
          let tileIdx = 0;
          img.onerror = () => {
            tileIdx++;
            if (tileIdx < tileQueue.length) img.src = tileQueue[tileIdx];
          };
          img.src = tileQueue[0];
          if (currentPlant.id === spec.id && !currentPlant.uploadedPhoto) {
            applyStagePhoto(fetched.url, fetched.source, fetched.fallbackUrl, fetched.candidates);
          }
        }
      }));
      if (i + 2 < demoTileImgs.length) await new Promise((r) => setTimeout(r, 320));
    }
  })();

  // 6. Zero-Key Google Lens Handoff (Dedicated Lens Tab)
  function dataUrlToBlob(dataUrl) {
    const [meta, b64] = dataUrl.split(',');
    const mime = meta?.match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bin = atob(b64 || '');
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  function refreshLensPreview(dataUrl) {
    if (dataUrl) {
      lensPreviewImg.src = dataUrl;
      lensPreviewBox.classList.remove('hidden');
      lensDownloadLink.href = dataUrl;
      lensDownloadLink.classList.remove('hidden');
    } else {
      lensPreviewImg.removeAttribute('src');
      lensPreviewBox.classList.add('hidden');
      lensDownloadLink.classList.add('hidden');
    }
  }

  async function tryCopyImageToClipboard(dataUrl) {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return false;
    try {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = dataUrl;
      });
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || img.width || 640;
      c.height = img.naturalHeight || img.height || 480;
      c.getContext('2d').drawImage(img, 0, 0);
      const pngBlob = await new Promise((resolve) => c.toBlob(resolve, 'image/png'));
      if (!pngBlob) return false;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      return true;
    } catch {
      return false;
    }
  }

  async function launchGoogleLens(photoDataUrl = null, triggerShareNow = true) {
    const activePhoto = photoDataUrl || uploadedImageDataUrl || currentPlant?.uploadedPhoto || null;
    refreshLensPreview(activePhoto);
    switchTab('lens');
    document.getElementById('tab-lens')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (!activePhoto) {
      lensStatusText.textContent = 'Take or upload a plant photo below — then tap "Send Photo to Google Lens" (zero API key needed).';
      return;
    }
    if (!triggerShareNow) return;

    // 1. Inside Your-Planty.apk: save JPEG to cache and open native Android Share Sheet
    const cap = window.Capacitor;
    const fsPlugin = cap?.isNativePlatform?.() ? cap.Plugins?.Filesystem : null;
    const sharePlugin = cap?.isNativePlatform?.() ? cap.Plugins?.Share : null;
    if (fsPlugin && sharePlugin) {
      try {
        lensStatusText.textContent = 'Opening Android Share Sheet — pick "Google Lens" or "Search image with Lens".';
        const base64Only = activePhoto.includes(',') ? activePhoto.split(',')[1] : activePhoto;
        const fileName = `planty-lens-${Date.now()}.jpg`;
        const writeRes = await fsPlugin.writeFile({ path: fileName, data: base64Only, directory: 'CACHE' });
        await sharePlugin.share({
          title: 'Scan plant with Google Lens',
          text: 'Select Google Lens to identify this plant (no API key needed).',
          files: [writeRes.uri],
          dialogTitle: 'Open photo in Google Lens',
        });
        lensStatusText.textContent = 'Got the name from Google Lens? Paste it below and tap Load for the full care report.';
        return;
      } catch (err) {
        if (String(err?.message || '').toLowerCase().includes('cancel')) {
          lensStatusText.textContent = 'Share canceled. Tap "Send Photo to Google Lens" anytime.';
          return;
        }
      }
    }

    // 2. Mobile browsers supporting Web Share API with files
    if (navigator.share && navigator.canShare) {
      try {
        const blob = dataUrlToBlob(activePhoto);
        const file = new File([blob], 'planty-lens-scan.jpg', { type: blob.type || 'image/jpeg' });
        if (navigator.canShare({ files: [file] })) {
          lensStatusText.textContent = 'Opening Share Sheet — pick "Google Lens" or "Search image with Lens".';
          await navigator.share({ files: [file], title: 'Scan plant with Google Lens', text: 'Identify this plant with Google Lens.' });
          lensStatusText.textContent = 'Got the name from Google Lens? Paste it below and tap Load for the full care report.';
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') {
          lensStatusText.textContent = 'Share canceled. Tap "Send Photo to Google Lens" or open lens.google.com.';
          return;
        }
      }
    }

    // 3. Desktop fallback: copy image to clipboard for Ctrl+V on lens.google.com
    const copied = await tryCopyImageToClipboard(activePhoto);
    lensStatusText.textContent = copied
      ? 'Photo copied to clipboard. Click "Open lens.google.com", press Ctrl+V, then paste the plant name below.'
      : 'Click "Save Photo", upload it at lens.google.com, then paste the plant name below.';
  }

  // 7. Photo Upload & Local Health Scan
  function loadPreviewFile(file) {
    if (!file) return;
    uploadedFileName = file.name || '';
    scanStatusNote.classList.remove('hidden');
    scanStatusNote.textContent = 'Preparing image...';
    const reader = new FileReader();
    reader.onload = async (e) => {
      const compressed = await window.FloraEngine.compressImageForAI(e.target.result, 800, 0.78);
      uploadedImageDataUrl = compressed;
      previewImg.src = compressed;
      uploadPrompt.classList.add('hidden');
      previewWrap.classList.remove('hidden');
      analyzeBtn.disabled = false;
      refreshLensPreview(compressed);
      scanStatusNote.textContent = 'Ready — run Health Scan or Open in Google Lens.';
      if (pendingLensAfterUpload) {
        pendingLensAfterUpload = false;
        launchGoogleLens(compressed, true);
      }
    };
    reader.readAsDataURL(file);
  }

  dropzone.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    fileInput.click();
  });
  fileInput.addEventListener('change', () => loadPreviewFile(fileInput.files[0]));
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    loadPreviewFile(e.dataTransfer.files[0]);
  });

  clearImgBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    uploadedImageDataUrl = null;
    previewImg.removeAttribute('src');
    previewWrap.classList.add('hidden');
    uploadPrompt.classList.remove('hidden');
    analyzeBtn.disabled = true;
    scanStatusNote.classList.add('hidden');
    refreshLensPreview(null);
  });

  async function runPhotoDiagnosis() {
    if (!uploadedImageDataUrl) {
      switchTab('lens');
      lensStatusText.textContent = 'Upload or take a photo first to run the local chlorophyll health scan.';
      return;
    }
    scanBar.classList.remove('hidden');
    stageScanBar.classList.remove('hidden');
    analyzeBtn.disabled = true;
    const origText = analyzeBtn.textContent;
    analyzeBtn.textContent = 'Scanning...';
    scanStatusNote.classList.remove('hidden');
    scanStatusNote.textContent = 'Running fast local chlorophyll health scan...';

    try {
      const lang = window.FloraI18n.getLanguage();
      const result = await window.FloraEngine.diagnosePhoto(uploadedImageDataUrl, uploadedFileName);
      switchTab('diagnosis');
      renderPlantReport(result, false);
      scrollToHero();
      scanStatusNote.textContent = `Health Score: ${result.healthScore}% — use Google Lens tab for exact naming.`;
      if (lang.short !== 'en') await translateDisplayedPlant(lang.short);
      speakCurrentReport();
    } finally {
      scanBar.classList.add('hidden');
      stageScanBar.classList.add('hidden');
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = origText;
    }
  }

  analyzeBtn.addEventListener('click', runPhotoDiagnosis);
  rescanBtn.addEventListener('click', (e) => { e.stopPropagation(); runPhotoDiagnosis(); });
  document.getElementById('lens-health-scan-btn')?.addEventListener('click', runPhotoDiagnosis);

  // Google Lens Buttons
  document.getElementById('scanner-lens-btn')?.addEventListener('click', () => launchGoogleLens(null, true));
  document.getElementById('overview-open-lens-btn')?.addEventListener('click', () => launchGoogleLens(null, true));
  document.getElementById('dock-lens-btn')?.addEventListener('click', () => launchGoogleLens(null, false));
  document.getElementById('lens-share-btn')?.addEventListener('click', () => launchGoogleLens(null, true));
  document.getElementById('lens-take-photo-btn')?.addEventListener('click', () => openCamera());
  document.getElementById('lens-upload-photo-btn')?.addEventListener('click', () => {
    pendingLensAfterUpload = true;
    fileInput.click();
  });

  // 8. Lightweight 2D Camera Modal
  async function startCameraStream() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing, width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
    } catch {
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch {
        cameraLiveReadout.textContent = 'Camera unavailable or permission denied. Use Upload instead.';
        return;
      }
    }
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play().catch(() => {});
    cameraLiveReadout.textContent = 'Ready — capture for Google Lens or Local Health Scan';
  }

  function openCamera() {
    cameraModal.classList.remove('hidden');
    startCameraStream();
  }

  function stopCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    cameraModal.classList.add('hidden');
  }

  document.getElementById('camera-btn').addEventListener('click', openCamera);
  document.getElementById('dock-camera-btn').addEventListener('click', openCamera);
  document.getElementById('close-camera-btn').addEventListener('click', stopCamera);
  document.getElementById('flip-camera-btn').addEventListener('click', () => {
    cameraFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    startCameraStream();
  });

  function captureCurrentCameraFrame() {
    const srcW = cameraVideo.videoWidth || 640;
    const srcH = cameraVideo.videoHeight || 480;
    const scale = Math.min(1, 800 / Math.max(srcW, srcH));
    const c = document.createElement('canvas');
    c.width = Math.round(srcW * scale);
    c.height = Math.round(srcH * scale);
    c.getContext('2d').drawImage(cameraVideo, 0, 0, c.width, c.height);

    uploadedImageDataUrl = c.toDataURL('image/jpeg', 0.8);
    uploadedFileName = 'camera-capture.jpg';
    previewImg.src = uploadedImageDataUrl;
    uploadPrompt.classList.add('hidden');
    previewWrap.classList.remove('hidden');
    analyzeBtn.disabled = false;
    refreshLensPreview(uploadedImageDataUrl);
    stopCamera();
    return uploadedImageDataUrl;
  }

  document.getElementById('capture-photo-btn').addEventListener('click', () => {
    captureCurrentCameraFrame();
    runPhotoDiagnosis();
  });
  document.getElementById('capture-lens-btn')?.addEventListener('click', () => {
    const snap = captureCurrentCameraFrame();
    launchGoogleLens(snap, true);
  });

  // 9. Plant Name Lookup (top bar + Lens paste-back loader)
  async function lookupAndDisplay(query) {
    const q = (query || '').trim();
    if (!q) return;
    globalSearchBtn.textContent = '...';
    try {
      const lang = window.FloraI18n.getLanguage();
      const result = await window.FloraEngine.lookupAnyPlant(q);
      if (result) {
        switchTab('diagnosis');
        renderPlantReport(result, false);
        scrollToHero();
        if (lang.short !== 'en') await translateDisplayedPlant(lang.short);
        speakCurrentReport();
      }
    } finally {
      globalSearchBtn.textContent = 'Search';
    }
  }

  globalSearchBtn.addEventListener('click', () => lookupAndDisplay(globalSearchInput.value));
  globalSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') lookupAndDisplay(globalSearchInput.value);
  });

  async function loadLensNamedPlant() {
    const q = (lensResultInput?.value || '').trim();
    if (!q) return;
    globalSearchInput.value = q;
    await lookupAndDisplay(q);
  }
  document.getElementById('lens-lookup-btn')?.addEventListener('click', loadLensNamedPlant);
  lensResultInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadLensNamedPlant();
  });

  // 10. Lightweight 2D Photo View Tuning Sliders
  function applyPhotoFilters() {
    document.getElementById('val-sun').textContent = `${simSun.value}%`;
    document.getElementById('val-water').textContent = `${simWater.value}%`;
    stageRealPhoto.style.filter = `brightness(${(Number(simSun.value) / 100).toFixed(2)}) contrast(${(Number(simWater.value) / 100).toFixed(2)})`;
  }
  simSun.addEventListener('input', applyPhotoFilters);
  simWater.addEventListener('input', applyPhotoFilters);
  document.getElementById('reset-sliders-btn')?.addEventListener('click', () => {
    simSun.value = 100;
    simWater.value = 100;
    applyPhotoFilters();
  });

  // Bottom Dock Navigation
  document.getElementById('dock-scan-btn')?.addEventListener('click', () => {
    document.getElementById('left-sidebar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('dock-talk-btn')?.addEventListener('click', () => {
    switchTab('talk');
    document.getElementById('tab-talk')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // 11. Talking AI Chat & Voice Controls (100% Local, Zero API Key)
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');

  function appendChatMsg(text, sender) {
    const row = document.createElement('div');
    row.className = `chat-msg ${sender}`;
    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;
    row.appendChild(bubble);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  async function sendChatQuery(textOverride = null) {
    const text = (textOverride ?? chatInput.value).trim();
    if (!text) return;
    chatInput.value = '';
    appendChatMsg(text, 'user');

    const lang = window.FloraI18n.getLanguage();
    const res = await window.FloraEngine.askBotanist(text, currentPlant);
    let reply = res.text;
    if (lang.short !== 'en') reply = await window.FloraI18n.translateText(reply, lang.short);
    appendChatMsg(reply, 'ai');
    window.FloraVoice.speak(reply, lang.code);
  }

  document.getElementById('send-chat-btn').addEventListener('click', () => sendChatQuery());
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatQuery();
  });

  document.getElementById('mic-btn').addEventListener('click', () => {
    const lang = window.FloraI18n.getLanguage();
    window.FloraVoice.startListening(
      lang.code,
      (transcript) => sendChatQuery(transcript),
      (err) => appendChatMsg(err, 'ai')
    );
  });

  voiceToggle.addEventListener('click', () => {
    const next = !window.FloraVoice.isEnabled();
    window.FloraVoice.setEnabled(next);
    voiceToggle.classList.toggle('active', next);
    voiceIconOn.classList.toggle('hidden', !next);
    voiceIconOff.classList.toggle('hidden', next);
  });

  // 12. PWA Support (Hidden inside native Android APK)
  const isNativeApp = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  const installBtn = document.getElementById('install-app-btn');
  if (isNativeApp && installBtn) installBtn.classList.add('hidden');
  if (!isNativeApp && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });
  installBtn?.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    } else {
      installModal.classList.remove('hidden');
    }
  });
  document.getElementById('close-install-btn')?.addEventListener('click', () => installModal.classList.add('hidden'));

  // Boot
  renderPlantReport(currentPlant, false);
})();
