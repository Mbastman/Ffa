(function () {
  "use strict";

  const MODE_KEY = "ff_advisor_mode_v1";
  let selectedMode = localStorage.getItem(MODE_KEY) || "auto";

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
      noTopColor: "None logged yet (using weather baseline)",
      regimeColdNote: "Active Regime: Cold Water (<11.5°C). Big females hold in warm, shallow dark-bottom bays (Zone A & inner B). Midday sun (11:00–16:00) is prime.",
      regimeWarmNote: "Active Regime: Warm Post-Spawn (>13.0°C). Pike disperse onto windward bladderwrack shelves, current straits, and 2.5–5.5m drops (Zone B & C). Dawn & dusk peak.",
      regimeSummerNote: "Active Regime: Summer / Autumn. Target current-swept straits, steep outer drop-offs, and baitfish schools along deeper edges.",
      nextStepNote: "Spot ranking & tap-to-expand cards will appear right below in Step 2B."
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
      noTopColor: "Ei vielä kalakirjauksia (sääperusteinen suositus)",
      regimeColdNote: "Aktiivinen tila: Kylmä vesi (<11,5°C). Isot naaraat pysyvät matalissa, tummapohjaisissa lahdissa (Alue A & sisä-B). Keskipäivän aurinko (11–16) on parasta aikaa.",
      regimeWarmNote: "Aktiivinen tila: Lämmin kudunjälkeinen (>13,0°C). Hauet siirtyvät tuulenpuolen rakkoleväpenkoille ja salmiin (Alue B & C). Aamu ja ilta parhaita.",
      regimeSummerNote: "Aktiivinen tila: Kesä / Syksy. Keskity virtaaviin salmiin, jyrkkiin ulkopenkkoihin ja syöttikalaparvien reunoihin.",
      nextStepNote: "16 paikan pisteytys ja avattavat kohdekortit lisätään tähän alle vaiheessa 2B."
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

  function render() {
    const container = document.getElementById("advisorContainer");
    if (!container || !window.FishingFriend) return;

    const lang = window.FishingFriend.getLang();
    const dict = TXT[lang] || TXT.en;
    const logs = window.FishingFriend.getLogs();
    const wx = window.FishingFriend.getWeather();

    const latestTemp = logs.length > 0 && logs[0].waterTemp != null ? Number(logs[0].waterTemp) : null;
    const catchCount = logs.filter((l) => (l.fishLen || 0) > 0).length;
    const regime = getEffectiveRegime(latestTemp);
    const advice = buildTacticalAdvice(lang, regime, wx);
    const topColor = getTopLoggedColor(logs);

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

      <div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:11px;margin-bottom:10px;">
        <div style="font-size:0.82rem;font-weight:700;color:var(--accent);margin-bottom:6px;">${dict.lureHeader}</div>
        <div style="font-size:0.85rem;color:var(--text);margin-bottom:5px;">🎣 ${advice.lureRec}</div>
        <div style="font-size:0.85rem;color:var(--text);margin-bottom:6px;">🎨 ${advice.colorRec}</div>
        <div style="font-size:0.78rem;color:var(--muted);">📌 <strong>${dict.topColorLabel}</strong> ${topColor || dict.noTopColor}</div>
      </div>

      <div style="font-size:0.78rem;color:var(--muted);">${dict.nextStepNote}</div>
    `;

    const modeSel = document.getElementById("advModeSelect");
    if (modeSel) {
      modeSel.addEventListener("change", (e) => {
        selectedMode = e.target.value;
        localStorage.setItem(MODE_KEY, selectedMode);
        render();
      });
    }
  }

  window.FFAdvisor = { render };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
