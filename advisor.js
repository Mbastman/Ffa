// HK Open 2027 — Spot Advisor Plugin (FFA2027 Edition)
(function () {
  const SPOT_META = {
    "1":  { depth: "1.5–3.5m", winds: ["W", "NW", "N"], shelter: ["E", "SE"], cold: 3, post: 5, sumaut: 4, lureEn: "Slow-sink jerk 15–17cm / shallow shad 18–22cm", lureFi: "Hitaasti uppoava jerkki 15–17cm / matala kumi 18–22cm", noteEn: "Stony bladderwrack drop-off 2 min from dock.", noteFi: "Kivikkoinen rakkoleväpenkka 2 min laiturista." },
    "2":  { depth: "2.0–4.0m", winds: ["N", "S"], shelter: ["W", "E"], cold: 2, post: 4, sumaut: 4, lureEn: "Paddle-tail shad 20–24cm (10–15g head)", lureFi: "Lapiopyrstökumi 20–24cm (10–15g pää)", noteEn: "Current funnel between Kingluoto & mainland.", noteFi: "Virtasalmi Kingluodon ja mantereen välissä." },
    "3":  { depth: "1.5–3.5m", winds: ["W", "SW", "NW"], shelter: ["E", "NE"], cold: 5, post: 5, sumaut: 3, lureEn: "Twitchbait 14–16cm / curly-tail 22–26cm (12g)", lureFi: "Twitchbait 14–16cm / sirppipyrstö 22–26cm (12g)", noteEn: "Warm bay mouth & reed-to-rock transition.", noteFi: "Lämpimän lahden suu ja kaisla-kivireuna." },
    "4":  { depth: "2.0–4.5m", winds: ["E", "SE", "S"], shelter: ["W", "NW"], cold: 4, post: 3, sumaut: 3, lureEn: "Suspending jerk 15cm / soft shad 18–22cm", lureFi: "Suspijerkki 15cm / pehmokumi 18–22cm", noteEn: "Clay-to-rock ledge holding staging females.", noteFi: "Savi-kivipenkka, jossa kudun jälkeiset kalat." },
    "5":  { depth: "2.0–4.0m", winds: ["W", "NW", "N"], shelter: ["E", "SE"], cold: 2, post: 4, sumaut: 4, lureEn: "Spinnerbait 28–40g / paddle-tail 20–23cm", lureFi: "Spinnerbait 28–40g / lapiopyrstö 20–23cm", noteEn: "Rocky point catching onshore drift.", noteFi: "Kivinen niemi, johon tuuli painaa täkyä." },
    "6":  { depth: "3.0–5.0m", winds: ["SW", "W", "E"], shelter: ["N"], cold: 1, post: 3, sumaut: 4, lureEn: "Weighted shad 22–25cm (15–20g head)", lureFi: "Painotettu kumi 22–25cm (15–20g pää)", noteEn: "Deeper southern channel for midday sun.", noteFi: "Syvempi eteläväylä keskipäivän aurinkoon." },
    "7":  { depth: "1.0–2.5m", winds: ["S", "SW"], shelter: ["N", "NW", "NE", "E"], cold: 5, post: 3, sumaut: 2, lureEn: "Weedless spinnerbait / unweighted offset shad", lureFi: "Ruohosuojattu spinnerbait / offset-rigattu kumi", noteEn: "Dark-bottom warm bay; #1 cold-water magnet.", noteFi: "Tummapohjainen lämmin lahti; kylmän veden ykkönen." },
    "8":  { depth: "2.5–5.0m", winds: ["W", "NW", "SW"], shelter: ["E"], cold: 1, post: 5, sumaut: 5, lureEn: "Oversized shad 24–27cm (15–20g head)", lureFi: "Iso lapiopyrstökumi 24–27cm (15–20g pää)", noteEn: "Exposed west shelf; prime post-spawn highway.", noteFi: "Länsipenkka; huippupaikka kudun jälkeen." },
    "9":  { depth: "2.5–5.5m", winds: ["E", "SE", "NE", "S"], shelter: ["W", "NW"], cold: 1, post: 5, sumaut: 5, lureEn: "Heavy soft shad 23–26cm (15–20g) / deep crank", lureFi: "Raskas kumi 23–26cm (15–20g) / syvännevaappu", noteEn: "Steep bladderwrack shelf & baitfish ambush.", noteFi: "Jyrkkä rakkoleväpenkka ja täkyparvien väijypaikka." },
    "10": { depth: "2.0–4.0m", winds: ["N", "NW", "NE"], shelter: ["S", "SW"], cold: 2, post: 4, sumaut: 4, lureEn: "Hybrid tail bait / slow-sink glide 17–20cm", lureFi: "Hybridipyrstö / hitaasti uppoava glide 17–20cm", noteEn: "Northern reef chain; great in N/NW breeze.", noteFi: "Pohjoisriutat; toimii pohjois- ja luoteistuulella." },
    "11": { depth: "1.5–3.0m", winds: ["S", "SE"], shelter: ["N", "NW", "W"], cold: 4, post: 3, sumaut: 3, lureEn: "Shallow swimbait 18–22cm / willow spinnerbait", lureFi: "Matalan veden swimbait 18–22cm / spinnerbait", noteEn: "Sheltered sound; top backup in strong NW winds.", noteFi: "Suojaisa salmi; varapaikka kovalla luoteistuulella." },
    "12": { depth: "1.0–2.5m", winds: ["SE", "S", "E"], shelter: ["N", "NW", "W"], cold: 5, post: 3, sumaut: 2, lureEn: "Suspending jerk 15cm (3–5s pause) / shallow shad", lureFi: "Suspijerkki 15cm (3–5s pysäytys) / matala kumi", noteEn: "Sun-trapping shallow bay; heats fast in spring.", noteFi: "Aurinkoa keräävä matala lahti; lämpenee nopeasti." },
    "13": { depth: "3.5–6.5m", winds: ["W", "SW", "NW", "S"], shelter: ["E"], cold: 0, post: 5, sumaut: 5, lureEn: "Trophy shad 25–28cm (20g head) / magnum jerk", lureFi: "Suurhaukikumi 25–28cm (20g pää) / magnum-jerkki", noteEn: "Outer basin drop-off for trophy post-spawn pike.", noteFi: "Ulkoaltaan syväreuna isoille keväthauille." },
    "14": { depth: "3.0–5.5m", winds: ["NW", "W", "N", "SE"], shelter: ["E"], cold: 0, post: 5, sumaut: 5, lureEn: "Herring-profile shad 22–26cm (15g) / rattlebait", lureFi: "Silakkaprofiilin kumi 22–26cm (15g) / räminäviehe", noteEn: "Current-swept outer strait with herring schools.", noteFi: "Virtaava ulkosalmi, jossa silakkaparvia." },
    "15": { depth: "3.0–5.0m", winds: ["SW", "W", "NE"], shelter: ["NW"], cold: 0, post: 4, sumaut: 5, lureEn: "Deep paddle-tail 22–25cm / heavy spinnerbait", lureFi: "Syvän veden lapiopyrstö 22–25cm / raskas spinnerbait", noteEn: "Outer channel connecting deep feeding basins.", noteFi: "Ulkokapeikko syvien ruokailualtaiden välissä." },
    "16": { depth: "2.5–4.5m", winds: ["S", "SW", "SE"], shelter: ["N", "NW"], cold: 1, post: 4, sumaut: 4, lureEn: "Glide bait 18–20cm / medium shad 20–23cm", lureFi: "Glide-jerkki 18–20cm / keskikoon kumi 20–23cm", noteEn: "Outer sheltered sound; fishable in N/NW winds.", noteFi: "Ulkosaariston suojasalmi; kalastettavissa N/NW-tuulella." }
  };

  const ADV_TEXT = {
    en: {
      heading: "Spot Advisor — Kingluoto 3.0 NM",
      lblRegime: "Season / Water Regime",
      regAutoTitle: "🤖 Auto (From Logs)",
      regAutoSub: "Uses latest water temp",
      regColdTitle: "❄️ Cold Spring",
      regColdSub: "< 11.5°C • Shallow bays",
      regPostTitle: "🌿 Late May Post-Spawn",
      regPostSub: "> 13.0°C • Straits & ledges",
      regSumAutTitle: "☀️🍂 Summer / Autumn",
      regSumAutSub: "Outer reefs & bait schools",
      tileWind: "Wind",
      tileSky: "Sky / Light",
      tileWater: "Latest Water",
      noWx: "Offline",
      noTemp: "No log yet",
      descAutoNone: "Auto Mode: No water temp logged yet — defaulting to Late May Post-Spawn baseline until you log a reading.",
      descAutoDetected: "Auto Mode: Detected {temp}°C from latest log → running {mode}.",
      descCold: "Cold Spring (<11.5°C): Focus 80% on dark-bottomed, sheltered reed bays (#7, ★#3, #12, #11). Skip Zone C; midday sun is prime.",
      descPost: "Late May Post-Spawn (>13.0°C): Target windward bladderwrack shelves, current straits, and 2–5m drop-offs (★#1, ★#3, ★#8, ★#9, ★#13, ★#14).",
      descSumAut: "Summer / Autumn: Deeper outer reefs, current funnels, and baitfish shoals in Zone B & Zone C hold active feeding pike.",
      tacticTitle: "🎯 Live Lure & Color Call",
      tacticColdSun: "Bright & Cold (<11.5°C): Downsize to 15–18cm suspending jerkbaits & shallow shads with 3–6s dead pauses. Colors: Natural roach, motor oil, golden perch.",
      tacticColdCloud: "Overcast & Cold (<11.5°C): Slow-rolled 16–20cm paddle-tails & weedless spinnerbaits tight to reeds. Colors: Firetiger, chartreuse/white, red/black.",
      tacticWarmSunCalm: "Bright Sun & Light Wind (<5 m/s): Long casts over 2.5–5m bladderwrack edges with natural silhouettes & erratic twitches. Colors: Herring (blue/silver), smelt, olive/pearl.",
      tacticWarmSunWind: "Sunny & Breezy (≥5 m/s): Work wind-blown points & current straits with 20–25cm shads (10–18g head) & flash spinnerbaits. Colors: Blue/chrome, gold/black, motor oil UV.",
      tacticWarmCloud: "Overcast / Low Light: High-visibility reaction baits & heavy vibration along ledges and saddles. Colors: Parrot (papukaija), firetiger, bright orange belly.",
      tacticLogBoost: "📌 Your Log Top Color: {color} ({count} catch(es))",
      syncTitle: "🤝 FFA2027 Team Backup & Overlap Cleanup",
      syncSub: "Smart filter merges exact duplicates & overlapping logs (same spot + fish within 10 min) while keeping richer notes/weather.",
      btnExportJson: "📤 Export FFA2027 JSON",
      btnImportJson: "📥 Merge Teammate JSON",
      btnCleanDupes: "🧹 Clean Overlapping Logs ({n})",
      syncMerged: "Merged {added} new, updated {merged} overlapping, skipped {skipped} exact dupes!",
      syncCleaned: "Cleaned {removed} overlapping/duplicate entries!",
      syncCleanNone: "No overlapping entries found — log is clean!",
      syncInvalid: "Invalid JSON backup file.",
      rankHeading: "🏆 Top Ranked Spots (Tap Card for Details)",
      tagWindward: "💨 Windward",
      tagShelter: "🛡️ Sheltered",
      tagLogHit: "🐟 {n} Logged ({max}cm)",
      tagZone: "Zone {z}",
      detCoords: "GPS",
      detBestWinds: "Best Winds",
      detLure: "Base Lure",
      detHistory: "Logged History",
      detNoHistory: "No scouting logs at this spot yet."
    },
    fi: {
      heading: "Ottipaikkaopas — Kingluoto 3,0 mpk",
      lblRegime: "Kausi / Vesitilanne",
      regAutoTitle: "🤖 Auto (Kirjauksista)",
      regAutoSub: "Käyttää tuoreinta lämpöä",
      regColdTitle: "❄️ Kylmä kevät",
      regColdSub: "< 11,5 °C • Matalat lahdet",
      regPostTitle: "🌿 Toukokuun kutujälkeinen",
      regPostSub: "> 13,0 °C • Salmet & penkat",
      regSumAutTitle: "☀️🍂 Kesä / Syksy",
      regSumAutSub: "Ulkoriutat & täkyparvet",
      tileWind: "Tuuli",
      tileSky: "Taivas / Valo",
      tileWater: "Tuorein vesi",
      noWx: "Ei verkkoa",
      noTemp: "Ei kirjausta",
      descAutoNone: "Automaattitila: Veden lämpöä ei ole vielä kirjattu — oletuksena toukokuun lopun lämmin perusmalli.",
      descAutoDetected: "Automaattitila: Tuorein kirjaus {temp} °C → käytössä {mode}.",
      descCold: "Kylmä kevät (<11,5 °C): Keskity 80 % tummapohjaisiin, suojaisiin kaislalahtiin (#7, ★#3, #12, #11). Jätä Alue C väliin; keskipäivä on paras.",
      descPost: "Toukokuun kutujälkeinen (>13,0 °C): Kalasta tuulenpuolen rakkoleväpenkat, virtaavat salmet ja 2–5 m reunat (★#1, ★#3, ★#8, ★#9, ★#13, ★#14).",
      descSumAut: "Kesä / Syksy: Syvemmät ulkoriutat, virtaussuppilot ja täkyparvet Alueilla B ja C keräävät aktiivisen hauen.",
      tacticTitle: "🎯 Päivän viehe- & värisuositus",
      tacticColdSun: "Aurinko & Kylmä vesi (<11,5 °C): Pienennä 15–18 cm suspijerkkeihin ja matalan veden kumeihin 3–6 s pysäytyksillä. Värit: Luonnonsärki, motor oil, kulta-ahven.",
      tacticColdCloud: "Pilvinen & Kylmä vesi (<11,5 °C): Hitaasti uitetut 16–20 cm lapiopyrstöt ja ruohosuojatut spinnerbaitit kaislan reunaan. Värit: Firetiger, chartreuse/valkoinen, puna-musta.",
      tacticWarmSunCalm: "Kirkas aurinko & Kevyt tuuli (<5 m/s): Pitkät heitot 2,5–5 m rakkoleväreunoihin, luonnolliset siluetit ja terävät nykäykset. Värit: Silakka (sini/hopea), kuore, oliivi/helmiäinen.",
      tacticWarmSunWind: "Aurinko & Tuulinen (≥5 m/s): Kalasta tuulenpuolen niemet ja virtaavat salmet 20–25 cm kumeilla (10–18 g pää) ja välkkyvillä spinnerbaiteilla. Värit: Sini/kromi, kulta/musta, motor oil UV.",
      tacticWarmCloud: "Pilvinen / Hämärä: Hyvin erottuvat ärsykevärit ja voimakas värinä penkoille ja satuloihin. Värit: Papukaija, firetiger, kirkas oranssi vatsa.",
      tacticLogBoost: "📌 Kirjaustesi ykkösväri: {color} ({count} kalaa)",
      syncTitle: "🤝 FFA2027-varmuuskopio & päällekkäisyyksien suodatus",
      syncSub: "Älykäs suodatin yhdistää tuplat ja päällekkäiset kirjaukset (sama paikka + kala 10 min sisällä) säilyttäen tarkimmat tiedot.",
      btnExportJson: "📤 Vie FFA2027 JSON",
      btnImportJson: "📥 Yhdistä kaverin JSON",
      btnCleanDupes: "🧹 Siivoa päällekkäiset ({n})",
      syncMerged: "Lisätty {added} uutta, yhdistetty {merged} päällekkäistä, ohitettu {skipped} tuplaa!",
      syncCleaned: "Siivottu {removed} päällekkäistä/tuplakirjausta!",
      syncCleanNone: "Ei päällekkäisiä kirjauksia — loki on kunnossa!",
      syncInvalid: "Virheellinen JSON-tiedosto.",
      rankHeading: "🏆 Suositellut ottipaikat (Napauta korttia)",
      tagWindward: "💨 Tuulenpuoli",
      tagShelter: "🛡️ Suojaisa",
      tagLogHit: "🐟 {n} kpl ({max}cm)",
      tagZone: "Alue {z}",
      detCoords: "GPS",
      detBestWinds: "Parhaat tuulet",
      detLure: "Perusviehe",
      detHistory: "Kirjattu historia",
      detNoHistory: "Ei vielä esikalastuskirjauksia tältä paikalta."
    }
  };

  let expandedSpotId = null;

  function isOverlappingEntry(a, b) {
    if (!a || !b) return false;
    if (a.uid && b.uid && a.uid === b.uid && a.timestamp === b.timestamp) return true;
    if (a.spotId !== b.spotId) return false;

    const tA = new Date(a.timestamp).getTime();
    const tB = new Date(b.timestamp).getTime();
    if (isNaN(tA) || isNaN(tB)) return false;

    const diffMins = Math.abs(tA - tB) / 60000;
    const lenA = Number(a.fishLen) || 0;
    const lenB = Number(b.fishLen) || 0;

    if (lenA > 0 && lenA === lenB && diffMins <= 10) return true;
    if (lenA === 0 && lenB === 0 && diffMins <= 5) return true;
    return false;
  }

  function mergeTwoEntries(base, incoming) {
    const mergedNotes = [base.notes, incoming.notes]
      .map(s => (s || "").trim())
      .filter((v, i, arr) => v && arr.indexOf(v) === i)
      .join(" | ");

    return {
      ...base,
      waterTemp: typeof base.waterTemp === "number" ? base.waterTemp : incoming.waterTemp,
      fishLen: Math.max(Number(base.fishLen) || 0, Number(incoming.fishLen) || 0),
      depth: base.depth || incoming.depth || "",
      lure: base.lure || incoming.lure || "",
      color: base.color || incoming.color || "",
      notes: mergedNotes,
      gpsFix: base.gpsFix || incoming.gpsFix || null,
      weather: base.weather || incoming.weather || null
    };
  }

  function deduplicateEntries(list) {
    const sorted = [...list].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const clean = [];
    let removedCount = 0;

    sorted.forEach(item => {
      if (!item || typeof item.waterTemp !== "number") return;
      const matchIdx = clean.findIndex(existing => isOverlappingEntry(existing, item));
      if (matchIdx >= 0) {
        clean[matchIdx] = mergeTwoEntries(clean[matchIdx], item);
        removedCount++;
      } else {
        clean.push({ ...item });
      }
    });

    return { clean, removedCount };
  }

  window.cleanOverlappingLogs = function () {
    const lang = window.HK27.getLang();
    const t = ADV_TEXT[lang] || ADV_TEXT.en;
    const entries = window.HK27.getEntries();
    const { clean, removedCount } = deduplicateEntries(entries);

    if (removedCount === 0) {
      if (typeof showToast === "function") showToast(t.syncCleanNone);
      return;
    }

    localStorage.setItem(window.HK27.STORAGE_KEY, JSON.stringify(clean));
    if (typeof renderEntries === "function") renderEntries();
    window.renderAdvisorModule();
    if (typeof showToast === "function") {
      showToast(t.syncCleaned.replace("{removed}", removedCount));
    }
  };

  window.setAdvisorRegime = function (reg) {
    localStorage.setItem(window.HK27.REGIME_KEY, reg);
    window.renderAdvisorModule();
  };

  window.toggleSpotDetail = function (spotId) {
    expandedSpotId = (expandedSpotId === spotId) ? null : spotId;
    window.renderAdvisorModule();
  };

  window.exportTeamJSON = function () {
    const { clean } = deduplicateEntries(window.HK27.getEntries());
    const payload = {
      app: "FFA2027_HK_Open_Kingluoto_Scout",
      sheet: "FFA2027",
      exportedAt: new Date().toISOString(),
      entries: clean
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FFA2027_TeamSync_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  window.triggerImportJSON = function () {
    const input = document.getElementById("teamJsonInput");
    if (input) input.click();
  };

  window.handleImportJSON = function (event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const lang = window.HK27.getLang();
    const t = ADV_TEXT[lang] || ADV_TEXT.en;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const parsed = JSON.parse(e.target.result);
        const incoming = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.entries) ? parsed.entries : null);
        if (!incoming) throw new Error("Invalid format");

        const existing = window.HK27.getEntries();
        let added = 0, merged = 0, skipped = 0;

        incoming.forEach(item => {
          if (!item || typeof item.waterTemp !== "number") return;
          const exactIdx = existing.findIndex(x => x.uid === item.uid && x.timestamp === item.timestamp);
          if (exactIdx >= 0) {
            skipped++;
            return;
          }
          const overlapIdx = existing.findIndex(x => isOverlappingEntry(x, item));
          if (overlapIdx >= 0) {
            existing[overlapIdx] = mergeTwoEntries(existing[overlapIdx], item);
            merged++;
          } else {
            existing.push(item);
            added++;
          }
        });

        const { clean } = deduplicateEntries(existing);
        localStorage.setItem(window.HK27.STORAGE_KEY, JSON.stringify(clean));

        if (typeof window.syncWithGoogleSheet === "function") {
          window.syncWithGoogleSheet(false);
        }

        if (typeof renderEntries === "function") renderEntries();
        window.renderAdvisorModule();
        if (typeof showToast === "function") {
          showToast(
            t.syncMerged
              .replace("{added}", added)
              .replace("{merged}", merged)
              .replace("{skipped}", skipped)
          );
        }
      } catch (err) {
        if (typeof showToast === "function") showToast(t.syncInvalid);
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  };

  function getTopLoggedColor(entries) {
    const counts = {};
    entries.forEach(e => {
      if (e.fishLen > 0 && e.color) {
        const key = e.color.trim();
        if (key) counts[key] = (counts[key] || 0) + 1;
      }
    });
    let best = null, max = 0;
    Object.keys(counts).forEach(k => {
      if (counts[k] > max) { max = counts[k]; best = k; }
    });
    return best ? { color: best, count: max } : null;
  }

  function scoreSpot(spot, meta, effMode, wx, spotEntries) {
    let score = (meta[effMode] || 3) * 14;
    if (spot.star && effMode !== "cold") score += 8;

    let windMatch = null;
    if (wx && wx.windDir) {
      const strongWind = wx.windSpeed >= 7.5;
      if (effMode === "cold" || strongWind) {
        if (meta.shelter.includes(wx.windDir)) { score += 16; windMatch = "shelter"; }
        else if (meta.winds.includes(wx.windDir) && strongWind && spot.zone === "C") { score -= 18; }
      } else {
        if (meta.winds.includes(wx.windDir)) { score += 16; windMatch = "windward"; }
        else if (meta.shelter.includes(wx.windDir)) { score += 4; }
      }
    }

    const catches = spotEntries.filter(e => e.fishLen > 0);
    const maxLen = catches.reduce((m, e) => Math.max(m, e.fishLen), 0);
    if (catches.length > 0) {
      score += Math.min(28, catches.length * 8 + (maxLen >= 85 ? 8 : 0));
    }

    return {
      score: Math.max(10, Math.min(99, Math.round(score))),
      windMatch,
      catchCount: catches.length,
      maxLen
    };
  }

  window.renderAdvisorModule = function () {
    const mount = document.getElementById("advisorMount");
    if (!mount) return;

    const lang = window.HK27.getLang();
    const t = ADV_TEXT[lang] || ADV_TEXT.en;
    const entries = window.HK27.getEntries();
    const { removedCount: overlapCount } = deduplicateEntries(entries);
    const wx = window.HK27.getWeather();
    const reg = localStorage.getItem(window.HK27.REGIME_KEY) || "auto";

    const latestTemp = entries.length > 0 ? entries[0].waterTemp : null;
    const effMode = reg !== "auto" ? reg : (latestTemp != null && latestTemp < 11.5 ? "cold" : "post");

    let desc = "";
    if (reg === "auto") {
      if (latestTemp == null) desc = t.descAutoNone;
      else {
        const modeLabel = effMode === "cold" ? t.regColdTitle : t.regPostTitle;
        desc = t.descAutoDetected.replace("{temp}", latestTemp.toFixed(1)).replace("{mode}", modeLabel);
      }
    } else if (reg === "cold") desc = t.descCold;
    else if (reg === "post") desc = t.descPost;
    else desc = t.descSumAut;

    const isCloudy = wx ? wx.clouds >= 60 : false;
    const isWindy = wx ? wx.windSpeed >= 5.0 : false;
    let tacticCall = "";
    if (effMode === "cold") tacticCall = isCloudy ? t.tacticColdCloud : t.tacticColdSun;
    else if (isCloudy) tacticCall = t.tacticWarmCloud;
    else tacticCall = isWindy ? t.tacticWarmSunWind : t.tacticWarmSunCalm;

    const topColor = getTopLoggedColor(entries);
    const logBoostHtml = topColor
      ? `<div style="margin-top:6px; font-weight:700; color:#6ee7b7;">${t.tacticLogBoost.replace("{color}", topColor.color).replace("{count}", topColor.count)}</div>`
      : "";

    const ranked = window.HK27.SPOTS
      .filter(s => SPOT_META[s.id])
      .map(s => {
        const meta = SPOT_META[s.id];
        const sEntries = entries.filter(e => e.spotId === s.id);
        const res = scoreSpot(s, meta, effMode, wx, sEntries);
        return { spot: s, meta, sEntries, ...res };
      })
      .sort((a, b) => b.score - a.score);

    const cardsHtml = ranked.map((item, idx) => {
      const badgeColor = item.score >= 78 ? "#10b981" : item.score >= 60 ? "#0ea5e9" : "#64748b";
      const isOpen = expandedSpotId === item.spot.id;
      const tags = [
        `<span style="background:rgba(148,163,184,0.16); padding:2px 6px; border-radius:6px;">${t.tagZone.replace("{z}", item.spot.zone)} • ${item.meta.depth}</span>`
      ];
      if (item.windMatch === "windward") tags.push(`<span style="background:rgba(14,165,233,0.18); color:#7dd3fc; padding:2px 6px; border-radius:6px;">${t.tagWindward}</span>`);
      if (item.windMatch === "shelter") tags.push(`<span style="background:rgba(245,158,11,0.18); color:#fcd34d; padding:2px 6px; border-radius:6px;">${t.tagShelter}</span>`);
      if (item.catchCount > 0) tags.push(`<span style="background:rgba(16,185,129,0.2); color:#6ee7b7; padding:2px 6px; border-radius:6px;">${t.tagLogHit.replace("{n}", item.catchCount).replace("{max}", item.maxLen)}</span>`);

      let detailHtml = "";
      if (isOpen) {
        const histLines = item.sEntries.length > 0
          ? item.sEntries.slice(0, 5).map(e => {
              const d = new Date(e.timestamp).toLocaleDateString([], { month: "short", day: "numeric" });
              const c = e.fishLen > 0 ? `🐟 ${e.fishLen}cm` : "0";
              return `<div style="margin-top:3px; color:#cbd5e1;">• ${d}: ${c} | ${e.waterTemp.toFixed(1)}°C${e.lure ? " | " + e.lure : ""}${e.color ? " (" + e.color + ")" : ""}</div>`;
            }).join("")
          : `<div style="margin-top:3px; color:#94a3b8;">${t.detNoHistory}</div>`;

        detailHtml = `
          <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border); font-size:11px; color:#e2e8f0;">
            <div><strong>${t.detCoords}:</strong> ${item.spot.lat.toFixed(4)}°N, ${item.spot.lon.toFixed(4)}°E &nbsp;|&nbsp; <strong>${t.detBestWinds}:</strong> ${item.meta.winds.join(", ")}</div>
            <div style="margin-top:3px;"><strong>${t.detLure}:</strong> ${lang === "fi" ? item.meta.lureFi : item.meta.lureEn}</div>
            <div style="margin-top:5px;"><strong>${t.detHistory}:</strong>${histLines}</div>
          </div>
        `;
      }

      return `
        <div onclick="toggleSpotDetail('${item.spot.id}')" style="background:var(--surface-2); border:1px solid ${isOpen ? "var(--accent)" : "var(--border)"}; border-radius:11px; padding:10px 12px; margin-bottom:9px; cursor:pointer;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
            <strong style="font-size:13px; color:#fff;">${idx + 1}. ${item.spot[lang]} <span style="color:var(--muted); font-size:11px;">${isOpen ? "▲" : "▼"}</span></strong>
            <span style="background:${badgeColor}; color:#fff; font-size:11px; font-weight:800; padding:2px 8px; border-radius:999px;">${item.score} pts</span>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; font-size:11px; margin-bottom:5px;">${tags.join("")}</div>
          <div style="font-size:12px; color:#cbd5e1;">${lang === "fi" ? item.meta.noteFi : item.meta.noteEn}</div>
          ${detailHtml}
        </div>
      `;
    }).join("");

    const windVal = wx ? `${wx.windSpeed} m/s` : t.noWx;
    const windSub = wx ? `${wx.windDir} (${wx.windDeg}°)` : "-";
    const skyVal = wx ? `${wx.clouds}%` : t.noWx;
    const skySub = wx ? (wx.clouds < 35 ? (lang === "fi" ? "Aurinko" : "Bright Sun") : wx.clouds < 75 ? (lang === "fi" ? "Puolipilvi" : "Partly Cloudy") : (lang === "fi" ? "Pilvinen" : "Overcast")) : "-";
    const waterVal = latestTemp != null ? `${latestTemp.toFixed(1)} °C` : t.noTemp;
    const waterSub = latestTemp != null ? (latestTemp < 11.5 ? "< 11.5°C" : latestTemp <= 13.0 ? "11.5–13°C" : "> 13.0°C") : "-";

    const cleanBtnStyle = overlapCount > 0
      ? "margin-top:8px; width:100%; border-color:rgba(245,158,11,0.6); color:#fcd34d; background:rgba(245,158,11,0.12);"
      : "margin-top:8px; width:100%; opacity:0.75;";

    mount.innerHTML = `
      <div class="card">
        <h2>${t.heading}</h2>
        <div class="cond-grid">
          <div class="cond-tile"><span class="c-lbl">${t.tileWind}</span><span class="c-val">${windVal}</span><span class="c-sub">${windSub}</span></div>
          <div class="cond-tile"><span class="c-lbl">${t.tileSky}</span><span class="c-val">${skyVal}</span><span class="c-sub">${skySub}</span></div>
          <div class="cond-tile"><span class="c-lbl">${t.tileWater}</span><span class="c-val">${waterVal}</span><span class="c-sub">${waterSub}</span></div>
        </div>
        <div class="field" style="margin-bottom:8px;">
          <label>${t.lblRegime}</label>
          <div class="regime-grid">
            <button type="button" class="regime-btn ${reg === "auto" ? "active" : ""}" onclick="setAdvisorRegime('auto')"><strong>${t.regAutoTitle}</strong><span>${t.regAutoSub}</span></button>
            <button type="button" class="regime-btn ${reg === "cold" ? "active" : ""}" onclick="setAdvisorRegime('cold')"><strong>${t.regColdTitle}</strong><span>${t.regColdSub}</span></button>
            <button type="button" class="regime-btn ${reg === "post" ? "active" : ""}" onclick="setAdvisorRegime('post')"><strong>${t.regPostTitle}</strong><span>${t.regPostSub}</span></button>
            <button type="button" class="regime-btn ${reg === "sumaut" ? "active" : ""}" onclick="setAdvisorRegime('sumaut')"><strong>${t.regSumAutTitle}</strong><span>${t.regSumAutSub}</span></button>
          </div>
        </div>
        <div class="regime-desc">${desc}</div>
        <div style="background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.45); border-radius:10px; padding:10px 12px; font-size:12px; color:#e2e8f0;">
          <div style="font-weight:700; color:#6ee7b7; margin-bottom:3px;">${t.tacticTitle}</div>
          <div>${tacticCall}</div>
          ${logBoostHtml}
        </div>
      </div>

      <div class="card">
        <h2>${t.rankHeading}</h2>
        ${cardsHtml}
      </div>

      <div class="card">
        <h2>${t.syncTitle}</h2>
        <p style="font-size:12px; color:var(--muted); margin:0 0 10px 0;">${t.syncSub}</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button type="button" class="btn-sec" onclick="exportTeamJSON()">${t.btnExportJson}</button>
          <button type="button" class="btn-sec" onclick="triggerImportJSON()">${t.btnImportJson}</button>
        </div>
        <button type="button" class="btn-sec" style="${cleanBtnStyle}" onclick="cleanOverlappingLogs()">${t.btnCleanDupes.replace("{n}", overlapCount)}</button>
        <input type="file" id="teamJsonInput" accept=".json,application/json" style="display:none;" onchange="handleImportJSON(event)" />
      </div>
    `;
  };

  window.renderAdvisorModule();
})();
