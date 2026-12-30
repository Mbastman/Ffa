(function () {
  "use strict";

  const MODE_KEY = "ff_advisor_mode_v1";
  let selectedMode = localStorage.getItem(MODE_KEY) || "auto";
  let expandedSpotId = null;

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
      structEn: "Rocky reefs, scattered reeds & dark-bottom staging pockets right off home dock.",
      structFi: "Kivikkoriiutat, harva ruovikko ja tummapohjaiset odotustaskut kotilaiturin edustalla.",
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
      structEn: "Narrow current-fed strait between Kingluoto and eastern islets with reed edges.",
      structFi: "Kapea virtaava salmi Kingluodon ja itäisten luotojen välissä, ruovikkoreunoja.",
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
      structEn: "Funneling bay mouth with warm, stained water and dense spawning reed beds.",
      structFi: "Suppiloituva lahden suu, lämmin sameampi vesi ja tiheät kuturuovikot.",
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
      structEn: "Steep granite ledge dropping into deeper basin with bladderwrack shelves.",
      structFi: "Jyrkkä graniittipenkka syvänteen reunassa, rakkoleväterasseja.",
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
      structEn: "Submerged boulder reefs and sunken rock humps northwest of Kivisaaret.",
      structFi: "Vedenalaiset lohkareriutat ja kivikkopakat Kivisaarten luoteispuolella.",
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
      structEn: "Southern channel funnel connecting inner bays to open Koiluoto waters.",
      structFi: "Eteläinen väyläsuppilo, joka yhdistää sisälahdet avoimempaan Koiluodon selkään.",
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
      structEn: "Sheltered outer mouth of Tirkkala bay; warms fastest on sunny spring afternoons.",
      structFi: "Suojaisa Tirkkalan lahden suu; lämpenee nopeimmin aurinkoisina kevätiltapäivinä.",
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
      structEn: "Current-swept western channel with lush bladderwrack and crisp drop-offs.",
      structFi: "Virtaava länsiväylä, rehevää rakkolevää ja teräviä penkan reunoja.",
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
      structEn: "Broad eastern shelf off Iso Koiluoto with mixed boulder fields and weed beds.",
      structFi: "Laaja itäpenkka Iso Koiluodon edustalla, kivikkoa ja kasvustolaikkuja.",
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
      structEn: "Broken reef points and rocky fingers extending north from Vähä Koiluoto.",
      structFi: "Rikkonaiset riuttakärjet ja kivikkosormet Vähä Koiluodon pohjoispuolella.",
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
      structEn: "Protected southern sound between Kivisaaret islands with steady water exchange.",
      structFi: "Suojaisa eteläsalmi Kivisaarten välissä, tasainen veden vaihtuvuus.",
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
      structEn: "Expansive southeast flats and reed bays off Tupaluoto.",
      structFi: "Laajat kaakkoismatalat ja ruovikkolahdet Tupaluodon edustalla.",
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
      structEn: "Outer deep-water edge with heavy Baltic herring & perch schools on steep rock walls.",
      structFi: "Ulompi syväreuna, runsaasti silakka- ja ahvenparvia jyrkkien kallioseinämien edustalla.",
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
      structEn: "Deep northwest strait between Ojaluoto and outer skerries with strong current funnel.",
      structFi: "Syvä luoteissalmi Ojaluodon ja ulkoluotojen välissä, voimakas virtaussuppilo.",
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
      structEn: "Outer archipelago channel between Huovari and Riihimaa with clean rocky drop-offs.",
      structFi: "Ulkosaariston väylä Huovarin ja Riihimaan välissä, puhtaat kalliopudotukset.",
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
      structEn: "Southern sound off Iso Lehmämaa with steep gravel/rock ledges and deep basin access.",
      structFi: "Eteläsalmi Iso Lehmämaan edustalla, jyrkät sora-/kalliopenkat syvänteen laidalla.",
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
      tileLogs: "Logged Catches",
      lureHeader: "🎯 Live Lure & Color Call",
      topColorLabel: "Top Logged Color:",
      noTopColor: "None logged yet (weather baseline)",
      regimeColdNote: "Cold Water (<11.5°C): Big females hold in warm, shallow dark-bottom bays (Zone A & inner B). Midday sun (11:00–16:00) is prime.",
      regimeWarmNote: "Warm Post-Spawn (>13.0°C): Pike disperse onto windward bladderwrack shelves, current straits, and 2.5–5.5m drops (Zone B & C). Dawn & dusk peak.",
      regimeSummerNote: "Summer / Autumn: Target current-swept straits, steep outer drop-offs, and baitfish schools along deeper edges.",
      topSpotsHeader: "🏆 Top 4 Recommended Spots Right Now",
      tapHint: "Tap a spot to expand tactics & depth",
      depthLbl: "Target Depth:",
      structLbl: "Structure:",
      tacticLbl: "Tactic:",
      logsBadge: "logged pike",
      windOnBadge: "Wind-on",
      shelterBadge: "Wind shelter",
      primeBadge: "Prime regime"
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
      topSpotsHeader: "🏆 Top 4 suositeltua ottipaikkaa nyt",
      tapHint: "Napauta paikkaa nähdäksesi syvyyden ja taktiikan",
      depthLbl: "Kohdesyvyys:",
      structLbl: "Rakenne:",
      tacticLbl: "Taktiikka:",
      logsBadge: "kirjattua haukea",
      windOnBadge: "Tuulenpuoli",
      shelterBadge: "Tuulensuoja",
      primeBadge: "Kauden huippu"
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

  function rankTop4Spots(spots, logs, wx, regime, distances, dict) {
    const windSpeed = wx && wx.windSpeed != null ? wx.windSpeed : 4.0;
    const windDir = wx && wx.windCompass ? wx.windCompass : "";

    // Count logged pike per spotId
    const catchBySpot = {};
    logs.forEach((l) => {
      if (l.spotId && (l.fishLen || 0) > 0) {
        catchBySpot[l.spotId] = (catchBySpot[l.spotId] || 0) + 1;
      }
    });

    const candidates = spots.filter((s) => SPOT_PROFILES[s.id]);

    const scored = candidates.map((s) => {
      const p = SPOT_PROFILES[s.id];
      let score = regime === "cold" ? p.coldBase : (regime === "summer" ? p.summerBase : p.warmBase);
      const reasons = [];

      if (s.top) {
        score += 3;
        reasons.push(dict.primeBadge);
      }

      // Wind interaction
      if (windDir) {
        if (windSpeed >= 8.0) {
          // Strong wind: reward sheltered spots, penalize exposed outer spots
          if (p.sheltered.includes(windDir)) {
            score += 9;
            reasons.push(dict.shelterBadge);
          } else if (p.exposed.includes(windDir)) {
            score -= 8;
          }
        } else if (windSpeed >= 2.5) {
          // Moderate breeze: wind-on bladderwrack/points turn on
          if (p.exposed.includes(windDir)) {
            score += 7;
            reasons.push(`${dict.windOnBadge} (${windDir})`);
          }
        }
      }

      // Personal log boost
      const caught = catchBySpot[s.id] || 0;
      if (caught > 0) {
        score += Math.min(12, caught * 4);
        reasons.push(`${caught} ${dict.logsBadge}`);
      }

      // Live GPS distance or default distance from Base Dock
      let distLabel = p.distNm;
      if (distances && distances[s.id] != null) {
        distLabel = `${(distances[s.id] / 1852).toFixed(2)} NM`;
      }

      return {
        spot: s,
        profile: p,
        score: Math.min(99, Math.max(50, Math.round(score))),
        reasons,
        distLabel
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

    const latestTemp = logs.length > 0 && logs[0].waterTemp != null ? Number(logs[0].waterTemp) : null;
    const catchCount = logs.filter((l) => (l.fishLen || 0) > 0).length;
    const regime = getEffectiveRegime(latestTemp);
    const advice = buildTacticalAdvice(lang, regime, wx);
    const topColor = getTopLoggedColor(logs);
    const top4 = rankTop4Spots(spots, logs, wx, regime, distances, dict);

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

    let spotsHtml = "";
    top4.forEach((item, idx) => {
      const s = item.spot;
      const p = item.profile;
      const isOpen = expandedSpotId === s.id;
      const spotName = lang === "fi" ? s.fi : s.en;
      const depthTxt = lang === "fi" ? p.depthFi : p.depthEn;
      const structTxt = lang === "fi" ? p.structFi : p.structEn;
      const tacticTxt = lang === "fi" ? p.tacticFi : p.tacticEn;

      const badgeColor = item.score >= 90 ? "#22c55e" : (item.score >= 82 ? "#38bdf8" : "#f59e0b");
      const reasonTags = item.reasons
        .map((r) => `<span class="tag" style="font-size:0.7rem;">${escapeHtml(r)}</span>`)
        .join("");

      spotsHtml += `
        <div data-spot-card="${s.id}" style="background:var(--bg);border:1px solid ${isOpen ? "var(--accent)" : "var(--border)"};border-radius:10px;padding:11px;margin-bottom:9px;cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="font-weight:700;font-size:0.9rem;color:var(--text);">
              <span style="color:var(--accent);margin-right:4px;">#${idx + 1}</span>${escapeHtml(spotName)}
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <span style="background:rgba(56,189,248,0.14);border:1px solid ${badgeColor};color:${badgeColor};border-radius:6px;padding:2px 7px;font-size:0.76rem;font-weight:800;">
                ${item.score} pts
              </span>
              <span style="color:var(--muted);font-size:0.8rem;">${isOpen ? "▲" : "▼"}</span>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:6px;">
            <span class="tag" style="font-size:0.7rem;">Zone ${p.zone} • ${escapeHtml(item.distLabel)}</span>
            ${reasonTags}
          </div>

          ${isOpen ? `
            <div style="margin-top:10px;padding-top:9px;border-top:1px solid var(--border);font-size:0.82rem;color:#cbd5e1;line-height:1.45;">
              <div style="margin-bottom:4px;"><strong style="color:var(--accent);">${dict.depthLbl}</strong> ${escapeHtml(depthTxt)}</div>
              <div style="margin-bottom:4px;"><strong style="color:var(--accent);">${dict.structLbl}</strong> ${escapeHtml(structTxt)}</div>
              <div><strong style="color:var(--accent);">${dict.tacticLbl}</strong> ${escapeHtml(tacticTxt)}</div>
            </div>
          ` : ""}
        </div>
      `;
    });

    container.innerHTML = `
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

      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
        <div style="font-size:0.85rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--accent);">${dict.topSpotsHeader}</div>
      </div>
      <div style="font-size:0.75rem;color:var(--muted);margin:-4px 0 8px 0;">${dict.tapHint}</div>

      ${spotsHtml}
    `;

    const modeSel = document.getElementById("advModeSelect");
    if (modeSel) {
      modeSel.addEventListener("change", (e) => {
        selectedMode = e.target.value;
        localStorage.setItem(MODE_KEY, selectedMode);
        render();
      });
    }

    container.querySelectorAll("[data-spot-card]").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-spot-card");
        expandedSpotId = expandedSpotId === id ? null : id;
        render();
      });
    });
  }

  window.FFAdvisor = { render };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
