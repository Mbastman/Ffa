(function () {
  "use strict";

  const STORAGE_KEY = "ff_prod_logs_v1";
  const ANGLER_KEY = "ff_kingluoto_angler_v1";
  const LANG_KEY = "ff_prod_lang_v1";
  const MODE_KEY = "ff_prod_mode_v1";
  const DEFAULTS_KEY = "ff_prod_defaults_v1";
  const FALLBACK_COORDS = { lat: 60.4675, lon: 22.0243 };
  const CLUSTER_M = 200;

  let species = "pike";
  let lang = localStorage.getItem(LANG_KEY) || "en";
  let mode = localStorage.getItem(MODE_KEY) || "simple";
  let angler = localStorage.getItem(ANGLER_KEY) || "";
  let gpsFix = null;
  let weather = { temp: null, wind: null, dir: "", cloud: null, press: null };

  const SP_META = {
    pike: { en: "Pike", fi: "Hauki", icon: "🦈", phLen: "85", defLure: "Soft Bait >20cm", phColor: "Firetiger" },
    perch: { en: "Perch", fi: "Ahven", icon: "🦓", phLen: "38", defLure: "Soft Bait <20cm", phColor: "Motoroil" },
    zander: { en: "Zander", fi: "Kuha", icon: "🗡️", phLen: "55", defLure: "Soft Bait <20cm", phColor: "Chartreuse" }
  };

  const TAG_LABELS = {
    reeds: { en: "🌿 Reeds", fi: "🌿 Ruovikko" },
    bladderwrack: { en: "🪸 Bladderwrack", fi: "🪸 Rakkolevä" },
    rock: { en: "🪨 Rocky Reef", fi: "🪨 Kivikko" },
    dropoff: { en: "📉 Drop-off", fi: "📉 Penkka" },
    slow: { en: "⏸️ Slow / Pauses", fi: "⏸️ Hidas / Pysäytykset" },
    steady: { en: "🔄 Steady", fi: "🔄 Tasainen" },
    fast: { en: "⚡ Fast", fi: "⚡ Nopea" }
  };

  const I18N = {
    en: {
      spPike: "🦈 Pike", spPerch: "🦓 Perch", spZander: "🗡️ Zander",
      lblNewEntry: "New Catch / Entry", lblSpot: "Spot (200 m Auto-Cluster)",
      lblWaterTemp: "Water Temp (°C) *", lblClarity: "Water Clarity", lblDepth: "Depth (m)",
      lblLure: "Lure Type", lblColor: "Lure Color",
      lblStructure: "Structure (multi-select)", lblRetrieve: "Retrieve (pick one)",
      stReeds: "🌿 Reeds", stWrack: "🪸 Bladderwrack", stRock: "🪨 Rocky Reef", stDrop: "📉 Drop-off",
      rtSlow: "⏸️ Slow / Pauses", rtSteady: "🔄 Steady", rtFast: "⚡ Fast",
      btnSave: "+ Save Entry", lblHistoryTitle: "Recorded Logs",
      tabLog: "📝 Log", tabAdvisor: "🧭 Advisor", tabTop5: "🏆 Top 5",
      btnSimple: "Simple", btnAdv: "Adv", setAngler: "👤 Set Angler",
      promptAngler: "Enter your Angler Name / Initials:",
      promptRename: "Rename this 200 m spot cluster:",
      errTemp: "Please enter water temperature (°C).",
      savedOk: "Saved!", copiedPin: "GPS pin copied!",
      copiedLogs: "Summary copied!", noLogs: "No logs yet for this species.", del: "Delete",
      topTitle: "TOP-5 CARD", noTopFish: "No measured fish logged yet for",
      upgradeAt: "Upgrade threshold", totalCm: "Total", gpsLocked: "GPS locked",
      autoClusterOpt: "📍 Auto-detect from live GPS (200 m)"
    },
    fi: {
      spPike: "🦈 Hauki", spPerch: "🦓 Ahven", spZander: "🗡️ Kuha",
      lblNewEntry: "Uusi saaliskirjaus", lblSpot: "Paikka (200 m ryhmitys)",
      lblWaterTemp: "Vedenlämpö (°C) *", lblClarity: "Veden kirkkaus", lblDepth: "Syvyys (m)",
      lblLure: "Viehetyyppi", lblColor: "Vieheen väri",
      lblStructure: "Rakenne (valitse 1 tai useampi)", lblRetrieve: "Uittonopeus (valitse yksi)",
      stReeds: "🌿 Ruovikko", stWrack: "🪸 Rakkolevä", stRock: "🪨 Kivikko", stDrop: "📉 Penkka",
      rtSlow: "⏸️ Hidas / Pysäytykset", rtSteady: "🔄 Tasainen", rtFast: "⚡ Nopea",
      btnSave: "+ Tallenna kirjaus", lblHistoryTitle: "Tallennetut kirjaukset",
      tabLog: "📝 Kirjaus", tabAdvisor: "🧭 Opas", tabTop5: "🏆 Top 5",
      btnSimple: "Perus", btnAdv: "Laaja", setAngler: "👤 Aseta kalastaja",
      promptAngler: "Syötä kalastajan nimi / nimikirjaimet:",
      promptRename: "Nimeä tämä 200 m ottipaikka:",
      errTemp: "Syötä veden lämpötila (°C).",
      savedOk: "Tallennettu!", copiedPin: "GPS-sijainti kopioitu!",
      copiedLogs: "Yhteenveto kopioitu!", noLogs: "Ei kirjauksia tälle lajille.", del: "Poista",
      topTitle: "TOP-5 KORTTI", noTopFish: "Ei mitattuja kaloja vielä:",
      upgradeAt: "Päivitysraja", totalCm: "Yhteensä", gpsLocked: "GPS lukittu",
      autoClusterOpt: "📍 Tunnista automaattisesti GPS:stä (200 m)"
    }
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function distMeters(lat1, lon1, lat2, lon2) {
    const r = Math.PI / 180;
    const dLat = (lat2 - lat1) * r;
    const dLon = (lon2 - lon1) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371000 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function findClusterWithin200m(lat, lon, logs) {
    let bestLog = null, bestLogDist = Infinity;
    logs.forEach((l) => {
      const g = l.gpsFix;
      if (g && typeof g.lat === "number" && typeof g.lon === "number") {
        const d = distMeters(lat, lon, g.lat, g.lon);
        if (d <= CLUSTER_M && d < bestLogDist) { bestLogDist = d; bestLog = l; }
      }
    });
    if (bestLog) {
      return {
        spotId: bestLog.spotId || ("c_" + bestLog.uid),
        spotEn: bestLog.spotEn,
        spotFi: bestLog.spotFi || bestLog.spotEn,
        isNew: false
      };
    }
    const existingClusters = new Set(logs.map((l) => l.spotId).filter(Boolean));
    const idx = existingClusters.size + 1;
    const id = "c_" + Math.round(lat * 10000) + "_" + Math.round(lon * 10000);
    return { spotId: id, spotEn: "Spot #" + idx, spotFi: "Paikka #" + idx, isNew: true };
  }

  async function autoNameFromOsm(entryKey, spotId, lat, lon) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&zoom=15`;
      const res = await fetch(url, { headers: { "Accept-Language": "fi,en" } });
      if (!res.ok) return;
      const data = await res.json();
      const a = data.address || {};
      const place = data.name || a.island || a.archipelago || a.bay || a.peninsula || a.water || a.hamlet || a.village || a.suburb || a.municipality;
      if (!place) return;
      const logs = loadLogs();
      let changed = false;
      logs.forEach((l) => {
        if (l.spotId === spotId || l.entryKey === entryKey) {
          l.spotEn = place;
          l.spotFi = place;
          changed = true;
        }
      });
      if (changed) saveLogs(logs, false);
    } catch (e) {}
  }

  function populateSpots() {
    const sel = $("spotSelect");
    if (!sel) return;
    const prev = sel.value;
    const ref = gpsFix || FALLBACK_COORDS;
    const logs = loadLogs();
    const map = new Map();
    logs.forEach((l) => {
      if (l.spotId && l.gpsFix && typeof l.gpsFix.lat === "number" && !map.has(l.spotId)) {
        map.set(l.spotId, {
          id: l.spotId,
          en: l.spotEn || l.spotId,
          fi: l.spotFi || l.spotEn || l.spotId,
          lat: l.gpsFix.lat,
          lon: l.gpsFix.lon
        });
      }
    });
    const clusters = Array.from(map.values()).map((c) => Object.assign({}, c, {
      nm: distMeters(ref.lat, ref.lon, c.lat, c.lon) / 1852
    })).sort((a, b) => a.nm - b.nm);

    let opts = `<option value="__auto__">${esc(I18N[lang].autoClusterOpt)}</option>`;
    opts += clusters.map((c) => `<option value="${esc(c.id)}">${esc(lang === "fi" ? c.fi : c.en)} • ${c.nm.toFixed(1)} NM</option>`).join("");
    sel.innerHTML = opts;
    if (prev && Array.from(sel.options).some((o) => o.value === prev)) sel.value = prev;
  }

  function refreshGps(notify) {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      gpsFix = { lat: pos.coords.latitude, lon: pos.coords.longitude, acc: Math.round(pos.coords.accuracy || 0) };
      const badge = $("gpsBadge");
      if (badge) badge.textContent = `📍 ${gpsFix.lat.toFixed(4)}°N, ${gpsFix.lon.toFixed(4)}°E`;
      populateSpots();
      refreshWeather();
      if (notify) $("saveStatus").textContent = "📍 " + I18N[lang].gpsLocked;
      if (window.FFProdAdvisor && window.FFProdAdvisor.render) window.FFProdAdvisor.render();
    }, () => {
      const badge = $("gpsBadge");
      if (badge && !gpsFix) badge.textContent = "📍 GPS off";
    }, { enableHighAccuracy: true, timeout: 8000 });
  }

  async function refreshWeather() {
    const ref = gpsFix || FALLBACK_COORDS;
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${ref.lat.toFixed(4)}&longitude=${ref.lon.toFixed(4)}&current=temperature_2m,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m&wind_speed_unit=ms`;
      const res = await fetch(url);
      const data = await res.json();
      const c = data.current || {};
      const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
      const dir = c.wind_direction_10m != null ? dirs[Math.round(c.wind_direction_10m / 45) % 8] : "";
      weather = { temp: c.temperature_2m, wind: c.wind_speed_10m, dir, cloud: c.cloud_cover, press: c.surface_pressure };
      $("wxTemp").textContent = weather.temp != null ? `${weather.temp.toFixed(1)}°C` : "--";
      $("wxWind").textContent = weather.wind != null ? `${weather.wind.toFixed(1)} ${dir}` : "--";
      $("wxCloud").textContent = weather.cloud != null ? `${weather.cloud}%` : "--";
      $("wxPress").textContent = weather.press != null ? `${Math.round(weather.press)}` : "--";
    } catch (e) {}
  }

  function loadLogs() {
    try { const a = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }

  function saveLogs(logs, skipSync) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    populateSpots();
    renderAll();
    if (!skipSync && window.FFProdSync && window.FFProdSync.pushAll) {
      window.FFProdSync.pushAll(logs);
    }
  }

  function updateAngler() {
    $("btnAngler").textContent = angler ? "👤 " + angler : I18N[lang].setAngler;
  }

  function askAngler() {
    const v = prompt(I18N[lang].promptAngler, angler);
    if (v !== null) {
      angler = v.trim();
      localStorage.setItem(ANGLER_KEY, angler);
      updateAngler();
      renderAll();
    }
  }

  function getSelectedStructures() {
    return Array.from(document.querySelectorAll("#structureChips .chip.active")).map((b) => b.dataset.val);
  }
  function getSelectedRetrieve() {
    const active = document.querySelector("#retrieveChips .chip.active");
    return active ? active.dataset.val : "";
  }
  function setChipSelections(structures, retrieve) {
    const stSet = new Set(structures || []);
    document.querySelectorAll("#structureChips .chip").forEach((b) => b.classList.toggle("active", stSet.has(b.dataset.val)));
    document.querySelectorAll("#retrieveChips .chip").forEach((b) => b.classList.toggle("active", b.dataset.val === retrieve));
  }

  function applySpeciesDefaults() {
    const m = SP_META[species];
    $("lblFishLen").textContent = (lang === "fi" ? m.fi + " pituus (cm)" : m.en + " Length (cm)");
    $("fishLen").placeholder = m.phLen;
    $("colorInput").placeholder = m.phColor;
    let defs = {};
    try { defs = JSON.parse(localStorage.getItem(DEFAULTS_KEY) || "{}"); } catch (e) {}
    const d = defs[species] || {};
    if (d.waterTemp != null) $("waterTemp").value = d.waterTemp;
    $("lureSelect").value = d.lure || m.defLure;
    $("colorInput").value = d.color || "";
    $("depthInput").value = d.depth || "";
    setChipSelections(d.structures || [], d.retrieve || "");
  }

  function setSpecies(sp) {
    species = sp;
    document.querySelectorAll(".sp-bar button").forEach((b) => b.classList.toggle("active", b.dataset.sp === sp));
    applySpeciesDefaults();
    renderAll();
  }

  function setMode(m) {
    mode = m === "adv" ? "adv" : "simple";
    localStorage.setItem(MODE_KEY, mode);
    document.body.classList.toggle("mode-adv", mode === "adv");
    $("btnSimple").classList.toggle("active", mode === "simple");
    $("btnAdv").classList.toggle("active", mode === "adv");
  }

  function setLang(l) {
    lang = l === "fi" ? "fi" : "en";
    localStorage.setItem(LANG_KEY, lang);
    $("btnEn").classList.toggle("active", lang === "en");
    $("btnFi").classList.toggle("active", lang === "fi");
    const d = I18N[lang];
    Object.keys(d).forEach((k) => { if ($(k)) $(k).textContent = d[k]; });
    populateSpots();
    updateAngler();
    applySpeciesDefaults();
    renderAll();
  }

  function handleSave() {
    if (!angler) askAngler();
    const t = parseFloat($("waterTemp").value);
    if (isNaN(t)) { $("saveStatus").textContent = I18N[lang].errTemp; $("waterTemp").focus(); return; }
    const len = parseInt($("fishLen").value, 10) || 0;
    const lure = $("lureSelect").value;
    const color = $("colorInput").value.trim();
    const depth = mode === "adv" ? $("depthInput").value.trim() : "";
    const structures = getSelectedStructures();
    const retrieve = getSelectedRetrieve();
    const logs = loadLogs();

    const chosenId = mode === "adv" ? $("spotSelect").value : "__auto__";
    let spotInfo = { spotId: "manual_" + Date.now(), spotEn: "Uncharted Spot", spotFi: "Merkitsemätön paikka", isNew: false };
    let fixObj = gpsFix ? Object.assign({}, gpsFix) : null;

    if (chosenId && chosenId !== "__auto__") {
      const existing = logs.find((x) => x.spotId === chosenId);
      if (existing) {
        spotInfo = { spotId: existing.spotId, spotEn: existing.spotEn, spotFi: existing.spotFi || existing.spotEn, isNew: false };
        if (!fixObj && existing.gpsFix) fixObj = { lat: existing.gpsFix.lat, lon: existing.gpsFix.lon };
      }
    } else if (gpsFix) {
      spotInfo = findClusterWithin200m(gpsFix.lat, gpsFix.lon, logs);
      fixObj = Object.assign({}, gpsFix);
    }

    let defs = {};
    try { defs = JSON.parse(localStorage.getItem(DEFAULTS_KEY) || "{}"); } catch (e) {}
    defs[species] = { waterTemp: t, lure, color, depth, structures, retrieve };
    localStorage.setItem(DEFAULTS_KEY, JSON.stringify(defs));

    const entryKey = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    const entry = {
      entryKey,
      uid: Date.now(),
      timestamp: new Date().toISOString(),
      angler: angler || "Team",
      species,
      spotId: spotInfo.spotId,
      spotEn: spotInfo.spotEn,
      spotFi: spotInfo.spotFi,
      gpsFix: fixObj ? Object.assign({}, fixObj, { angler: angler || "Team", species, structures, retrieve }) : null,
      waterTemp: t,
      fishLen: len,
      clarity: $("claritySelect").value,
      depth,
      lure,
      color,
      structures,
      retrieve,
      weather: Object.assign({}, weather)
    };

    logs.unshift(entry);
    saveLogs(logs, false);
    $("fishLen").value = "";
    $("saveStatus").textContent = I18N[lang].savedOk;

    if (spotInfo.isNew && gpsFix) {
      autoNameFromOsm(entryKey, spotInfo.spotId, gpsFix.lat, gpsFix.lon);
    }
  }

  function renderLogs() {
    const d = I18N[lang];
    const m = SP_META[species];
    const filtered = loadLogs().filter((l) => (l.species || "pike") === species);
    $("lblHistoryTitle").textContent = `${m.icon} ${d.lblHistoryTitle} (${filtered.length})`;
    const list = $("logList");
    list.innerHTML = "";
    if (!filtered.length) {
      list.innerHTML = `<p style="color:var(--mut);font-size:.84rem;margin:4px 0;">${d.noLogs}</p>`;
      return;
    }
    filtered.forEach((l) => {
      const div = document.createElement("div");
      div.className = "log-item";
      const dt = new Date(l.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
      const spotLabel = lang === "fi" ? (l.spotFi || l.spotEn) : (l.spotEn || l.spotFi);
      let tags = `<span class="tag">🌡️ ${l.waterTemp}°C</span>`;
      if (l.fishLen > 0) tags += `<span class="tag tag-fish">🐟 ${l.fishLen} cm</span>`;
      if (l.lure) tags += `<span class="tag">🎣 ${esc(l.lure)}</span>`;
      if (l.color) tags += `<span class="tag">🎨 ${esc(l.color)}</span>`;
      (l.structures || []).forEach((st) => { if (TAG_LABELS[st]) tags += `<span class="tag">${TAG_LABELS[st][lang]}</span>`; });
      if (l.retrieve && TAG_LABELS[l.retrieve]) tags += `<span class="tag">${TAG_LABELS[l.retrieve][lang]}</span>`;
      div.innerHTML = `
        <div class="log-top">
          <div class="log-spot" style="cursor:pointer;" title="Tap to rename spot">${esc(spotLabel)} ✎</div>
          <button type="button" class="btn btn-danger btn-small" data-del="${esc(l.entryKey)}">${d.del}</button>
        </div>
        <div class="log-meta">${esc(dt)} • 👤 ${esc(l.angler || "Team")}</div>
        <div class="log-tags">${tags}</div>
      `;
      div.querySelector(".log-spot").addEventListener("click", () => {
        const nextName = prompt(d.promptRename, spotLabel);
        if (nextName && nextName.trim()) {
          const trimmed = nextName.trim();
          const all = loadLogs();
          all.forEach((item) => {
            if (item.spotId === l.spotId) { item.spotEn = trimmed; item.spotFi = trimmed; }
          });
          saveLogs(all, false);
        }
      });
      div.querySelector("[data-del]").addEventListener("click", () => {
        const next = loadLogs().filter((x) => x.entryKey !== l.entryKey);
        saveLogs(next, true);
        if (window.FFProdSync && window.FFProdSync.deleteEntry) window.FFProdSync.deleteEntry(l.entryKey);
      });
      list.appendChild(div);
    });
  }

  function renderTop5() {
    const d = I18N[lang];
    const m = SP_META[species];
    const curYear = new Date().getFullYear();
    const catches = loadLogs().filter((l) => (l.species || "pike") === species && l.fishLen > 0 && new Date(l.timestamp).getFullYear() === curYear);
    const byAngler = {};
    catches.forEach((c) => {
      const name = c.angler || "Team";
      if (!byAngler[name]) byAngler[name] = [];
      byAngler[name].push(c);
    });
    const board = Object.keys(byAngler).map((name) => {
      const sorted = byAngler[name].sort((a, b) => b.fishLen - a.fishLen).slice(0, 5);
      const total = sorted.reduce((sum, f) => sum + f.fishLen, 0);
      return { name, top5: sorted, total };
    }).sort((a, b) => b.total - a.total);

    let html = `<div class="card-title"><span>🏆 ${curYear} ${d.topTitle} — ${m.icon} ${lang === "fi" ? m.fi : m.en}</span></div>`;
    if (!board.length) {
      html += `<p style="color:var(--mut);font-size:.86rem;margin:4px 0;">${d.noTopFish} ${lang === "fi" ? m.fi : m.en}.</p>`;
    } else {
      board.forEach((row, i) => {
        const pills = row.top5.map((f) => `<span class="tag tag-fish">${f.fishLen} cm</span>`).join(" ");
        const minUp = row.top5.length === 5 ? ` • ${d.upgradeAt}: &gt; ${row.top5[4].fishLen} cm` : ` • (${row.top5.length}/5)`;
        html += `
          <div class="log-item">
            <div class="log-top">
              <div class="log-spot">#${i + 1} 👤 ${esc(row.name)}</div>
              <strong style="color:#86efac;font-size:.95rem;">${d.totalCm}: ${row.total} cm</strong>
            </div>
            <div class="log-meta">${row.top5.length}/5 fish${minUp}</div>
            <div class="log-tags">${pills}</div>
          </div>
        `;
      });
    }
    $("top5Box").innerHTML = html;
  }

  function renderAll() {
    renderLogs();
    renderTop5();
    if (window.FFProdAdvisor && window.FFProdAdvisor.render) window.FFProdAdvisor.render();
  }

  function switchTab(tab) {
    $("viewLog").classList.toggle("active", tab === "log");
    $("viewAdvisor").classList.toggle("active", tab === "adv");
    $("viewTop5").classList.toggle("active", tab === "top5");
    $("tabLog").classList.toggle("active", tab === "log");
    $("tabAdvisor").classList.toggle("active", tab === "adv");
    $("tabTop5").classList.toggle("active", tab === "top5");
    renderAll();
    if (tab === "adv" && window.FFProdAdvisor && window.FFProdAdvisor.invalidateMap) {
      setTimeout(() => window.FFProdAdvisor.invalidateMap(), 60);
    }
  }

  window.FFProd = {
    getSpecies: () => species,
    getLang: () => lang,
    getLogs: loadLogs,
    setLogsFromSync: (logs) => saveLogs(logs, true),
    getGpsFix: () => gpsFix,
    refreshGps: () => refreshGps(true),
    FALLBACK_COORDS,
    SP_META,
    TAG_LABELS
  };

  document.querySelectorAll("#structureChips .chip").forEach((b) => b.addEventListener("click", () => b.classList.toggle("active")));
  document.querySelectorAll("#retrieveChips .chip").forEach((b) => {
    b.addEventListener("click", () => {
      const was = b.classList.contains("active");
      document.querySelectorAll("#retrieveChips .chip").forEach((x) => x.classList.remove("active"));
      if (!was) b.classList.add("active");
    });
  });

  $("btnAngler").addEventListener("click", askAngler);
  $("btnSimple").addEventListener("click", () => setMode("simple"));
  $("btnAdv").addEventListener("click", () => setMode("adv"));
  $("btnEn").addEventListener("click", () => setLang("en"));
  $("btnFi").addEventListener("click", () => setLang("fi"));
  document.querySelectorAll(".sp-bar button").forEach((b) => b.addEventListener("click", () => setSpecies(b.dataset.sp)));
  $("btnRefreshGps").addEventListener("click", () => refreshGps(true));
  $("btnRefreshWx").addEventListener("click", refreshWeather);
  $("btnCopyPin").addEventListener("click", () => {
    const ref = gpsFix || FALLBACK_COORDS;
    const txt = `Fishing Spot: https://maps.google.com/?q=${ref.lat.toFixed(5)},${ref.lon.toFixed(5)}`;
    if (navigator.clipboard) navigator.clipboard.writeText(txt);
    $("saveStatus").textContent = I18N[lang].copiedPin;
  });
  $("btnCopy").addEventListener("click", () => {
    const lines = loadLogs().filter((l) => (l.species || "pike") === species)
      .map((l) => `${l.timestamp.slice(0, 10)} | ${l.angler} | ${l.spotEn} | ${l.waterTemp}C | ${l.fishLen}cm | ${l.lure} ${l.color}`);
    if (navigator.clipboard) navigator.clipboard.writeText(lines.join("\n"));
    $("saveStatus").textContent = I18N[lang].copiedLogs;
  });
  $("btnCsv").addEventListener("click", () => {
    const rows = [["timestamp", "angler", "species", "spot", "water_temp", "fish_len", "lure", "color", "structures", "retrieve"]];
    loadLogs().forEach((l) => rows.push([l.timestamp, l.angler, l.species, l.spotEn, l.waterTemp, l.fishLen, l.lure, l.color, (l.structures || []).join("+"), l.retrieve || ""]));
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `fishing-friend-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });
  $("btnSave").addEventListener("click", handleSave);
  $("tabLog").addEventListener("click", () => switchTab("log"));
  $("tabAdvisor").addEventListener("click", () => switchTab("adv"));
  $("tabTop5").addEventListener("click", () => switchTab("top5"));

  populateSpots();
  setMode(mode);
  setLang(lang);
  refreshGps(false);
  refreshWeather();
})();
