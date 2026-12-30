(function () {
  "use strict";

  const MODE_KEY = "ff_advisor_mode_v1";
  const LAYER_KEY = "ff_advisor_layer_v1";
  let selectedMode = localStorage.getItem(MODE_KEY) || "auto";
  let mapLayerMode = localStorage.getItem(LAYER_KEY) || "chart";

  let mapInstance = null;
  let baseTileLayer = null;
  let seamarkLayer = null;
  let markersLayer = null;
  let hasFittedInitialBounds = false;

  const SPOT_PROFILES = {
    S01: {
      zone: "A",
      distNm: "0.2 NM",
      exposed: ["N", "NW", "W"],
      sheltered: ["E", "SE", "S"],
      coldBase: 88,
      warmBase: 82,
      summerBase: 74,
      depthEn: "1.2–3.2 m",
      depthFi: "1,2–3,2 m",
      tacticEn: "Fan-cast shallow weed-to-rock transitions with slow-sinking jerkbaits or 18–22 cm shads.",
      tacticFi: "Heitä viuhkana kasvuston ja kivikon rajaa hitaasti uppoavilla jerkeillä tai 18–22 cm kumeilla."
    },
    S02: {
      zone: "A",
      distNm: "0.2 NM",
      exposed: ["E", "NE", "SE"],
      sheltered: ["W", "NW", "SW"],
      coldBase: 76,
      warmBase: 74,
      summerBase: 72,
      depthEn: "1.5–3.5 m",
      depthFi: "1,5–3,5 m",
      tacticEn: "Drift with the strait flow and work mid-channel bladderwrack patches.",
      tacticFi: "Ajelehdi salmen virran mukana ja kalasta keskiväylän rakkolevälaikut."
    },
    S03: {
      zone: "A",
      distNm: "0.5 NM",
      exposed: ["W", "SW", "NW"],
      sheltered: ["E", "NE"],
      coldBase: 92,
      warmBase: 84,
      summerBase: 78,
      depthEn: "1.0–2.8 m",
      depthFi: "1,0–2,8 m",
      tacticEn: "Prime cold-water staging funnel; pause twitchbaits 3–5s outside reed points.",
      tacticFi: "Huippupaikka kylmään veteen; pysäytä twitchbaitit 3–5 s ruovikonkärkien edustalla."
    },
    S04: {
      zone: "A",
      distNm: "0.6 NM",
      exposed: ["S", "SE", "E"],
      sheltered: ["N", "NW", "W"],
      coldBase: 75,
      warmBase: 77,
      summerBase: 75,
      depthEn: "2.0–4.2 m",
      depthFi: "2,0–4,2 m",
      tacticEn: "Keep boat over 5 m and cast shallow onto the 2 m rock shelf, working lures down-slope.",
      tacticFi: "Pidä vene 5 m vedessä ja heitä matalaan 2 m kivikkoon uittaen viehettä rinnettä alas."
    },
    S05: {
      zone: "A",
      distNm: "0.6 NM",
      exposed: ["N", "NW", "W"],
      sheltered: ["S", "SE", "E"],
      coldBase: 74,
      warmBase: 78,
      summerBase: 76,
      depthEn: "1.8–3.8 m",
      depthFi: "1,8–3,8 m",
      tacticEn: "Target the leeward side of submerged humps where baitfish stack out of current.",
      tacticFi: "Kalasta vedenalaisten pakkojen suojanpuoli, johon syöttikala kerääntyy."
    },
    S06: {
      zone: "A",
      distNm: "0.5 NM",
      exposed: ["S", "SW", "SE"],
      sheltered: ["N", "NE"],
      coldBase: 72,
      warmBase: 75,
      summerBase: 77,
      depthEn: "2.2–4.5 m",
      depthFi: "2,2–4,5 m",
      tacticEn: "Work channel shoulders with 20–24 cm paddle-tail shads on 10–15 g heads.",
      tacticFi: "Haravoi väylän penkkoja 20–24 cm lapiopyrstökumeilla (10–15 g pää)."
    },
    S07: {
      zone: "A",
      distNm: "0.7 NM",
      exposed: ["S", "SW"],
      sheltered: ["N", "NW", "NE", "E"],
      coldBase: 86,
      warmBase: 73,
      summerBase: 68,
      depthEn: "0.8–2.2 m",
      depthFi: "0,8–2,2 m",
      tacticEn: "Best in cold water or heavy northerly wind; fish shallow weed pockets slowly.",
      tacticFi: "Parhaimmillaan kylmässä vedessä tai kovalla pohjoistuulella; kalasta matalat taskut hitaasti."
    },
    S08: {
      zone: "B",
      distNm: "1.1 NM",
      exposed: ["W", "SW", "NW"],
      sheltered: ["E", "SE"],
      coldBase: 80,
      warmBase: 91,
      summerBase: 86,
      depthEn: "2.0–4.8 m",
      depthFi: "2,0–4,8 m",
      tacticEn: "Top post-spawn highway; cast parallel to the 2.5–3.5 m bladderwrack edge.",
      tacticFi: "Huippuluokan siirtymäreitti; heitä 2,5–3,5 m rakkoleväpenkan suuntaisesti."
    },
    S09: {
      zone: "B",
      distNm: "1.1 NM",
      exposed: ["E", "NE", "SE"],
      sheltered: ["W", "SW", "NW"],
      coldBase: 82,
      warmBase: 90,
      summerBase: 84,
      depthEn: "1.8–4.0 m",
      depthFi: "1,8–4,0 m",
      tacticEn: "Long drifts across the shelf; spinnerbaits and gliders excel over mixed rock/weed.",
      tacticFi: "Pitkät ajelehtimiset penkan yli; spinnerbaitit ja liukujerkit toimivat kivikon ja kasvuston päällä."
    },
    S10: {
      zone: "B",
      distNm: "1.1 NM",
      exposed: ["N", "NW", "NE"],
      sheltered: ["S", "SW", "SE"],
      coldBase: 73,
      warmBase: 81,
      summerBase: 80,
      depthEn: "2.0–4.5 m",
      depthFi: "2,0–4,5 m",
      tacticEn: "Focus on windward reef tips where current pushes baitfish into ambush zones.",
      tacticFi: "Keskity tuulenpuolen riutankärkiin, joihin virtaus painaa syöttikalaa."
    },
    S11: {
      zone: "B",
      distNm: "1.0 NM",
      exposed: ["S", "SE", "SW"],
      sheltered: ["N", "NW", "NE"],
      coldBase: 75,
      warmBase: 80,
      summerBase: 78,
      depthEn: "1.8–3.8 m",
      depthFi: "1,8–3,8 m",
      tacticEn: "Reliable shelter in strong southerly gales; work both island shorelines systematically.",
      tacticFi: "Varma suojapaikka kovalla etelätuulella; kalasta molemmat saarenrannat tarkasti."
    },
    S12: {
      zone: "B",
      distNm: "1.6 NM",
      exposed: ["S", "SE", "E"],
      sheltered: ["N", "NW", "W"],
      coldBase: 79,
      warmBase: 79,
      summerBase: 74,
      depthEn: "1.2–3.0 m",
      depthFi: "1,2–3,0 m",
      tacticEn: "Cover water quickly with shallow-running shads or spinnerbaits over 1.5–2.5 m flats.",
      tacticFi: "Haravoi aluetta nopeasti matalauintisilla kumeilla tai spinnerbaiteilla 1,5–2,5 m matalikolla."
    },
    S13: {
      zone: "C",
      distNm: "2.2 NM",
      exposed: ["W", "SW", "NW", "N"],
      sheltered: ["E", "SE"],
      coldBase: 68,
      warmBase: 89,
      summerBase: 93,
      depthEn: "3.0–6.5 m",
      depthFi: "3,0–6,5 m",
      tacticEn: "Big-fish magnet in warm/summer water; count down 22–26 cm shads along the 4–5 m break.",
      tacticFi: "Suurhaukien magneetti lämpimässä/kesävedessä; upota 22–26 cm kumeja 4–5 m penkkaan."
    },
    S14: {
      zone: "C",
      distNm: "1.9 NM",
      exposed: ["N", "NW", "W"],
      sheltered: ["S", "SE", "E"],
      coldBase: 72,
      warmBase: 88,
      summerBase: 90,
      depthEn: "2.5–5.5 m",
      depthFi: "2,5–5,5 m",
      tacticEn: "Position up-current and swing heavy softbaits across the deep strait throat.",
      tacticFi: "Ankkuroi tai jarruta ylävirtaan ja uita painavia kumeja salmen nielun poikki."
    },
    S15: {
      zone: "C",
      distNm: "2.4 NM",
      exposed: ["W", "NW", "N", "E"],
      sheltered: ["S", "SW"],
      coldBase: 66,
      warmBase: 83,
      summerBase: 87,
      depthEn: "2.5–5.5 m",
      depthFi: "2,5–5,5 m",
      tacticEn: "Target current seams and rocky points on the downwind end of the channel.",
      tacticFi: "Kalasta virran saumat ja kallioiset niemenkärjet väylän tuulenpuoleisessa päässä."
    },
    S16: {
      zone: "C",
      distNm: "1.9 NM",
      exposed: ["S", "SE", "SW"],
      sheltered: ["N", "NW", "NE"],
      coldBase: 70,
      warmBase: 82,
      summerBase: 85,
      depthEn: "2.2–5.0 m",
      depthFi: "2,2–5,0 m",
      tacticEn: "Ideal on moderate N/NW winds; work the 3–4.5 m break with weighted shads.",
      tacticFi: "Ihanteellinen pohjois-/luoteistuulella; kalasta 3–4,5 m penkka painotetuilla kumeilla."
    }
  };

  const TXT = {
    en: {
      title: "🧭 Tactical Spot & Lure Advisor",
      modeLabel: "Season / Water Regime",
      modes: {
        auto: "🤖 Auto (From Latest Logged Water Temp)",
        cold: "❄️ Cold Spring (< 11.5°C — Pre/Early Post-Spawn)",
        warm: "🌿 Late May Post-Spawn (> 13.0°C — Transition & Reefs)",
        summer: "☀️🍂 Summer / Autumn (Deep Structure & Baitfish)"
      },
      tileWind: "Live Wind",
      tileSky: "Sky / Light",
      tileTemp: "Latest Water",
      tileLogs: "Logged Fish",
      lureHeader: "🎯 Live Lure & Color Call",
      topColorLabel: "Top Logged Color:",
      noTopColor: "None logged yet (weather baseline)",
      regimeColdNote: "Cold Water (<11.5°C): Big females hold in warm, shallow dark-bottom bays (Zone A & inner B). Midday sun (11:00–16:00) is prime.",
      regimeWarmNote: "Warm Post-Spawn (>13.0°C): Pike disperse onto windward bladderwrack shelves, current straits, and 2.5–5.5m drops (Zone B & C). Dawn & dusk peak.",
      regimeSummerNote: "Summer / Autumn: Target current-swept straits, steep outer drop-offs, and baitfish schools along deeper edges.",
      mapHeader: "🗺️ Top 4 Marine Chart",
      btnChart: "🗺️ Chart",
      btnSat: "🛰️ Sat",
      btnMe: "🎯 Me",
      mapLegend: "🔵 You • #1–#4 Top Ranked (tap any pin for depth & tactic)",
      depthLbl: "Target Depth:",
      tacticLbl: "Tactic:",
      youLabel: "🔵 Your Boat Position",
      baseLabel: "[B] Kingluoto Base Dock"
    },
    fi: {
      title: "🧭 Taktinen Ottipaikka- & Vieheopas",
      modeLabel: "Kausi / Vedenlämpötila-alue",
      modes: {
        auto: "🤖 Automaattinen (Viimeisin kirjattu vedenlämpö)",
        cold: "❄️ Kylmä kevät (< 11,5°C — Kutu / aikainen kudunjälkeinen)",
        warm: "🌿 Loppukevät (> 13,0°C — Siirtymäpenkat & rakkolevä)",
        summer: "☀️🍂 Kesä / Syksy (Syvät penkat & syöttikalaparvet)"
      },
      tileWind: "Tuuli nyt",
      tileSky: "Taivas / Valo",
      tileTemp: "Viimeisin vesi",
      tileLogs: "Kirjatut kalat",
      lureHeader: "🎯 Viehe- & Värisuositus nyt",
      topColorLabel: "Paras kirjattu väri:",
      noTopColor: "Ei vielä kalakirjauksia (sääperusteinen)",
      regimeColdNote: "Kylmä vesi (<11,5°C): Isot naaraat pysyvät matalissa, tummapohjaisissa lahdissa (Alue A & sisä-B). Keskipäivän aurinko (11–16) on parasta aikaa.",
      regimeWarmNote: "Lämmin kudunjälkeinen (>13,0°C): Hauet siirtyvät tuulenpuolen rakkoleväpenkoille ja salmiin (Alue B & C). Aamu ja ilta parhaita.",
      regimeSummerNote: "Kesä / Syksy: Keskity virtaaviin salmiin, jyrkkiin ulkopenkkoihin ja syöttikalaparvien reunoihin.",
      mapHeader: "🗺️ Top 4 Merikartta",
      btnChart: "🗺️ Kartta",
      btnSat: "🛰️ Satelliitti",
      btnMe: "🎯 Minä",
      mapLegend: "🔵 Veneesi • #1–#4 Parhaat paikat (napauta kohdetta)",
      depthLbl: "Kohdesyvyys:",
      tacticLbl: "Taktiikka:",
      youLabel: "🔵 Veneesi sijainti",
      baseLabel: "[B] Kingluoto Kotilaituri"
    }
  };

  function getEffectiveRegime(latestTemp) {
    if (selectedMode !== "auto") return selectedMode;
    if (latestTemp != null && !isNaN(latestTemp) && latestTemp < 11.5) return "cold";
    return "warm";
  }

  function getTopLoggedColor(logs) {
    const counts = {};
    logs.forEach((l) => {
      if ((l.fishLen || 0) > 0 && l.color && l.color.trim()) {
        const c = l.color.trim();
        counts[c] = (counts[c] || 0) + 1;
      }
    });
    let best = null;
    let max = 0;
    Object.keys(counts).forEach((k) => {
      if (counts[k] > max) {
        max = counts[k];
        best = `${k} (${max})`;
      }
    });
    return best;
  }

  function buildTacticalAdvice(lang, regime, wx) {
    const cloud = wx && wx.cloud != null ? wx.cloud : 40;
    const wind = wx && wx.windSpeed != null ? wx.windSpeed : 4;
    const isOvercast = cloud >= 60;
    const isWindy = wind >= 5.0;

    if (lang === "fi") {
      const colorRec = isOvercast
        ? "Pilvinen / hämärä (≥60%): Firetiger, Papukaija, Chartreuse/valkoinen tai kirkas oranssi vatsa."
        : "Aurinkoinen / kirkas (<60%): Luonnonvärit — Silakka (sininen/hopea), Särki, Ahven tai Motor Oil UV.";

      let lureRec = "";
      if (regime === "cold") {
        lureRec = "15–20 cm suspending-jerkki, twitchbait tai matalauintinen kumi 3–6 sekunnin pysäytyksillä.";
      } else if (regime === "summer") {
        lureRec = isWindy
          ? "22–26 cm lapio- tai sirppipyrstö (15–20 g pää) sekä raskaat spinnerbaitit tuulenpuolen penkoille."
          : "Liukupainotetut kumit (10–15 g) ja syvännevaaput 3–6 m penkkojen reunassa.";
      } else {
        lureRec = isWindy
          ? "20–25 cm lapio- tai sirppipyrstö (10–18 g) ja spinnerbait tuulenpuolen rakkoleväreunoille."
          : "Hitaasti uppoava jerkki (15–17 cm) tai matalarigattu 20–24 cm kumi pitkillä liu'uilla.";
      }
      return { colorRec, lureRec };
    } else {
      const colorRec = isOvercast
        ? "Overcast / Low Light (≥60%): Firetiger, Parrot, Chartreuse/White, or bright orange belly."
        : "Sunny / Bright (<60%): Natural forage — Baltic Herring (blue/silver), Roach, Perch, or Motor Oil UV.";

      let lureRec = "";
      if (regime === "cold") {
        lureRec = "15–20 cm suspending jerkbait, twitchbait, or shallow-rigged shad with 3–6s dead pauses.";
      } else if (regime === "summer") {
        lureRec = isWindy
          ? "22–26 cm paddle/curly-tail shad (15–20 g head) & heavy spinnerbaits on windward drops."
          : "Weighted soft shads (10–15 g) & deep-diving crankbaits along 3–6 m drop-offs.";
      } else {
        lureRec = isWindy
          ? "20–25 cm paddle-tail shad (10–18 g) & spinnerbaits worked across windward bladderwrack."
          : "Slow-sinking jerkbait (15–17 cm) or shallow-rigged 20–24 cm shad with long glides.";
      }
      return { colorRec, lureRec };
    }
  }

  function scoreAllSpots(spots, logs, wx, regime, distances) {
    const windSpeed = wx && wx.windSpeed != null ? wx.windSpeed : 4.0;
    const windDir = wx && wx.windCompass ? wx.windCompass : "";

    const catchBySpot = {};
    logs.forEach((l) => {
      if (l.spotId && (l.fishLen || 0) > 0) {
        catchBySpot[l.spotId] = (catchBySpot[l.spotId] || 0) + 1;
      }
    });

    const scored = spots
      .filter((s) => SPOT_PROFILES[s.id])
      .map((s) => {
        const p = SPOT_PROFILES[s.id];
        let score = regime === "cold" ? p.coldBase : (regime === "summer" ? p.summerBase : p.warmBase);

        if (s.top) score += 3;

        if (windDir) {
          if (windSpeed >= 8.0) {
            if (p.sheltered.includes(windDir)) score += 9;
            else if (p.exposed.includes(windDir)) score -= 8;
          } else if (windSpeed >= 2.5) {
            if (p.exposed.includes(windDir)) score += 7;
          }
        }

        const caught = catchBySpot[s.id] || 0;
        if (caught > 0) score += Math.min(12, caught * 4);

        let distLabel = p.distNm;
        if (distances && distances[s.id] != null) {
          distLabel = `${(distances[s.id] / 1852).toFixed(2)} NM`;
        }

        return {
          spot: s,
          profile: p,
          score: Math.min(99, Math.max(50, Math.round(score))),
          distLabel,
          rank: null
        };
      });

    scored.sort((a, b) => b.score - a.score);
    scored.forEach((item, idx) => {
      if (idx < 4) item.rank = idx + 1;
    });
    return scored;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyBaseTileLayer() {
    if (!mapInstance || !window.L) return;
    if (baseTileLayer) {
      mapInstance.removeLayer(baseTileLayer);
      baseTileLayer = null;
    }
    if (seamarkLayer) {
      mapInstance.removeLayer(seamarkLayer);
      seamarkLayer = null;
    }

    if (mapLayerMode === "sat") {
      baseTileLayer = window.L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 18, attribution: "Esri" }
      ).addTo(mapInstance);
    } else {
      baseTileLayer = window.L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { maxZoom: 18, subdomains: "abcd", attribution: "OSM" }
      ).addTo(mapInstance);
    }

    // OpenSeaMap nautical marks overlay (fairways, buoys, hazards)
    seamarkLayer = window.L.tileLayer(
      "https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png",
      { maxZoom: 18, opacity: 0.9, attribution: "OpenSeaMap" }
    ).addTo(mapInstance);
  }

  function updateMarineMap(scoredSpots, gpsFix, lang, dict) {
    const mapEl = document.getElementById("advisorMap");
    if (!mapEl || !window.L) return;

    if (!mapInstance || mapInstance._container !== mapEl) {
      if (mapInstance) {
        try { mapInstance.remove(); } catch (e) {}
      }
      mapInstance = window.L.map(mapEl, {
        zoomControl: true,
        attributionControl: false
      }).setView([60.638, 21.402], 12);

      markersLayer = window.L.layerGroup().addTo(mapInstance);
      applyBaseTileLayer();
      hasFittedInitialBounds = false;
    }

    markersLayer.clearLayers();
    const boundsPts = [];

    // 1. Base Dock marker
    const baseSpot = (window.FishingFriend.SPOTS || []).find((s) => s.id === "BASE");
    if (baseSpot && baseSpot.lat != null) {
      const baseIcon = window.L.divIcon({
        className: "",
        html: `<div style="background:#334155;color:#f8fafc;border:1.5px solid #94a3b8;border-radius:6px;padding:1px 5px;font-size:10px;font-weight:800;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,0.6);">B</div>`,
        iconSize: [20, 18],
        iconAnchor: [10, 9]
      });
      window.L.marker([baseSpot.lat, baseSpot.lon], { icon: baseIcon })
        .bindPopup(`<strong>${escapeHtml(dict.baseLabel)}</strong>`)
        .addTo(markersLayer);
    }

    // 2. All 16 Spots (Top 4 highlighted with numbered badges; others subtle tappable dots)
    scoredSpots.forEach((item) => {
      const s = item.spot;
      const p = item.profile;
      if (s.lat == null || s.lon == null) return;

      const isTop4 = item.rank != null;
      const spotName = lang === "fi" ? s.fi : s.en;
      const depthTxt = lang === "fi" ? p.depthFi : p.depthEn;
      const tacticTxt = lang === "fi" ? p.tacticFi : p.tacticEn;

      if (isTop4) boundsPts.push([s.lat, s.lon]);

      const markerHtml = isTop4
        ? `<div style="background:${item.rank === 1 ? "#22c55e" : "#0284c7"};color:#fff;border:2px solid #fff;border-radius:999px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;box-shadow:0 0 12px rgba(56,189,248,0.85);">#${item.rank}</div>`
        : `<div style="background:rgba(148,163,184,0.45);border:1.5px solid #cbd5e1;border-radius:999px;width:11px;height:11px;"></div>`;

      const icon = window.L.divIcon({
        className: "",
        html: markerHtml,
        iconSize: isTop4 ? [28, 28] : [11, 11],
        iconAnchor: isTop4 ? [14, 14] : [5, 5]
      });

      const rankTag = isTop4 ? `<span style="color:#38bdf8;font-weight:800;">#${item.rank} • </span>` : "";
      const popupHtml = `
        <div style="min-width:190px;max-width:240px;">
          <div style="font-weight:700;font-size:0.88rem;margin-bottom:3px;">${rankTag}${escapeHtml(spotName)}</div>
          <div style="color:#94a3b8;font-size:0.75rem;margin-bottom:5px;">${item.score} pts • Zone ${p.zone} • ${escapeHtml(item.distLabel)}</div>
          <div style="margin-bottom:3px;"><strong style="color:#38bdf8;">${dict.depthLbl}</strong> ${escapeHtml(depthTxt)}</div>
          <div><strong style="color:#38bdf8;">${dict.tacticLbl}</strong> ${escapeHtml(tacticTxt)}</div>
        </div>
      `;

      const m = window.L.marker([s.lat, s.lon], {
        icon,
        zIndexOffset: isTop4 ? (500 - item.rank * 50) : 0
      })
        .bindPopup(popupHtml)
        .addTo(markersLayer);

      if (item.rank === 1) {
        setTimeout(() => { try { m.openPopup(); } catch (e) {} }, 120);
      }
    });

    // 3. Current Boat GPS Position
    if (gpsFix && gpsFix.lat != null && gpsFix.lon != null) {
      boundsPts.push([gpsFix.lat, gpsFix.lon]);

      if (gpsFix.acc && gpsFix.acc > 0) {
        window.L.circle([gpsFix.lat, gpsFix.lon], {
          radius: Math.min(gpsFix.acc, 150),
          color: "#38bdf8",
          weight: 1,
          fillColor: "#38bdf8",
          fillOpacity: 0.15
        }).addTo(markersLayer);
      }

      const youIcon = window.L.divIcon({
        className: "",
        html: `<div style="background:#38bdf8;border:2.5px solid #ffffff;border-radius:999px;width:16px;height:16px;box-shadow:0 0 12px #38bdf8;"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      window.L.marker([gpsFix.lat, gpsFix.lon], { icon: youIcon, zIndexOffset: 1000 })
        .bindPopup(`<strong>${escapeHtml(dict.youLabel)}</strong>`)
        .addTo(markersLayer);
    }

    if (!hasFittedInitialBounds && boundsPts.length > 0) {
      hasFittedInitialBounds = true;
      mapInstance.fitBounds(boundsPts, { padding: [32, 32], maxZoom: 14 });
    }
  }

  function render() {
    const container = document.getElementById("advisorContainer");
    if (!container || !window.FishingFriend) return;

    const lang = window.FishingFriend.getLang();
    const dict = TXT[lang] || TXT.en;
    const logs = window.FishingFriend.getLogs();
    const wx = window.FishingFriend.getWeather();
    const spots = window.FishingFriend.SPOTS || [];
    const distances = typeof window.FishingFriend.getDistances === "function" ? window.FishingFriend.getDistances() : {};
    const gpsFix = typeof window.FishingFriend.getGpsFix === "function" ? window.FishingFriend.getGpsFix() : null;

    const latestTemp = logs.length > 0 && logs[0].waterTemp != null ? Number(logs[0].waterTemp) : null;
    const catchCount = logs.filter((l) => (l.fishLen || 0) > 0).length;
    const regime = getEffectiveRegime(latestTemp);
    const advice = buildTacticalAdvice(lang, regime, wx);
    const topColor = getTopLoggedColor(logs);
    const scoredSpots = scoreAllSpots(spots, logs, wx, regime, distances);

    const windText = wx && wx.windSpeed != null ? `${wx.windSpeed} m/s ${wx.windCompass || ""}` : "--";
    const skyText = wx && wx.cloud != null ? `${wx.cloud}%` : "--";
    const tempText = latestTemp != null ? `${latestTemp.toFixed(1)}°C` : "--";

    let regimeBannerClass = "regime-warm";
    let regimeNote = dict.regimeWarmNote;
    if (regime === "cold") {
      regimeBannerClass = "regime-cold";
      regimeNote = dict.regimeColdNote;
    } else if (regime === "summer") {
      regimeBannerClass = "regime-trans";
      regimeNote = dict.regimeSummerNote;
    }

    // Build header & lure call without destroying #advisorMap if already mounted
    let topBlock = document.getElementById("advTopBlock");
    if (!topBlock) {
      container.innerHTML = `
        <div id="advTopBlock"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
          <div id="advMapTitle" style="font-size:0.85rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--accent);"></div>
          <div style="display:flex;gap:5px;">
            <button type="button" id="btnMapLayer" class="btn btn-secondary btn-small"></button>
            <button type="button" id="btnMapMe" class="btn btn-secondary btn-small"></button>
          </div>
        </div>
        <div id="advisorMap"></div>
        <div id="advMapLegend" style="font-size:0.74rem;color:var(--muted);margin-top:6px;"></div>
      `;
      topBlock = document.getElementById("advTopBlock");

      document.getElementById("btnMapLayer").addEventListener("click", () => {
        mapLayerMode = mapLayerMode === "chart" ? "sat" : "chart";
        localStorage.setItem(LAYER_KEY, mapLayerMode);
        applyBaseTileLayer();
        render();
      });

      document.getElementById("btnMapMe").addEventListener("click", () => {
        if (typeof window.FishingFriend.refreshGps === "function") {
          window.FishingFriend.refreshGps();
        }
        const fix = typeof window.FishingFriend.getGpsFix === "function" ? window.FishingFriend.getGpsFix() : null;
        if (fix && mapInstance) {
          mapInstance.setView([fix.lat, fix.lon], 14);
        }
      });
    }

    topBlock.innerHTML = `
      <div class="card-title"><span>${dict.title}</span></div>

      <label for="advModeSelect">${dict.modeLabel}</label>
      <select id="advModeSelect">
        <option value="auto" ${selectedMode === "auto" ? "selected" : ""}>${dict.modes.auto}</option>
        <option value="cold" ${selectedMode === "cold" ? "selected" : ""}>${dict.modes.cold}</option>
        <option value="warm" ${selectedMode === "warm" ? "selected" : ""}>${dict.modes.warm}</option>
        <option value="summer" ${selectedMode === "summer" ? "selected" : ""}>${dict.modes.summer}</option>
      </select>

      <div class="wx-strip">
        <div class="wx-item"><span>${dict.tileWind}</span><strong>${windText}</strong></div>
        <div class="wx-item"><span>${dict.tileSky}</span><strong>${skyText}</strong></div>
        <div class="wx-item"><span>${dict.tileTemp}</span><strong>${tempText}</strong></div>
        <div class="wx-item"><span>${dict.tileLogs}</span><strong>${catchCount}</strong></div>
      </div>

      <div class="regime-badge ${regimeBannerClass}" style="display:block;">${regimeNote}</div>

      <div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:11px;margin-bottom:14px;">
        <div style="font-size:0.82rem;font-weight:700;color:var(--accent);margin-bottom:6px;">${dict.lureHeader}</div>
        <div style="font-size:0.84rem;color:var(--text);margin-bottom:5px;">🎣 ${advice.lureRec}</div>
        <div style="font-size:0.84rem;color:var(--text);margin-bottom:6px;">🎨 ${advice.colorRec}</div>
        <div style="font-size:0.78rem;color:var(--muted);">📌 <strong>${dict.topColorLabel}</strong> ${escapeHtml(topColor || dict.noTopColor)}</div>
      </div>
    `;

    document.getElementById("advMapTitle").textContent = dict.mapHeader;
    document.getElementById("btnMapLayer").textContent = mapLayerMode === "chart" ? dict.btnSat : dict.btnChart;
    document.getElementById("btnMapMe").textContent = dict.btnMe;
    document.getElementById("advMapLegend").textContent = dict.mapLegend;

    const modeSel = document.getElementById("advModeSelect");
    if (modeSel) {
      modeSel.addEventListener("change", (e) => {
        selectedMode = e.target.value;
        localStorage.setItem(MODE_KEY, selectedMode);
        hasFittedInitialBounds = false;
        render();
      });
    }

    updateMarineMap(scoredSpots, gpsFix, lang, dict);
  }

  function invalidateMap() {
    if (mapInstance) {
      mapInstance.invalidateSize();
    }
  }

  window.FFAdvisor = { render, invalidateMap };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
