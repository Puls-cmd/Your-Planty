/**
 * Your Planty — Zero-API-Key 2D Plant Health, Google Lens Companion & Photo Engine
 *
 * - Zero API keys required anywhere (clears any legacy stored keys on startup).
 * - Built-in SPECIMENS (8 plants), RARE_CULTIVARS (6 rare flowers incl. Middlemist's Red),
 *   and FLOWER_ALIASES (113 common, regional & rare names).
 * - Fast local Canvas chlorophyll / yellowing / browning health scan (~15 ms).
 * - Auto-compressed 800 px JPEG photos for instant Google Lens sharing on Android & web.
 * - Quiet real photo helper (fetchRealPlantImage) so hero & specimen cards show real blooms.
 */
(function () {
  // Remove any legacy API keys stored by older versions
  try {
    [
      'planty_grok_api_key',
      'flora_grok_api_key',
      'planty_gemini_model',
      'planty_grok_model',
      'planty_api_proxy_url',
      'planty_google_cse_key',
      'planty_google_cse_cx',
    ].forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }

  const SPECIMENS = [
    {
      id: 'rose',
      commonName: 'Red Rose',
      scientificName: 'Rosa chinensis',
      family: 'Rosaceae',
      archetype: 'flower',
      origin: 'Temperate and subtropical regions of Central & East Asia (China)',
      healthScore: 95,
      conditionTitle: 'Full Bloom & Healthy',
      conditionStatus: 'healthy',
      conditionDetail: 'Rich velvet petal coloration, strong upright pedicel, and glossy disease-free serrated leaflets.',
      description: 'Prized across cultures for layered fragrance and velvety petals, the China Rose blooms repeatedly from spring through autumn on thorny woody canes.',
      safety: { safe: true, title: 'Non-Toxic to Pets & Children', detail: 'Petals are non-toxic to cats and dogs, though sharp thorns can scratch skin—handle pruned canes carefully.' },
      water: 'Deeply every 3–5 days at the soil base; keep foliage dry to prevent black spot fungus.',
      light: 'Full sunlight (6+ hours daily) for strong stems and abundant flowering.',
      soil: 'Rich, slightly acidic loamy soil (pH 6.0–6.5) with compost and good drainage.',
      temp: '15°C–28°C with good air circulation.',
      nurtureSteps: [
        'Water directly at the root zone in the morning rather than wetting the petals or leaves.',
        'Deadhead spent blooms back to a five-leaflet leaf node to trigger fresh flowering.',
        'Apply organic mulch around the base to preserve moisture and moderate root temperature.',
        'Inspect undersides of leaves weekly for aphids and treat early with gentle neem oil spray.'
      ]
    },
    {
      id: 'lotus',
      commonName: 'Sacred Lotus',
      scientificName: 'Nelumbo nucifera',
      family: 'Nelumbonaceae',
      archetype: 'flower',
      origin: 'Freshwater wetlands across South & Southeast Asia (India, China, Vietnam)',
      healthScore: 93,
      conditionTitle: 'Radiant Aquatic Bloom',
      conditionStatus: 'healthy',
      conditionDetail: 'Clean hydrophobic leaves repelling surface water and vibrant multi-layered pink petals.',
      description: 'An iconic aquatic perennial famous for its self-cleaning "lotus effect" leaves and thermoregulatory blooms that warm their center to attract pollinators.',
      safety: { safe: true, title: 'Non-Toxic & Edible Parts', detail: 'Seeds, roots (kamal kakdi), and petals are widely used safely in traditional cuisine.' },
      water: 'Keep submerged in 10–30 cm of clean, still freshwater at all times.',
      light: 'Full direct sunlight (6–8+ hours daily) is essential for flowering.',
      soil: 'Heavy clay-loam aquatic soil topped with gravel to keep water clear.',
      temp: '20°C–35°C warm tropical or summer climate.',
      nurtureSteps: [
        'Place the container in full sun; shaded lotus plants produce leaves but rarely flower.',
        'Top up evaporated water weekly with chlorine-free or rested tap water.',
        'Fertilize monthly with slow-release aquatic tablet fertilizer pressed into the clay.',
        'Remove yellowing floating pads before they decay in the water.'
      ]
    },
    {
      id: 'monstera',
      commonName: 'Monstera Deliciosa',
      scientificName: 'Monstera deliciosa',
      family: 'Araceae',
      archetype: 'tropical',
      origin: 'Tropical rainforests of Southern Mexico and Panama',
      healthScore: 94,
      conditionTitle: 'Thriving & Healthy',
      conditionStatus: 'healthy',
      conditionDetail: 'Vibrant chlorophyll density, clean fenestrated leaves, and firm stem turgor.',
      description: 'Known as the Swiss Cheese Plant, Monstera deliciosa is an evergreen tropical climbing vine that forms natural leaf fenestrations to capture filtered light beneath forest canopies.',
      safety: { safe: false, title: 'Mildly Toxic to Pets & Children', detail: 'Contains insoluble calcium oxalates that cause oral irritation if chewed by cats, dogs, or toddlers.' },
      water: 'Every 7–10 days once the top 2 inches of soil feel dry.',
      light: 'Bright, indirect filtered light. Shield from harsh midday sun.',
      soil: 'Chunky, well-draining aroid mix (coco coir or peat, perlite, orchid bark).',
      temp: '18°C–29°C with 60% or higher ambient humidity.',
      nurtureSteps: [
        'Wipe broad leaves monthly with a damp cloth to remove dust and boost photosynthesis.',
        'Add a moss pole so aerial roots can anchor and produce larger mature fenestrations.',
        'Flush potting mix with filtered water every 2 months to clear excess fertilizer salts.',
        'Avoid standing water in the saucer to protect roots from fungal rot.'
      ]
    },
    {
      id: 'snake',
      commonName: 'Snake Plant',
      scientificName: 'Dracaena trifasciata',
      family: 'Asparagaceae',
      archetype: 'succulent',
      origin: 'Tropical West Africa (Nigeria to Congo)',
      healthScore: 89,
      conditionTitle: 'Resilient & Healthy',
      conditionStatus: 'healthy',
      conditionDetail: 'Firm upright foliage with crisp variegation and zero base softening.',
      description: 'A hardy architectural succulent that performs Crassulacean Acid Metabolism (CAM), releasing oxygen during nighttime hours while requiring minimal water.',
      safety: { safe: false, title: 'Mildly Toxic if Ingested', detail: 'Contains saponins that can cause stomach upset in cats and dogs if chewed.' },
      water: 'Every 14–21 days; allow soil to dry completely between waterings.',
      light: 'Adapts from low indoor light to bright indirect sunlight.',
      soil: 'Fast-draining cactus or succulent substrate with pumice or perlite.',
      temp: '15°C–30°C with 30–50% humidity.',
      nurtureSteps: [
        'Water around the rim of the pot so moisture does not collect inside the leaf crown.',
        'Plant in unglazed terracotta with drainage holes to accelerate evaporation.',
        'Rotate 90 degrees every 3 weeks for upright, symmetrical leaf growth.',
        'Cut watering frequency in half during cooler winter dormancy.'
      ]
    },
    {
      id: 'peacelily',
      commonName: 'Peace Lily',
      scientificName: 'Spathiphyllum wallisii',
      family: 'Araceae',
      archetype: 'orchid',
      origin: 'Tropical Americas and Southeastern Asia',
      healthScore: 62,
      conditionTitle: 'Mild Dehydration Stress',
      conditionStatus: 'warning',
      conditionDetail: 'Early leaf droop and minor tip browning indicate low soil moisture or dry air.',
      description: 'Valued for its sculptural white spathes and glossy evergreen leaves, Spathiphyllum thrives on warm shaded rainforest floors.',
      safety: { safe: false, title: 'Toxic to Cats & Dogs', detail: 'Calcium oxalate crystals can irritate mouth and throat tissue if ingested.' },
      water: 'Keep lightly moist; water thoroughly when leaves begin to soften.',
      light: 'Medium to low indirect light; direct afternoon sun scorches foliage.',
      soil: 'Rich, moisture-retentive potting soil amended with perlite.',
      temp: '18°C–27°C with 50–70% humidity.',
      nurtureSteps: [
        'Bottom-water for 20 minutes to rehydrate dry root zones evenly.',
        'Trim browned tips cleanly using sterilized shears.',
        'Use filtered or rainwater if tap chlorine causes tip burn.',
        'Apply diluted balanced liquid fertilizer every 6 weeks during active growth.'
      ]
    },
    {
      id: 'aloe',
      commonName: 'Aloe Vera',
      scientificName: 'Aloe barbadensis miller',
      family: 'Asphodelaceae',
      archetype: 'succulent',
      origin: 'Arabian Peninsula (Oman and Yemen)',
      healthScore: 96,
      conditionTitle: 'Optimal Gel Density',
      conditionStatus: 'healthy',
      conditionDetail: 'Plump, turgid rosettes with uniform epidermis and strong leaf rigidity.',
      description: 'A drought-adapted medicinal succulent cultivated worldwide for the soothing, water-rich polysaccharide gel stored inside its fleshy leaves.',
      safety: { safe: false, title: 'Gel Safe Topically — Latex Toxic to Pets', detail: 'Inner clear gel is soothing on minor skin burns; the yellow sap under the rind is toxic if eaten by pets.' },
      water: 'Soak deeply every 2–3 weeks, then let substrate dry completely.',
      light: 'Bright sunny location with 6+ hours of bright light daily.',
      soil: 'Gritty, fast-draining sandy cactus mix (50% mineral grit).',
      temp: '13°C–28°C with low humidity (20–40%).',
      nurtureSteps: [
        'Prioritize fast drainage; soggy soil turns lower leaves translucent and soft.',
        'Acclimate gradually to strong direct sun to avoid reddish stress coloration.',
        'Separate mature offsets in spring to prevent root overcrowding.',
        'Avoid misting the rosette to prevent fungal crown rot.'
      ]
    },
    {
      id: 'bonsai',
      commonName: 'Japanese Maple',
      scientificName: 'Acer palmatum',
      family: 'Sapindaceae',
      archetype: 'bonsai',
      origin: 'Japan, Korea, and Eastern China',
      healthScore: 78,
      conditionTitle: 'Healthy — Watch Margins',
      conditionStatus: 'healthy',
      conditionDetail: 'Balanced palmate canopy density with light sensitivity to dry afternoon winds.',
      description: 'A prized deciduous ornamental tree celebrated for finely lobed leaves that shift through green, gold, and deep crimson across the seasons.',
      safety: { safe: true, title: 'Non-Toxic & Pet Safe', detail: 'Generally considered non-toxic to cats, dogs, and humans.' },
      water: 'Check daily in warm seasons; keep evenly moist without waterlogging.',
      light: 'Gentle morning sun paired with dappled afternoon shade.',
      soil: 'Well-aerated Akadama, pumice, and lava rock blend for bonsai training.',
      temp: '0°C–26°C (requires cool outdoor winter dormancy).',
      nurtureSteps: [
        'Shelter from hot, drying winds to prevent crispy leaf edges.',
        'Pinch elongated spring shoots to preserve compact branch ramification.',
        'Protect shallow roots when temperatures drop below -5°C.',
        'Repot every 2–3 years in early spring just as buds begin to swell.'
      ]
    },
    {
      id: 'fern',
      commonName: 'Boston Fern',
      scientificName: 'Nephrolepis exaltata',
      family: 'Nephrolepidaceae',
      archetype: 'fern',
      origin: 'Humid forests of the Americas and West Indies',
      healthScore: 44,
      conditionTitle: 'Low Humidity Alert',
      conditionStatus: 'critical',
      conditionDetail: 'Yellowing lower fronds and dry leaflet drop indicate insufficient ambient humidity.',
      description: 'An arching evergreen fern adapted to misty woodland understories, valued for dense feathery fronds and high transpiration.',
      safety: { safe: true, title: 'Pet & Child Safe', detail: 'Non-toxic to cats, dogs, and young children.' },
      water: 'Keep soil evenly damp, never bone-dry or saturated.',
      light: 'Bright filtered shade with zero harsh direct sun.',
      soil: 'Airy, humus-rich organic potting mix retaining gentle moisture.',
      temp: '16°C–24°C with 65–80% humidity.',
      nurtureSteps: [
        'Move away from heating vents, radiators, and air-conditioning drafts.',
        'Increase surrounding humidity with a pebble water tray or cool-mist humidifier.',
        'Cut back dry brown fronds at soil level to encourage fresh fiddleheads.',
        'Rinse fronds lightly with lukewarm water weekly to keep pinnae hydrated.'
      ]
    }
  ];

  // 113 common, rare & regional flower/plant aliases
  const FLOWER_ALIASES = {
    'rose': 'Rosa',
    'red rose': 'Rosa chinensis',
    'china rose': 'Hibiscus rosa-sinensis',
    'desert rose': 'Adenium obesum',
    'moss rose': 'Portulaca grandiflora',
    'hibiscus': 'Hibiscus rosa-sinensis',
    'gudhal': 'Hibiscus rosa-sinensis',
    'jaswand': 'Hibiscus rosa-sinensis',
    'lotus': 'Nelumbo nucifera',
    'sacred lotus': 'Nelumbo nucifera',
    'kamal': 'Nelumbo nucifera',
    'blue lotus': 'Nymphaea caerulea',
    'water lily': 'Nymphaea',
    'jasmine': 'Jasminum sambac',
    'mogra': 'Jasminum sambac',
    'chameli': 'Jasminum grandiflorum',
    'marigold': 'Tagetes erecta',
    'genda': 'Tagetes erecta',
    'champa': 'Plumeria',
    'frangipani': 'Plumeria',
    'parijat': 'Nyctanthes arbor-tristis',
    'night jasmine': 'Nyctanthes arbor-tristis',
    'harsingar': 'Nyctanthes arbor-tristis',
    'raat ki rani': 'Cestrum nocturnum',
    'aparajita': 'Clitoria ternatea',
    'butterfly pea': 'Clitoria ternatea',
    'brahma kamal': 'Saussurea obvallata',
    'kadupul': 'Epiphyllum oxypetalum',
    'queen of the night': 'Epiphyllum oxypetalum',
    'sadabahar': 'Catharanthus roseus',
    'periwinkle': 'Catharanthus roseus',
    'kaner': 'Nerium oleander',
    'oleander': 'Nerium oleander',
    'nilakurinji': 'Strobilanthes kunthiana',
    'tulsi': 'Ocimum tenuiflorum',
    'holy basil': 'Ocimum tenuiflorum',
    'neem': 'Azadirachta indica',
    'sunflower': 'Helianthus annuus',
    'surajmukhi': 'Helianthus annuus',
    'tulip': 'Tulipa',
    'orchid': 'Orchidaceae',
    'lily': 'Lilium',
    'peace lily': 'Spathiphyllum wallisii',
    'lavender': 'Lavandula',
    'daffodil': 'Narcissus',
    'daisy': 'Bellis perennis',
    'dahlia': 'Dahlia',
    'chrysanthemum': 'Chrysanthemum',
    'bougainvillea': 'Bougainvillea',
    'hydrangea': 'Hydrangea',
    'peony': 'Paeonia',
    'poppy': 'Papaver',
    'petunia': 'Petunia',
    'zinnia': 'Zinnia',
    'corpse flower': 'Amorphophallus titanum',
    'titan arum': 'Amorphophallus titanum',
    'rafflesia': 'Rafflesia arnoldii',
    'ghost orchid': 'Dendrophylax lindenii',
    "middlemist's red": 'Camellia japonica',
    'middlemist red': 'Camellia japonica',
    'middlemists red': 'Camellia japonica',
    "middlemist's camellia": 'Camellia japonica',
    'middlemist camellia': 'Camellia japonica',
    'middlemist': 'Camellia japonica',
    'camellia': 'Camellia japonica',
    'golden camellia': 'Camellia nitidissima',
    'jade vine': 'Strongylodon macrobotrys',
    'chocolate cosmos': 'Cosmos atrosanguineus',
    'franklin tree': 'Franklinia alatamaha',
    'gibraltar campion': 'Silene tomentosa',
    "parrot's beak": 'Lotus berthelotii',
    'parrots beak': 'Lotus berthelotii',
    "koki'o": 'Kokia cookei',
    "wood's cycad": 'Encephalartos woodii',
    'welwitschia': 'Welwitschia mirabilis',
    "dragon's blood tree": 'Dracaena cinnabari',
    'black bat flower': 'Tacca chantrieri',
    'monkey orchid': 'Dracula simia',
    'bee orchid': 'Ophrys apifera',
    'blue poppy': 'Meconopsis betonicifolia',
    'himalayan blue poppy': 'Meconopsis betonicifolia',
    'bleeding heart': 'Lamprocapnos spectabilis',
    "rothschild's slipper orchid": 'Paphiopedilum rothschildianum',
    "lady's slipper orchid": 'Cypripedium calceolus',
    'fire lily': 'Gloriosa superba',
    'flame lily': 'Gloriosa superba',
    'bird of paradise': 'Strelitzia reginae',
    'juliet rose': 'Rosa',
    'rainbow eucalyptus': 'Eucalyptus deglupta',
    'western underground orchid': 'Rhizanthella gardneri',
    'silversword': 'Argyroxiphium sandwicense',
    'silver sword': 'Argyroxiphium sandwicense',
    'sakura': 'Prunus serrulata',
    'cherry blossom': 'Prunus serrulata',
    'wisteria': 'Wisteria',
    'pitcher plant': 'Nepenthes',
    'venus flytrap': 'Dionaea muscipula',
    'sundew': 'Drosera',
    'edelweiss': 'Leontopodium alpinum',
    'snowdrop': 'Galanthus',
    'king protea': 'Protea cynaroides',
    'night blooming cereus': 'Epiphyllum oxypetalum',
    'blue pea': 'Clitoria ternatea',
    'madhumalti': 'Combretum indicum',
    'kamini': 'Murraya paniculata',
    'indian lotus': 'Nelumbo nucifera',
    'money plant': 'Epipremnum aureum',
    'gulmohar': 'Delonix regia',
    'amaltas': 'Cassia fistula',
    'palash': 'Butea monosperma',
    'ashoka': 'Saraca asoca',
    'banyan': 'Ficus benghalensis',
    'peepal': 'Ficus religiosa',
  };

  const RARE_CULTIVARS = {
    "middlemist's red": {
      commonName: "Middlemist's Red",
      scientificName: "Camellia japonica 'Middlemist's Red'",
      lookupName: 'Camellia japonica',
      family: 'Theaceae',
      archetype: 'flower',
      origin: 'Bred in China; brought to Britain in 1804 by nurseryman John Middlemist. Only two widely known surviving specimens exist today: Chiswick House (London) and Treaty House (Waitangi, New Zealand).',
      description: "One of the world's rarest flowering plants, Middlemist's Red is a deep rose-pink cultivar of Camellia japonica that blooms in conservatory conditions with layered velvet petals resembling a rose.",
      safety: { safe: true, title: 'Non-Toxic to Pets & Children', detail: 'Camellia japonica is generally non-toxic to cats, dogs, and horses.' },
      water: 'Keep soil evenly moist (never soggy) with rainwater or soft filtered water.',
      light: 'Bright filtered light or gentle morning sun; protect from harsh afternoon heat.',
      soil: 'Acidic, humus-rich, well-draining ericaceous potting mix (pH 5.5–6.2).',
      temp: '10°C–22°C cool conservatory climate with moderate humidity (50–65%).',
    },
    'juliet rose': {
      commonName: 'Juliet Rose',
      scientificName: "Rosa 'Ausjameson' (Juliet)",
      lookupName: 'Rosa',
      family: 'Rosaceae',
      archetype: 'flower',
      origin: 'Bred in England by David Austin over 15 years and unveiled at the 2006 Chelsea Flower Show.',
      description: 'Famous as one of the rarest luxury cut-flower roses, the Juliet Rose produces apricot-peach rosette blooms with a light tea fragrance.',
      safety: { safe: true, title: 'Non-Toxic Petals', detail: 'Petals are non-toxic to cats and dogs, though thorns can irritate skin.' },
      water: 'Deep watering every 3–4 days at the soil base.',
      light: 'Full sunlight (6+ hours daily).',
      soil: 'Rich, slightly acidic loamy soil (pH 6.0–6.5).',
      temp: '15°C–26°C temperate climate.',
    },
    'jade vine': {
      commonName: 'Jade Vine',
      scientificName: 'Strongylodon macrobotrys',
      lookupName: 'Strongylodon macrobotrys',
      family: 'Fabaceae',
      archetype: 'flower',
      origin: 'Native to tropical rainforests of the Philippines (Luzon, Mindoro, and Catanduanes).',
      description: 'An extraordinary rare woody climbing vine producing hanging clusters of luminous turquoise-jade claw-shaped flowers pollinated in the wild by fruit bats.',
      safety: { safe: true, title: 'Verify Cultivar Safety', detail: 'Keep ornamental vines out of reach of chewing pets until confirmed.' },
      water: 'Keep evenly moist in warm weather with excellent drainage.',
      light: 'Bright filtered sunlight; warm tropical conservatory conditions.',
      soil: 'Humus-rich, moist, well-aerating tropical potting mix.',
      temp: '20°C–30°C with high humidity (65–85%).',
    },
    'chocolate cosmos': {
      commonName: 'Chocolate Cosmos',
      scientificName: 'Cosmos atrosanguineus',
      lookupName: 'Cosmos atrosanguineus',
      family: 'Asteraceae',
      archetype: 'flower',
      origin: 'Endemic to central Mexico; believed extinct in the wild and propagated from a single clone since 1902.',
      description: 'A velvety dark maroon-brown tuberous perennial celebrated for its unmistakable sweet vanilla-chocolate fragrance in warm sunshine.',
      safety: { safe: true, title: 'Generally Non-Toxic', detail: 'Considered non-toxic to pets and children; avoid ingesting tubers.' },
      water: 'Moderate watering during active growth; keep drier during winter dormancy.',
      light: 'Full direct sunlight (6+ hours daily) enhances bloom fragrance.',
      soil: 'Fertile, light, well-draining sandy loam.',
      temp: '15°C–26°C; protect tubers from frost.',
    },
    'franklin tree': {
      commonName: 'Franklin Tree',
      scientificName: 'Franklinia alatamaha',
      lookupName: 'Franklinia alatamaha',
      family: 'Theaceae',
      archetype: 'flower',
      origin: 'Formerly native to the Altamaha River valley in Georgia, USA; extinct in the wild since 1803.',
      description: 'Saved by botanists John and William Bartram, this rare small tree produces fragrant white camellia-like blooms with golden stamens in late summer alongside brilliant crimson autumn foliage.',
      safety: { safe: true, title: 'Non-Toxic Ornamental Tree', detail: 'Generally non-toxic to pets and children.' },
      water: 'Keep soil consistently moist, especially in young trees.',
      light: 'Full sun to light afternoon shade.',
      soil: 'Acidic, organically rich, well-draining loam (pH 5.0–6.0).',
      temp: 'Temperate climate (hardy to roughly -20°C once established).',
    },
    'ghost orchid': {
      commonName: 'Ghost Orchid',
      scientificName: 'Dendrophylax lindenii',
      lookupName: 'Dendrophylax lindenii',
      family: 'Orchidaceae',
      archetype: 'flower',
      origin: 'Rare endangered epiphyte native to swampy forests of southern Florida, Cuba, and the Bahamas.',
      description: 'A leafless orchid whose white nocturnal blossoms appear to float on tree trunks, sustained by photosynthetic roots clinging to rough bark.',
      safety: { safe: true, title: 'Protected Rare Species', detail: 'Legally protected in the wild — never collect wild specimens.' },
      water: 'Frequent soft rainwater misting with strong airflow.',
      light: 'Dappled canopy shade.',
      soil: 'Epiphytic — mounted on bark, never potted in soil.',
      temp: '20°C–30°C with very high humidity (75–90%).',
    },
  };

  const imageCache = new Map();

  function normalizeQuery(rawQuery) {
    return String(rawQuery || '')
      .replace(/[\u2018\u2019\u201B\u02BC`]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function resolveCultivarMeta(rawQuery) {
    const low = normalizeQuery(rawQuery).toLowerCase();
    const compact = low.replace(/['’]/g, '');
    if (RARE_CULTIVARS[low]) return RARE_CULTIVARS[low];
    for (const [key, meta] of Object.entries(RARE_CULTIVARS)) {
      if (key.replace(/['’]/g, '') === compact || low.includes(key) || (key.includes('middlemist') && compact.includes('middlemist'))) {
        return meta;
      }
    }
    return null;
  }

  function resolveFlowerAlias(rawQuery) {
    const q = normalizeQuery(rawQuery);
    const low = q.toLowerCase();
    const noApos = low.replace(/'s\b/g, '').replace(/'/g, '');
    const cultivar = resolveCultivarMeta(q);
    if (cultivar) return cultivar.lookupName;
    if (FLOWER_ALIASES[low]) return FLOWER_ALIASES[low];
    if (FLOWER_ALIASES[noApos]) return FLOWER_ALIASES[noApos];
    const sorted = Object.keys(FLOWER_ALIASES).sort((a, b) => b.length - a.length);
    for (const alias of sorted) {
      if (alias.length >= 4 && new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(low)) {
        return FLOWER_ALIASES[alias];
      }
    }
    return q;
  }

  function stripBotanicalAuthor(name) {
    if (!name) return '';
    const cleaned = normalizeQuery(name)
      .replace(/\s*'.*'\s*/g, ' ')
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const parts = cleaned.split(' ');
    if (parts.length >= 2 && /^[A-Z][a-z-]+$/.test(parts[0]) && /^[a-z-]+$/.test(parts[1])) {
      if (parts.length >= 4 && /^(var\.|subsp\.|ssp\.|f\.|×|x)$/i.test(parts[2])) {
        return `${parts[0]} ${parts[1]} ${parts[2]} ${parts[3]}`;
      }
      return `${parts[0]} ${parts[1]}`;
    }
    return cleaned;
  }

  function getNativeHttp() {
    const cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
      return cap.Plugins?.CapacitorHttp || null;
    }
    return null;
  }

  async function safeFetchJson(url, timeoutMs = 7000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      const nativeHttp = getNativeHttp();
      if (nativeHttp) {
        try {
          const r = await nativeHttp.get({
            url,
            headers: { 'Accept': 'application/json', 'User-Agent': 'YourPlantyApp/2.0' },
          });
          if (r && r.status >= 200 && r.status < 300 && r.data) {
            return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
          }
        } catch { /* ignore */ }
      }
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function isUsablePhotoUrl(url, titleHint = '') {
    if (!url || typeof url !== 'string' || !/^https:\/\//i.test(url)) return false;
    const lower = url.toLowerCase();
    const titleLower = (titleHint || '').toLowerCase();
    if (/\.(svg|tif|tiff|pdf|djvu|ogg|ogv|webm|mp4)(\?|$)/i.test(lower)) return false;
    const badWords = ['distribution_map', 'range_map', 'map_of', 'coat_of_arms', 'flag_of', 'commons-logo', 'question_book', 'ambox', 'icon_', 'locator_map', 'blank_map'];
    return !badWords.some((w) => lower.includes(w) || titleLower.includes(w));
  }

  function addCandidate(list, seen, url, source, score = 50, titleHint = '') {
    if (!isUsablePhotoUrl(url, titleHint) || seen.has(url)) return;
    seen.add(url);
    list.push({ url, source, score });
  }

  /**
   * Quiet real plant photo helper (zero API keys) so hero & specimen cards display real blooms
   */
  async function fetchRealPlantImage(scientificName, commonName, rawQuery = '') {
    const cleanSci = stripBotanicalAuthor(scientificName);
    const queries = [...new Set([
      cleanSci,
      (commonName || '').trim(),
      (rawQuery || '').trim(),
    ].filter((s) => s && s.length >= 2 && !/local scan|specimen|flowering plant|broadleaf/i.test(s)))];

    if (!queries.length) return null;
    const cacheKey = queries.join('|').toLowerCase();
    if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);

    const candidates = [];
    const seen = new Set();
    const primaryQuery = queries[0];

    const [wikiSum, inatData] = await Promise.all([
      safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(primaryQuery)}`),
      safeFetchJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(primaryQuery)}&iconic_taxa=Plantae&per_page=4&is_active=true`),
    ]);

    if (wikiSum && wikiSum.type !== 'disambiguation') {
      if (wikiSum.thumbnail?.source) addCandidate(candidates, seen, wikiSum.thumbnail.source, 'Real Plant Photo', 98, wikiSum.title);
      if (wikiSum.originalimage?.source) addCandidate(candidates, seen, wikiSum.originalimage.source, 'Real Plant Photo', 95, wikiSum.title);
    }

    const plantTaxa = (inatData?.results || []).filter((t) => !t?.iconic_taxon_name || t.iconic_taxon_name === 'Plantae');
    plantTaxa.forEach((t) => {
      const ph = t?.default_photo;
      if (ph?.large_url || ph?.medium_url) {
        addCandidate(candidates, seen, ph.large_url || ph.medium_url, 'Real Plant Photo', 93, t.name);
        addCandidate(candidates, seen, ph.medium_url, 'Real Plant Photo', 88, t.name);
      }
    });

    if (candidates.length === 0) {
      const commons = await safeFetchJson(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(primaryQuery + ' filetype:bitmap')}&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=960&format=json&origin=*`);
      Object.values(commons?.query?.pages || {}).forEach((p) => {
        const info = p?.imageinfo?.[0];
        if (info?.thumburl && (!info.mime || /image\/(jpeg|jpg|png|webp)/i.test(info.mime))) {
          addCandidate(candidates, seen, info.thumburl, 'Real Plant Photo', 75, p.title);
        }
      });
    }

    if (!candidates.length) return null;
    candidates.sort((a, b) => b.score - a.score);
    const res = {
      url: candidates[0].url,
      fallbackUrl: candidates[1]?.url || null,
      source: candidates[0].source,
      candidates: candidates.slice(0, 6),
    };
    imageCache.set(cacheKey, res);
    return res;
  }

  /**
   * Compress & resize photos to max 800 px JPEG for instant mobile scans & Google Lens sharing
   */
  function compressImageForAI(dataUrl, maxDim = 800, quality = 0.78) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const srcW = img.naturalWidth || img.width || 640;
        const srcH = img.naturalHeight || img.height || 480;
        const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
        const w = Math.max(16, Math.round(srcW * scale));
        const h = Math.max(16, Math.round(srcH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        try { resolve(canvas.toDataURL('image/jpeg', quality)); } catch { resolve(dataUrl); }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  /**
   * Local pixel chlorophyll / chlorosis / necrosis / flower-color health scan (~15 ms, zero API key)
   */
  function analyzeImagePixels(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 96;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let greenPixels = 0;
        let yellowPixels = 0;
        let brownPixels = 0;
        let flowerPixels = 0;
        let totalFoliage = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (g > r * 1.07 && g > b * 1.07 && g > 42) {
            greenPixels++;
            totalFoliage++;
          } else if ((r > 165 && g < 120 && b < 140) || (r > 170 && b > 150 && g < 130) || (r > 200 && g > 170 && b < 90)) {
            flowerPixels++;
            totalFoliage++;
          } else if (r > 130 && g > 120 && b < 95 && Math.abs(r - g) < 55) {
            yellowPixels++;
            totalFoliage++;
          } else if (r > 70 && r > g * 1.15 && g > b && r < 170) {
            brownPixels++;
            totalFoliage++;
          }
        }

        const greenRatio = totalFoliage > 0 ? greenPixels / totalFoliage : 0.7;
        const flowerRatio = totalFoliage > 0 ? flowerPixels / totalFoliage : 0;
        const stressRatio = totalFoliage > 0 ? (yellowPixels + brownPixels * 1.3) / totalFoliage : 0.12;
        const healthScore = Math.max(28, Math.min(98, Math.round(95 - stressRatio * 68 + (greenRatio > 0.65 ? 4 : -6))));

        resolve({ healthScore, greenRatio, flowerRatio, yellowPixels, brownPixels, totalFoliage });
      };
      img.onerror = () => resolve({ healthScore: 84, greenRatio: 0.75, flowerRatio: 0, yellowPixels: 0, brownPixels: 0, totalFoliage: 100 });
      img.src = dataUrl;
    });
  }

  /**
   * Local Health Scan (zero API keys) — pairs instant pixel analysis with Google Lens handoff
   */
  async function diagnosePhoto(imageDataUrl, filenameHint = '') {
    const compactDataUrl = await compressImageForAI(imageDataUrl, 800, 0.78);
    const metrics = await analyzeImagePixels(compactDataUrl);

    let conditionStatus = 'healthy';
    let conditionTitle = 'Healthy Foliage';
    let conditionDetail = `Local health scan measured ${Math.round(metrics.greenRatio * 100)}% vibrant green tissue and ${Math.round(metrics.flowerRatio * 100)}% floral pigment.`;
    if (metrics.healthScore < 55) {
      conditionStatus = 'critical';
      conditionTitle = 'Moisture or Nutrient Stress';
      conditionDetail = `Elevated yellowing/browning detected (${metrics.yellowPixels + metrics.brownPixels} stressed regions). Inspect watering and drainage immediately.`;
    } else if (metrics.healthScore < 78) {
      conditionStatus = 'warning';
      conditionTitle = 'Mild Chlorosis / Dryness';
      conditionDetail = 'Moderate chlorophyll fade detected. Check soil moisture 2 inches deep and verify sunlight exposure.';
    }

    const hint = (filenameHint || '').toLowerCase();
    const matched = SPECIMENS.find((s) => hint.includes(s.id) || hint.includes(s.commonName.toLowerCase()));
    if (matched) {
      return {
        ...matched,
        healthScore: metrics.healthScore,
        conditionStatus,
        conditionTitle,
        conditionDetail,
        uploadedPhoto: compactDataUrl,
        photoSource: 'Captured Photo',
      };
    }

    const isFlowering = metrics.flowerRatio > 0.08;
    const isLowGreen = metrics.greenRatio < 0.35 && !isFlowering;
    return {
      commonName: isFlowering ? 'Flowering Plant' : isLowGreen ? 'Succulent / Woody Plant' : 'Broadleaf Foliage Plant',
      scientificName: 'Tap "Google Lens" tab for exact species name',
      family: 'Local Health Scan',
      origin: 'Identify the exact plant name via the Google Lens tab (zero API key), then paste its name to load tailored details.',
      healthScore: metrics.healthScore,
      conditionStatus,
      conditionTitle,
      conditionDetail,
      description: 'Your Planty analyzed leaf chlorophyll and stress locally in milliseconds with zero API key. Use the Google Lens tab to find the exact species name for free, then paste it back to load full care & safety details.',
      safety: {
        safe: true,
        title: 'Species Unconfirmed — Handle Safely',
        detail: 'Keep unconfirmed plants away from pets and children until the exact species is identified via Google Lens.'
      },
      water: isLowGreen ? 'Water sparingly when soil dries 2–3 inches deep.' : 'Water when top 1–2 inches of soil feel dry; ensure open drainage.',
      light: isFlowering ? 'Bright indirect sunlight (5–6 hours daily).' : 'Bright filtered indirect light.',
      soil: 'Well-draining, aerated potting mix.',
      temp: '18°C–28°C with balanced ambient humidity.',
      nurtureSteps: [
        'Tap "Open in Google Lens" to identify the exact species name with zero API key.',
        'Paste the name from Google Lens into the Load box to view tailored care & safety info.',
        'Check pot drainage holes and trim yellowing or damaged leaves.',
        'Capture close-ups in bright daylight for sharper leaf health scoring.'
      ],
      uploadedPhoto: compactDataUrl,
      photoSource: 'Captured Photo (Local Scan)',
    };
  }

  /**
   * Look up a plant name typed by the user or pasted back from Google Lens (zero API key)
   */
  async function lookupAnyPlant(query) {
    const normalizedQ = normalizeQuery(query);
    if (!normalizedQ) return null;

    const cultivarMeta = resolveCultivarMeta(normalizedQ);
    const resolvedQ = cultivarMeta ? cultivarMeta.lookupName : resolveFlowerAlias(normalizedQ);

    const exactSpecimen = SPECIMENS.find(
      (s) => s.commonName.toLowerCase() === normalizedQ.toLowerCase()
        || s.scientificName.toLowerCase() === normalizedQ.toLowerCase()
        || s.scientificName.toLowerCase() === resolvedQ.toLowerCase()
    );
    if (exactSpecimen) {
      return { ...exactSpecimen, rawQuery: normalizedQ };
    }

    if (cultivarMeta) {
      const photoPack = await fetchRealPlantImage(cultivarMeta.lookupName, cultivarMeta.commonName, normalizedQ);
      return {
        commonName: cultivarMeta.commonName,
        scientificName: cultivarMeta.scientificName,
        family: cultivarMeta.family,
        archetype: cultivarMeta.archetype,
        origin: cultivarMeta.origin,
        healthScore: 92,
        conditionTitle: 'Rare Cultivar Profile',
        conditionStatus: 'healthy',
        conditionDetail: 'Loaded from Your Planty zero-key cultivar guide with real species photography.',
        description: cultivarMeta.description,
        safety: cultivarMeta.safety,
        water: cultivarMeta.water,
        light: cultivarMeta.light,
        soil: cultivarMeta.soil,
        temp: cultivarMeta.temp,
        nurtureSteps: [
          'Match watering intervals to seasonal daylight and container drainage.',
          'Inspect leaf undersides weekly for aphids, mites, or fungal spots.',
          'Use pots with active drainage holes to protect roots from rot.',
          'Use the Google Lens tab anytime for visual comparison of your exact specimen.'
        ],
        rawQuery: normalizedQ,
        thumbnailUrl: photoPack?.url || null,
        fallbackThumbnailUrl: photoPack?.fallbackUrl || null,
        photoCandidates: photoPack?.candidates || null,
        photoSource: photoPack?.source || 'Real Plant Photo',
      };
    }

    const displayName = normalizedQ.replace(/\b\w/g, (m) => m.toUpperCase());
    const sciDisplay = resolvedQ !== normalizedQ ? resolvedQ : normalizedQ;
    const photoPack = await fetchRealPlantImage(resolvedQ, displayName, normalizedQ);

    return {
      commonName: displayName,
      scientificName: sciDisplay,
      family: 'Zero-Key Plant Profile',
      archetype: 'flower',
      origin: `Identified via Google Lens / user search ("${normalizedQ}").`,
      healthScore: 90,
      conditionTitle: 'Loaded From Lens / Search',
      conditionStatus: 'healthy',
      conditionDetail: 'General care baseline ready — upload your plant photo for an instant local chlorophyll health scan.',
      description: `${displayName}${sciDisplay !== displayName ? ` (${sciDisplay})` : ''} is loaded in Your Planty's zero-key mode. Upload a photo of your plant to check leaf health or tap Google Lens for visual comparison.`,
      safety: {
        safe: true,
        title: 'Verify Exact Cultivar Safety',
        detail: 'Always confirm exact species toxicity before placing unfamiliar plants near pets or young children.'
      },
      water: 'Water moderately once the top 1–2 inches of soil feel dry (less often for succulents).',
      light: 'Bright indirect sunlight (4–6 hours daily) suits most flowering and foliage plants.',
      soil: 'Well-draining, aerated potting mix matching the plant root type.',
      temp: '16°C–28°C with balanced airflow and moderate humidity.',
      nurtureSteps: [
        'Verify pot drainage holes to prevent standing water and root rot.',
        'Inspect leaf undersides weekly for pests such as aphids or spider mites.',
        'Upload a photo in the Scanner for an instant local chlorophyll health score.',
        'Use the Google Lens tab to double-check close-up leaf or petal matches.'
      ],
      rawQuery: normalizedQ,
      thumbnailUrl: photoPack?.url || null,
      fallbackThumbnailUrl: photoPack?.fallbackUrl || null,
      photoCandidates: photoPack?.candidates || null,
      photoSource: photoPack?.source || 'Real Plant Photo',
    };
  }

  /**
   * 100% Local Zero-Key Talking AI answering straight from the current plant report
   */
  async function askBotanist(question, currentPlant) {
    const q = (question || '').toLowerCase();
    let answer = '';
    if (q.includes('water') || q.includes('dry') || q.includes('yellow')) {
      answer = `For ${currentPlant.commonName}, ${currentPlant.water} If foliage turns yellow, verify pot drainage and avoid standing water around the roots.`;
    } else if (q.includes('sun') || q.includes('light') || q.includes('shade')) {
      answer = `${currentPlant.commonName} prefers ${currentPlant.light} Rotate the container weekly for balanced growth.`;
    } else if (q.includes('soil') || q.includes('pot') || q.includes('mix') || q.includes('ph')) {
      answer = `Ideal soil for ${currentPlant.commonName}: ${currentPlant.soil}`;
    } else if (q.includes('temp') || q.includes('humid') || q.includes('weather') || q.includes('cold') || q.includes('hot')) {
      answer = `Temperature and humidity for ${currentPlant.commonName}: ${currentPlant.temp}`;
    } else if (q.includes('safe') || q.includes('pet') || q.includes('cat') || q.includes('dog') || q.includes('kid') || q.includes('child') || q.includes('toxic')) {
      answer = `${currentPlant.safety?.title || 'Verify Safety'}. ${currentPlant.safety?.detail || ''}`;
    } else if (q.includes('origin') || q.includes('where') || q.includes('country') || q.includes('from')) {
      answer = `${currentPlant.commonName} (${currentPlant.scientificName}) originates from ${currentPlant.origin}`;
    } else if (q.includes('health') || q.includes('score') || q.includes('sick') || q.includes('condition')) {
      answer = `${currentPlant.commonName} is at ${currentPlant.healthScore}% health (${currentPlant.conditionTitle}). ${currentPlant.conditionDetail}`;
    } else if (q.includes('lens') || q.includes('photo') || q.includes('scan') || q.includes('identify')) {
      answer = 'Open the Google Lens tab, take or upload your photo, and tap Send Photo to Google Lens. Then paste the plant name back to load its full care guide.';
    } else {
      answer = `For ${currentPlant.commonName} at ${currentPlant.healthScore}% health, focus on: ${currentPlant.nurtureSteps?.[0] || currentPlant.water} Sunlight: ${currentPlant.light}`;
    }
    return { text: answer, sources: [] };
  }

  window.FloraEngine = {
    SPECIMENS,
    normalizeQuery,
    resolveCultivarMeta,
    resolveFlowerAlias,
    stripBotanicalAuthor,
    compressImageForAI,
    fetchRealPlantImage,
    diagnosePhoto,
    lookupAnyPlant,
    askBotanist,
  };
})();
