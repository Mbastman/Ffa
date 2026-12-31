(function () {
  "use strict";

  const ACCESS_KEY = "ff_prod_access_v1";
  const TEMP_OVERRIDE_KEY = "ff_prod_temp_override_v1";

  const ADVICE = {
    pike: {
      frigid: {
        en: {
          regime: "Winter / Ice-Out (< 5.0°C)",
          depth: "2.5 – 6.0 m deep bay basins, channel edges & slow mud slopes",
          shoreDepth: "2.0 – 5.0 m deep harbour walls, piers & steep shoreline ledges",
          lure: "Dead-slow Soft Bait >20cm, vertical jigs or suspending Jerkbaits (5–10 s pauses)",
          color: "Firetiger, Chartreuse, White/Pink, Motoroil",
          blueprint: "Fish ultra-slow near deep basins bordering shallow bays; winter/ice-out pike conserve energy."
        },
        fi: {
          regime: "Talvi / Jäidenlähtö (< 5,0°C)",
          depth: "2,5 – 6,0 m syvät lahtien montut, väylänreunat ja loivat mutapenkat",
          shoreDepth: "2,0 – 5,0 m syvät satama-altaat, laiturit ja jyrkät rantapenkereet",
          lure: "Erittäin hidas Soft Bait >20cm, vertikaalijigit tai suspending-jerkbaitit (5–10 s pysäytykset)",
          color: "Firetiger, Chartreuse, Valkoinen/Pinkki, Motoroil",
          blueprint: "Kalasta erittäin hitaasti syvien monttujen reunoilta; kylmän veden hauki säästää energiaa."
        }
      },
      cold: {
        en: {
          regime: "Pre-Spawn / Early Spring (5.0 – 11.5°C)",
          depth: "1.0 – 3.0 m sheltered inner bays, dark mud/sand bottoms & reed pockets",
          shoreDepth: "1.0 – 2.5 m castable shallow bay edges, reed lines & sunny shoreline rocks",
          lure: "Slow-suspended Jerkbaits or Soft Bait >20cm with long 3–5 s pauses",
          color: "Firetiger, Chartreuse, Orange/Gold",
          blueprint: "Target sheltered inner bays and reed pockets within 15 km that warm 1–2°C faster than open water."
        },
        fi: {
          regime: "Kevät / Ennen kutua (5,0 – 11,5°C)",
          depth: "1,0 – 3,0 m suojaisat sisälahdet, tummat pohjat ja ruovikkolahdelmat",
          shoreDepth: "1,0 – 2,5 m rannalta heitettävät matalat lahdenreunat, ruovikot ja aurinkoiset rantakalliot",
          lure: "Hitaasti uppoavat jerkbaitit tai Soft Bait >20cm pitkillä 3–5 s pysäytyksillä",
          color: "Firetiger, Chartreuse, Oranssi/Kulta",
          blueprint: "Etsi 15 km säteellä suojaisia sisälahtia ja ruovikkopoukamia, joissa vesi lämpenee 1–2°C nopeammin."
        }
      },
      mid: {
        en: {
          regime: "Post-Spawn / Autumn Prime (11.5 – 16.0°C)",
          depth: "2.0 – 4.5 m bladderwrack/weed shelves, straits & current-swept points",
          shoreDepth: "1.5 – 4.0 m strait currents, rocky points & castable weedlines",
          lure: "Soft Bait >20cm, Wobblers & Spinnerbaits on steady retrieve",
          color: "Baltic Herring / Roach, Perch, Firetiger",
          blueprint: "Focus on straits, island points, and 2–4 m weed shelves bordering deeper water."
        },
        fi: {
          regime: "Kudun jälkeinen / Syksy (11,5 – 16,0°C)",
          depth: "2,0 – 4,5 m rakkolevä-/kasvustopenkat, salmet ja virtaavat niemenkärjet",
          shoreDepth: "1,5 – 4,0 m salmien virrat, kallioniemenkärjet ja heittoetäisyyden kasvustorajat",
          lure: "Soft Bait >20cm, vaaput (Wobbler) ja spinnerbaitit tasaisella kelauksella",
          color: "Silakka / Särki, Ahven, Firetiger",
          blueprint: "Keskity salmiin, niemenkärkiin ja 2–4 m kasvustopenkkoihin syvemmän veden äärellä."
        }
      },
      warm: {
        en: {
          regime: "Warm Summer (> 16.0°C)",
          depth: "3.5 – 7.0 m outer rocky drop-offs, deep weedlines & pelagic baitfish schools",
          shoreDepth: "2.5 – 5.5 m steep rocky shoreline drop-offs, piers & deep points",
          lure: "Heavy-headed Soft Bait >20cm, deep Wobblers & fast Spoons",
          color: "Natural Herring/Bleak, Blue/Silver, Motoroil",
          blueprint: "Hunt steep rocky drop-offs and current-swept points where baitfish stack up in oxygenated water."
        },
        fi: {
          regime: "Lämmin kesävesi (> 16,0°C)",
          depth: "3,5 – 7,0 m ulkosaariston/selkien syväpenkat, syvät kasvustorajat ja muikkuparvet",
          shoreDepth: "2,5 – 5,5 m jyrkät rantakallioiden syväpenkat, laiturit ja virtaavat niemenkärjet",
          lure: "Painotetut Soft Bait >20cm, syvännevaaput ja nopeat lusikat (Spoon)",
          color: "Luonnollinen silakka/salakka, Sininen/Hopea, Motoroil",
          blueprint: "Kalasta jyrkkiä kivikkopenkkoja ja niemenkärkiä, joihin täkyparvet pakkautuvat."
        }
      }
    },
    perch: {
      frigid: {
        en: {
          regime: "Winter / Ice-Out (< 5.0°C)",
          depth: "5.0 – 10.0 m deep basins, steep fairway slopes & winter holes",
          shoreDepth: "4.0 – 7.5 m deep harbour piers & steep strait channels",
          lure: "Balance jigs, vertical spoons & micro Soft Bait <20cm (5–7 cm) dead-sticked",
          color: "Silver/Blue, Copper/Red, Chartreuse, Glow",
          blueprint: "Target deep basins and steep channel drop-offs where winter perch pack tightly on bottom."
        },
        fi: {
          regime: "Talvi / Jäidenlähtö (< 5,0°C)",
          depth: "5,0 – 10,0 m syvät montut, jyrkät väyläluiskat ja talvehtimissyvänteet",
          shoreDepth: "4,0 – 7,5 m syvät satamalaiturit ja jyrkät salmiväylät",
          lure: "Tasapainopilkit, pystypilkit ja mikrojigit (5–7 cm) pitkillä pidoilla",
          color: "Hopea/Sininen, Kupari/Punainen, Chartreuse, UV",
          blueprint: "Etsi syviä monttuja ja jyrkkiä väyläpenkkoja, joihin talviahven pakkautuu pohjaan."
        }
      },
      cold: {
        en: {
          regime: "Cold Spring / Late Autumn (5.0 – 11.0°C)",
          depth: "3.5 – 7.0 m channel edges, bay mouths & slow drop-offs",
          shoreDepth: "2.5 – 5.5 m harbour walls, piers & steep shoreline ledges",
          lure: "Soft Bait <20cm (7–9 cm finesse/Ned jigs) with long bottom pauses",
          color: "Motoroil, Green Pumpkin, Bloodworm",
          blueprint: "Scan deep straits and bay entrances where perch stage before/after spawning."
        },
        fi: {
          regime: "Kylmä kevät / Loppusyksy (5,0 – 11,0°C)",
          depth: "3,5 – 7,0 m salmien reunat, lahdensuut ja loivat penkat",
          shoreDepth: "2,5 – 5,5 m satama-altaat, laiturit ja jyrkät rantapenkereet",
          lure: "Soft Bait <20cm (7–9 cm finesse-/Ned-jigit) pitkillä pohjapysäytyksillä",
          color: "Motoroil, Green Pumpkin, Surviaissääski",
          blueprint: "Etsi syviä salmia ja lahdensuita, joihin ahven kerääntyy ennen kutua ja loppusyksyllä."
        }
      },
      mid: {
        en: {
          regime: "Active Spring/Autumn (11.0 – 16.5°C)",
          depth: "2.5 – 5.5 m rocky shoals, gravel bars & current-swept points",
          shoreDepth: "2.0 – 4.5 m rocky shoreline points, piers & current-washed strait edges",
          lure: "Soft Bait <20cm (7–10 cm paddle-tails), Spoons & twitching Wobblers",
          color: "Perch, Motoroil, Chartreuse, White/Silver",
          blueprint: "Work rocky points, piers, and strait edges where current pushes baitfish within casting range."
        },
        fi: {
          regime: "Aktiivinen kevät/syksy (11,0 – 16,5°C)",
          depth: "2,5 – 5,5 m kivikkopakat, soraharjanteet ja virtaavat kärjet",
          shoreDepth: "2,0 – 4,5 m kivikkoiset niemenkärjet, laiturit ja virtaavat salmenreunat",
          lure: "Soft Bait <20cm (7–10 cm kalajigit), lusikat ja twitch-vaaput",
          color: "Ahven, Motoroil, Chartreuse, Valkoinen/Hopea",
          blueprint: "Pomputa jigiä kivikkoisten niemenkärkien ja salmenreunojen penkkaa pitkin."
        }
      },
      warm: {
        en: {
          regime: "Warm Summer (> 16.5°C)",
          depth: "1.5 – 4.5 m sun-warmed rock reefs, weed pockets & surface baitfish schools",
          shoreDepth: "1.5 – 4.0 m sun-warmed granite ledges, piers & rocky points at dawn/dusk",
          lure: "Fast-hopped Soft Bait <20cm, small Spoons & shallow Wobblers",
          color: "Bleak/Silver, Firetiger, Perch, Pink",
          blueprint: "Target sun-warmed granite points and piers; watch for surface baitfish ripples."
        },
        fi: {
          regime: "Lämmin kesävesi (> 16,5°C)",
          depth: "1,5 – 4,5 m aurinkoiset kivikkoriutat, kasvustoaukot ja pikkukalaparvet",
          shoreDepth: "1,5 – 4,0 m aurinkoiset rantakalliot, laiturit ja kivikkokärjet aamulla/illalla",
          lure: "Nopea Soft Bait <20cm jigaus, pienet lusikat ja matalauintiset vaaput",
          color: "Salakka/Hopea, Firetiger, Ahven, Pinkki",
          blueprint: "Kalasta aurinkoisia rantakallioita ja niemenkärkiä; tarkkaile pintakaloja."
        }
      }
    },
    zander: {
      frigid: {
        en: {
          regime: "Winter / Cold Deep (< 6.0°C)",
          depth: "8.0 – 15.0 m deepest clay basins & winter shipping channel holes",
          shoreDepth: "6.0 – 10.0 m deepest harbour basins & steep fairway walls",
          lure: "Vertical Soft Bait <20cm (12–15 cm) or heavy jig heads with minimal movement",
          color: "Chartreuse, UV Pearl, White/Pink, Glow",
          blueprint: "Zander gather in the deepest oxygen-rich basins; use slow vertical presentations."
        },
        fi: {
          regime: "Talvi / Kylmä syvävesi (< 6,0°C)",
          depth: "8,0 – 15,0 m syvimmät savimontut ja laivaväylien talvehtimissyvänteet",
          shoreDepth: "6,0 – 10,0 m syvimmät satama-altaat ja jyrkät väylänseinämät",
          lure: "Vertikaalijigit (12–15 cm) tai raskaat jigipäät lähes paikallaan uittaen",
          color: "Chartreuse, UV-helmiäinen, Valkoinen/Pinkki, Glow",
          blueprint: "Kuha pakkautuu syvimpiin hapekkaisiin monttuihin; käytä erittäin rauhallista uittoa."
        }
      },
      cold: {
        en: {
          regime: "Cold Spring / Late Autumn (6.0 – 12.0°C)",
          depth: "5.5 – 9.5 m deep clay slopes, strait trenches & thermal refuges",
          shoreDepth: "4.5 – 8.0 m deep strait channels & steep fairway shoreline slopes",
          lure: "Soft Bait <20cm (11–14 cm slim fork-tails) with slow bottom pauses",
          color: "Chartreuse, White/Pink, UV Pearl",
          blueprint: "Focus on deep straits and steep fairway slopes within casting reach from shore."
        },
        fi: {
          regime: "Kylmä kevät / Loppusyksy (6,0 – 12,0°C)",
          depth: "5,5 – 9,5 m syvät saviluiskat, salmien syvänteet ja lämpötaskut",
          shoreDepth: "4,5 – 8,0 m syvät salmet ja jyrkät väylänrannan luiskat",
          lure: "Soft Bait <20cm (11–14 cm haarapyrstöjigit) rauhallisella uitolla",
          color: "Chartreuse, Valkoinen/Pinkki, UV-helmiäinen",
          blueprint: "Keskity syviin salmiin ja jyrkkiin väyläluiskiin, joihin yltää rannalta."
        }
      },
      mid: {
        en: {
          regime: "Pre/Post-Spawn Transition (12.0 – 17.0°C)",
          depth: "3.0 – 6.5 m turbid clay flats, sound mouths & 4 m ledges",
          shoreDepth: "2.5 – 5.0 m turbid bay edges, piers & sound mouths",
          lure: "Soft Bait <20cm (10–13 cm shads) & Wobblers at dawn/dusk",
          color: "Chartreuse, Motoroil, Lime/Orange, Smelt",
          blueprint: "Look for stained clay bays, piers, and current-fed sound mouths with 3–5 m breaks."
        },
        fi: {
          regime: "Kutuajan siirtymä (12,0 – 17,0°C)",
          depth: "3,0 – 6,5 m savisameat tasangot, salmensuut ja 4 m penkat",
          shoreDepth: "2,5 – 5,0 m savisameat lahdenreunat, laiturit ja salmensuut",
          lure: "Soft Bait <20cm (10–13 cm kalajigit) ja vaaput hämärän aikaan",
          color: "Chartreuse, Motoroil, Lime/Oranssi, Kuore",
          blueprint: "Etsi savisameita lahtia, laitureita ja virtaavia salmensuita, joissa on 3–5 m penkkoja."
        }
      },
      warm: {
        en: {
          regime: "Prime Summer (> 17.0°C)",
          depth: "2.0 – 5.0 m shallow rocky reefs at dusk/night, or 5–8 m pelagic thermocline by day",
          shoreDepth: "1.5 – 4.0 m rocky shoreline points & piers with shallow wobblers at dusk/night",
          lure: "Soft Bait <20cm by day; shallow-running Wobblers after sunset",
          color: "Chartreuse, Bleak/Silver, Clown, Glow/UV",
          blueprint: "Cast shallow wobblers along rocky points and piers from dusk into night."
        },
        fi: {
          regime: "Paras kesäkausi (> 17,0°C)",
          depth: "2,0 – 5,0 m matalat kivikkoriutat illalla/yöllä, päivällä 5–8 m välivesi/penkat",
          shoreDepth: "1,5 – 4,0 m kivikkoiset niemenkärjet ja laiturit matalauintisella vaapulla illalla/yöllä",
          lure: "Soft Bait <20cm päivällä; matalauintiset vaaput (Wobbler) auringonlaskun jälkeen",
          color: "Chartreuse, Salakka/Hopea, Clown, UV",
          blueprint: "Heitä matalauintista vaappua kivikkoisilta niemenkärjiltä ja laitureilta hämärässä ja yöllä."
        }
      }
    }
  };

  let map = null;
  let layerGroup = null;
  let chartLayer = "topo";
  let accessMode = localStorage.getItem(ACCESS_KEY) === "shore" ? "shore" : "boat";
  let tempOverride = localStorage.getItem(TEMP_OVERRIDE_KEY) || "";
  let osmCache = { key: "", spots: [], loading: false };

  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function topKey(obj) { const e = Object.entries(obj).sort((a, b) => b[1] - a[1]); return e.length ? e[0] : null; }

  function distKm(lat1, lon1, lat2, lon2) {
    const r = Math.PI / 180;
    const dLat = (lat2 - lat1) * r;
    const dLon = (lon2 - lon1) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function makePin(bg, txt, pulse) {
    const ring = pulse ? "box-shadow:0 0 0 5px rgba(245,158,11,.35), 0 2px 6px rgba(0,0,0,.6);" : "box-shadow:0 2px 6px rgba(0,0,0,.5);";
    return L.divIcon({
      className: "",
      html: `<div style="background:${bg};color:#fff;font-weight:800;font-size:11px;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #fff;${ring}">${txt}</div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });
  }

  function classifySpot(tags) {
    if (!tags) return "island";
    if (tags.man_made === "pier" || tags.man_made === "breakwater" || tags.leisure === "fishing") return "shore_structure";
    if (tags.natural === "bay" || tags.natural === "cove") return "bay";
    if (tags.natural === "strait") return "strait";
    if (tags.natural === "cape" || tags.natural === "peninsula") return "cape";
    if (tags.natural === "reef" || tags.natural === "shoal" || tags.seamark === "rock") return "reef";
    if (tags.place === "islet" || tags.natural === "rock") return "islet";
    return "island";
  }

  function scoreFeatureForRegime(feat, sp, band, lang, isShore) {
    const k = feat.kind;
    let score = 50;
    let reasonEn = "Structure & depth transition";
    let reasonFi = "Rakenne- ja syvyysvaihtelu";

    if (k === "shore_structure") {
      score = isShore ? 94 : 74;
      reasonEn = "Pier / breakwater — current & drop-off right from shore";
      reasonFi = "Laituri / aallonmurtaja — virtaus ja syvyyspenkka suoraan rannalta";
      return { score, reason: lang === "fi" ? reasonFi : reasonEn };
    }

    if (sp === "pike") {
      if (band === "frigid") {
        if (k === "strait") { score = 95; reasonEn = "Deep strait basin — winter/ice-out pike holding edge"; reasonFi = "Syvä salmimonttu — talvi-/jäidenlähtöhauen oleskelureuna"; }
        else if (k === "bay") { score = 88; reasonEn = "Deep bay basin bordering first ice-free edges"; reasonFi = "Syvä lahtimonttu ensimmäisten sulapaikkojen äärellä"; }
        else { score = 70; reasonEn = "Deep drop-off next to sheltered water"; reasonFi = "Syvä penkka suojaisan veden vieressä"; }
      } else if (band === "cold") {
        if (k === "bay") { score = 96; reasonEn = "Sheltered bay — warms fastest in cold water"; reasonFi = "Suojaisa lahti — lämpenee nopeimmin kylmässä vedessä"; }
        else if (k === "strait") { score = 84; reasonEn = "Narrow strait — thermal flow & ambush edge"; reasonFi = "Kapea salmi — virtaus ja väijymisreuna"; }
        else if (k === "cape") { score = 82; reasonEn = "Sheltered point next to shallow bay"; reasonFi = "Suojaisa niemenkärki matalan lahden vieressä"; }
        else { score = 62; reasonEn = "Leeward shoreline reed/weed pocket"; reasonFi = "Suojanpuolen ranta- ja kasvustoreuna"; }
      } else if (band === "mid") {
        if (k === "strait") { score = 95; reasonEn = "Current-swept strait — prime post-spawn highway"; reasonFi = "Virtaava salmi — huippupaikka kudun jälkeen"; }
        else if (k === "cape") { score = 91; reasonEn = "Point with 2–4 m bladderwrack/weed shelf"; reasonFi = "Niemenkärki ja 2–4 m rakkoleväpenkka"; }
        else if (k === "bay") { score = 82; reasonEn = "Bay mouth weedline border"; reasonFi = "Lahdensuun kasvustoraja"; }
        else { score = 76; reasonEn = "Island shoreline shelf"; reasonFi = "Saaren rantapenkka"; }
      } else {
        if (k === "islet" || k === "reef") { score = 96; reasonEn = "Outer islet/reef — oxygenated deep drop-off"; reasonFi = "Ulkoluoto/kari — hapekas syväpenkka"; }
        else if (k === "cape") { score = isShore ? 95 : 88; reasonEn = "Exposed rocky point holding baitfish within reach"; reasonFi = "Tuulenpuolen kallioniementärki ja täkyparvet"; }
        else if (k === "strait") { score = isShore ? 88 : 78; reasonEn = "Deep current-swept strait edge"; reasonFi = "Syvä virtaava salmenreuna"; }
        else if (k === "island") { score = 80; reasonEn = "Outer island steep rocky edge"; reasonFi = "Ulomman saaren jyrkkä kivikkoreuna"; }
        else { score = 64; reasonEn = "Deep channel edge near bay exit"; reasonFi = "Syväväylän reuna lahden ulkopuolella"; }
      }
    } else if (sp === "perch") {
      if (band === "frigid") {
        if (k === "strait") { score = 96; reasonEn = "Deep strait channel — winter perch schooling trench"; reasonFi = "Syvä salmiväylä — talviahvenen parveutumismonttu"; }
        else if (k === "bay") { score = 86; reasonEn = "Deep sheltered bay basin"; reasonFi = "Syvä suojaisa lahtimonttu"; }
        else { score = 72; reasonEn = "Steep winter drop-off"; reasonFi = "Jyrkkä talvipenkka"; }
      } else if (band === "cold") {
        if (k === "strait") { score = 94; reasonEn = "Deep strait channel slope"; reasonFi = "Syvän salmen väyläluiska"; }
        else if (k === "cape") { score = 86; reasonEn = "Point dropping into deep basin"; reasonFi = "Syvään monttuun putoava kärki"; }
        else { score = 72; reasonEn = "Deep edge transition"; reasonFi = "Syvän reunan taitekohta"; }
      } else if (band === "mid") {
        if (k === "islet" || k === "reef") { score = 96; reasonEn = "Rocky shoal/islet — prime 3–5 m perch crown"; reasonFi = "Kivikkoluoto/kari — huippu 3–5 m ahvenpakka"; }
        else if (k === "cape") { score = isShore ? 95 : 90; reasonEn = "Current-washed gravel/rock point"; reasonFi = "Virtaava sora-/kivikkokärki"; }
        else if (k === "strait") { score = isShore ? 90 : 84; reasonEn = "Strait current edge"; reasonFi = "Salmen virtausreuna"; }
        else { score = 74; reasonEn = "Island rocky shelf"; reasonFi = "Saaren kivikkopenkka"; }
      } else {
        if (k === "islet" || k === "reef") { score = 97; reasonEn = "Sun-warmed rock reef & baitfish school spot"; reasonFi = "Aurinkoinen kivikkokari ja pikkukalaparvet"; }
        else if (k === "cape") { score = isShore ? 94 : 84; reasonEn = "Sun-warmed granite point & rocky drop"; reasonFi = "Aurinkoinen kallioniementärki ja kivikkopenkka"; }
        else if (k === "island") { score = 86; reasonEn = "Outer island rocky shoal"; reasonFi = "Ulkosaaren kivikkomatalikko"; }
        else { score = 76; reasonEn = "Point with weed/rock edge"; reasonFi = "Niemenkärjen kasvusto-/kivikkoreuna"; }
      }
    } else {
      if (band === "frigid") {
        if (k === "strait") { score = 96; reasonEn = "Deepest strait basin — winter zander sanctuary"; reasonFi = "Syvin salmimonttu — talvikuhan syvänne"; }
        else if (k === "bay") { score = 85; reasonEn = "Deepest clay bay depression"; reasonFi = "Syvin savilahden syvänne"; }
        else { score = 70; reasonEn = "Deep fairway trench"; reasonFi = "Syvä väylämonttu"; }
      } else if (band === "cold") {
        if (k === "strait") { score = 95; reasonEn = "Deep channel slope & thermal refuge"; reasonFi = "Syvä salmiluiska ja lämpötasku"; }
        else if (k === "bay") { score = 82; reasonEn = "Deep clay basin edge"; reasonFi = "Syvän savimontun reuna"; }
        else { score = 70; reasonEn = "Deep fairway drop-off"; reasonFi = "Syvän väylän penkka"; }
      } else if (band === "mid") {
        if (k === "bay") { score = 96; reasonEn = "Turbid clay bay — early warming & zander staging"; reasonFi = "Savisamea lahti — nopea lämpeneminen ja kuhan nousu"; }
        else if (k === "strait") { score = 92; reasonEn = "Current-fed sound mouth (3.5–5 m break)"; reasonFi = "Virtaava salmensuu (3,5–5 m penkka)"; }
        else { score = 78; reasonEn = "4 m ledge near stained water"; reasonFi = "4 m penkka samean veden äärellä"; }
      } else {
        if (k === "islet" || k === "reef") { score = 96; reasonEn = "Shallow rocky reef for dusk/night wobblers"; reasonFi = "Matala kivikkokari ilta-/yövaapuille"; }
        else if (k === "cape") { score = isShore ? 95 : 89; reasonEn = "Rocky point bordering 5–7 m edge for dusk wobblers"; reasonFi = "Kivikkokärki syvän reunan vieressä iltavaapuille"; }
        else if (k === "strait") { score = isShore ? 91 : 84; reasonEn = "Current edge with pelagic smelt/bleak"; reasonFi = "Virtausreuna ja kuore-/salakkaparvet"; }
        else { score = 75; reasonEn = "Island reef drop-off"; reasonFi = "Saaren riuttapenkka"; }
      }
    }
    return { score, reason: lang === "fi" ? reasonFi : reasonEn };
  }

  function extractWaterEdgeCoord(el, refLat, refLon) {
    if (el.lat != null && el.lon != null) {
      return { lat: el.lat, lon: el.lon };
    }
    if (Array.isArray(el.geometry) && el.geometry.length > 0) {
      let best = el.geometry[0];
      let bestD = distKm(refLat, refLon, best.lat, best.lon);
      for (let i = 1; i < el.geometry.length; i++) {
        const pt = el.geometry[i];
        const d = distKm(refLat, refLon, pt.lat, pt.lon);
        if (d < bestD) { bestD = d; best = pt; }
      }
      return { lat: best.lat, lon: best.lon };
    }
    if (el.center && el.center.lat != null && el.center.lon != null) {
      return { lat: el.center.lat, lon: el.center.lon };
    }
    return null;
  }

  function nearestWalkMeters(lat, lon, roadNodes, pathNodes) {
    let minRoad = Infinity;
    for (let i = 0; i < roadNodes.length; i++) {
      const d = distKm(lat, lon, roadNodes[i][0], roadNodes[i][1]) * 1000;
      if (d < minRoad) minRoad = d;
    }
    if (minRoad <= 160) return { accessible: true, walkM: Math.round(minRoad), viaTrail: false };

    let minPath = Infinity;
    for (let i = 0; i < pathNodes.length; i++) {
      const d = distKm(lat, lon, pathNodes[i][0], pathNodes[i][1]) * 1000;
      if (d < minPath) minPath = d;
    }
    if (minPath <= 150 && minRoad <= 750) {
      return { accessible: true, walkM: Math.round(minRoad), viaTrail: true };
    }
    return { accessible: false, walkM: Math.round(minRoad), viaTrail: false };
  }

  async function fetchOsmSpotsWithin15km(lat, lon) {
    const key = `${lat.toFixed(2)}_${lon.toFixed(2)}`;
    if (osmCache.key === key && osmCache.spots.length) return osmCache.spots;
    if (osmCache.loading) return osmCache.spots;
    osmCache.loading = true;
    try {
      const latS = lat.toFixed(4);
      const lonS = lon.toFixed(4);
      const q = `[out:json][timeout:16];(
        node["natural"~"bay|cove|cape|peninsula|strait|reef|shoal"]["name"]["waterway"!~"."](around:15000,${latS},${lonS});
        way["natural"~"bay|cove|cape|peninsula|strait|reef|shoal"]["name"]["waterway"!~"."](around:15000,${latS},${lonS});
        node["place"~"island|islet"]["name"](around:15000,${latS},${lonS});
        way["place"~"island|islet"]["name"](around:15000,${latS},${lonS});
        way["man_made"~"pier|breakwater"]["name"](around:15000,${latS},${lonS});
      )->.spots;
      (
        way(around.spots:650)["highway"~"primary|secondary|tertiary|unclassified|residential|service|living_street"];
      )->.roads;
      (
        way(around.spots:250)["highway"~"footway|path|track|cycleway|steps"];
      )->.paths;
      .spots out geom 130;
      .roads out geom 600;
      .paths out geom 600;`;

      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: "data=" + encodeURIComponent(q)
      });
      if (!res.ok) throw new Error("Overpass HTTP " + res.status);
      const data = await res.json();

      const roadNodes = [];
      const pathNodes = [];
      const rawSpots = [];

      (data.elements || []).forEach((el) => {
        if (el.type === "way" && el.tags && el.tags.highway && Array.isArray(el.geometry)) {
          const hw = el.tags.highway;
          const isTrail = /^(footway|path|track|cycleway|steps)$/.test(hw);
          const target = isTrail ? pathNodes : roadNodes;
          for (let i = 0; i < el.geometry.length; i += 2) {
            target.push([el.geometry[i].lat, el.geometry[i].lon]);
          }
          if (el.geometry.length > 0) {
            const last = el.geometry[el.geometry.length - 1];
            target.push([last.lat, last.lon]);
          }
        } else if (el.tags && el.tags.name && !el.tags.highway && !el.tags.bridge && !el.tags.waterway) {
          rawSpots.push(el);
        }
      });

      const seen = new Set();
      const list = [];
      rawSpots.forEach((el) => {
        const name = el.tags.name;
        const coord = extractWaterEdgeCoord(el, lat, lon);
        if (!name || !coord) return;
        if (/(joki|oja|puro|koski)$/i.test(name.trim())) return;
        const norm = name.toLowerCase();
        if (seen.has(norm)) return;
        const d = distKm(lat, lon, coord.lat, coord.lon);
        if (d > 15.0) return;
        seen.add(norm);

        const kind = classifySpot(el.tags);
        const access = (kind === "islet" || kind === "reef")
          ? { accessible: false, walkM: 9999, viaTrail: false }
          : nearestWalkMeters(coord.lat, coord.lon, roadNodes, pathNodes);

        list.push({
          name,
          lat: coord.lat,
          lon: coord.lon,
          distKm: d,
          kind,
          shoreOk: access.accessible,
          walkM: access.walkM,
          viaTrail: access.viaTrail
        });
      });

      osmCache = { key, spots: list, loading: false };
      render();
      return list;
    } catch (e) {
      osmCache.loading = false;
      return [];
    }
  }

  function rankUserClusters(catches, refLat, refLon, lang) {
    const mapClusters = new Map();
    catches.forEach((c) => {
      if (c.gpsFix && typeof c.gpsFix.lat === "number") {
        const key = c.spotId || c.entryKey;
        if (!mapClusters.has(key)) {
          mapClusters.set(key, {
            id: key,
            name: lang === "fi" ? (c.spotFi || c.spotEn) : c.spotEn,
            lat: c.gpsFix.lat,
            lon: c.gpsFix.lon,
            distKm: distKm(refLat, refLon, c.gpsFix.lat, c.gpsFix.lon),
            count: 0,
            maxLen: 0
          });
        }
        const item = mapClusters.get(key);
        item.count += 1;
        if (c.fishLen > item.maxLen) item.maxLen = c.fishLen;
      }
    });
    return Array.from(mapClusters.values())
      .filter((cl) => cl.distKm <= 15.0)
      .sort((a, b) => (b.count * 100 + b.maxLen) - (a.count * 100 + a.maxLen));
  }

  function buildMap(refLat, refLon, userClusters, recSpots, lang) {
    const el = document.getElementById("advMap");
    if (!el || typeof L === "undefined") return;
    if (map) { map.remove(); map = null; }

    map = L.map(el, { zoomControl: false }).setView([refLat, refLon], 11);

    const openTopo = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
      maxZoom: 17,
      attribution: "© OpenTopoMap / OSM"
    });
    const kapsiTausta = L.tileLayer("https://tiles.kartat.kapsi.fi/taustakartta/{z}/{x}/{y}.png", {
      maxZoom: 18,
      opacity: 0.88,
      attribution: "© Maanmittauslaitos (Kapsi)"
    });
    const sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 18,
      attribution: "© Esri"
    });

    if (chartLayer === "sat") {
      sat.addTo(map);
    } else {
      openTopo.addTo(map);
      kapsiTausta.addTo(map);
    }

    layerGroup = L.layerGroup().addTo(map);

    L.circle([refLat, refLon], {
      radius: 15000,
      color: "#38bdf8",
      weight: 1.5,
      dashArray: "6 6",
      fillColor: "#38bdf8",
      fillOpacity: 0.05
    }).addTo(layerGroup);

    const boat = window.FFProd.getGpsFix();
    const meIcon = accessMode === "shore" ? "🚗" : "⛵";
    L.marker([refLat, refLon], { icon: makePin("#2563eb", meIcon, false) })
      .bindPopup(`<strong>${meIcon} ${boat ? (lang === "fi" ? "Nykyinen GPS-sijainti" : "Current GPS Location") : "Naantali (Default)"}</strong><br/>15 km ${lang === "fi" ? "hakusäde" : "search radius"}`)
      .addTo(layerGroup);

    recSpots.forEach((rs, idx) => {
      L.circleMarker([rs.lat, rs.lon], {
        radius: 16,
        color: "#f59e0b",
        weight: 2,
        fillColor: "#f59e0b",
        fillOpacity: 0.22
      }).addTo(layerGroup);

      const walkInfo = rs.shoreOk
        ? `<br/><span style="color:#86efac;">🚗 + 🚶 ~${rs.walkM} m ${lang === "fi" ? "kävely tieltä" : "walk from road"}</span>`
        : "";
      L.marker([rs.lat, rs.lon], { icon: makePin("#d97706", "★" + (idx + 1), true) })
        .bindPopup(`<strong>★ #${idx + 1} ${esc(rs.name)}</strong> (${rs.distKm.toFixed(1)} km)<br/><span style="color:#fcd34d;">${esc(rs.reason)}</span>${walkInfo}`)
        .addTo(layerGroup);
    });

    userClusters.forEach((cl) => {
      L.marker([cl.lat, cl.lon], { icon: makePin("#16a34a", "🐟", false) })
        .bindPopup(`<strong>🐟 ${esc(cl.name)}</strong> (${cl.distKm.toFixed(1)} km)<br/>${lang === "fi" ? "Omat saaliit" : "Your catches"}: ${cl.count} (${lang === "fi" ? "suurin" : "best"} ${cl.maxLen} cm)`)
        .addTo(layerGroup);
    });
  }

  function resolveEffectiveTemp(allLogs, spLogs) {
    const parsedOverride = parseFloat(tempOverride);
    if (tempOverride !== "" && !isNaN(parsedOverride)) {
      return { temp: parsedOverride, source: "manual" };
    }
    if (spLogs.length && !isNaN(Number(spLogs[0].waterTemp))) {
      return { temp: Number(spLogs[0].waterTemp), source: "log" };
    }
    if (allLogs.length && !isNaN(Number(allLogs[0].waterTemp))) {
      return { temp: Number(allLogs[0].waterTemp), source: "log" };
    }
    const logInput = document.getElementById("waterTemp");
    if (logInput && logInput.value !== "" && !isNaN(parseFloat(logInput.value))) {
      return { temp: parseFloat(logInput.value), source: "input" };
    }
    return { temp: 12.5, source: "default" };
  }

  function render() {
    const box = document.getElementById("advisorBox");
    if (!box || !window.FFProd) return;
    const sp = window.FFProd.getSpecies();
    const lang = window.FFProd.getLang();
    const allLogs = window.FFProd.getLogs();
    const logs = allLogs.filter((l) => (l.species || "pike") === sp);
    const meta = window.FFProd.SP_META[sp];
    const tagLabels = window.FFProd.TAG_LABELS || {};
    const isShore = accessMode === "shore";

    const boat = window.FFProd.getGpsFix();
    const refLat = boat ? boat.lat : window.FFProd.FALLBACK_COORDS.lat;
    const refLon = boat ? boat.lon : window.FFProd.FALLBACK_COORDS.lon;

    const resolved = resolveEffectiveTemp(allLogs, logs);
    const latestTemp = resolved.temp;

    let band = "mid";
    if (sp === "pike") {
      band = latestTemp < 5.0 ? "frigid" : (latestTemp < 11.5 ? "cold" : (latestTemp > 16.0 ? "warm" : "mid"));
    } else if (sp === "perch") {
      band = latestTemp < 5.0 ? "frigid" : (latestTemp < 11.0 ? "cold" : (latestTemp > 16.5 ? "warm" : "mid"));
    } else {
      band = latestTemp < 6.0 ? "frigid" : (latestTemp < 12.0 ? "cold" : (latestTemp > 17.0 ? "warm" : "mid"));
    }

    const info = ADVICE[sp][band][lang];
    const spName = lang === "fi" ? meta.fi : meta.en;

    const cacheKey = `${refLat.toFixed(2)}_${refLon.toFixed(2)}`;
    if (osmCache.key !== cacheKey && !osmCache.loading) {
      fetchOsmSpotsWithin15km(refLat, refLon);
    }

    const catches = logs.filter((l) => l.fishLen > 0);
    const lureC = {}, colorC = {}, structC = {}, retC = {};
    catches.forEach((l) => {
      if (l.lure) lureC[l.lure] = (lureC[l.lure] || 0) + 1;
      if (l.color) colorC[l.color] = (colorC[l.color] || 0) + 1;
      (l.structures || []).forEach((st) => { structC[st] = (structC[st] || 0) + 1; });
      if (l.retrieve) retC[l.retrieve] = (retC[l.retrieve] || 0) + 1;
    });

    const p = [];
    const tL = topKey(lureC), tC = topKey(colorC), tS = topKey(structC), tR = topKey(retC);
    if (tL) p.push(`<span class="tag tag-fish">🎣 ${esc(tL[0])} (${tL[1]})</span>`);
    if (tC) p.push(`<span class="tag tag-fish">🎨 ${esc(tC[0])} (${tC[1]})</span>`);
    if (tS && tagLabels[tS[0]]) p.push(`<span class="tag tag-fish">${tagLabels[tS[0]][lang]} (${tS[1]})</span>`);
    if (tR && tagLabels[tR[0]]) p.push(`<span class="tag tag-fish">${tagLabels[tR[0]][lang]} (${tR[1]})</span>`);

    const candidateSpots = isShore ? osmCache.spots.filter((s) => s.shoreOk) : osmCache.spots;
    const recSpots = candidateSpots.map((s) => {
      const scored = scoreFeatureForRegime(s, sp, band, lang, isShore);
      const finalScore = scored.score - s.distKm * 0.6;
      return Object.assign({}, s, { score: finalScore, reason: scored.reason });
    }).sort((a, b) => b.score - a.score).slice(0, 6);

    const userClusters = rankUserClusters(catches, refLat, refLon, lang);

    const emptyShoreMsg = lang === "fi"
      ? "Ei löytynyt tie-/polkuyhteydellä olevia rantakohteita 15 km säteellä — kokeile vaihtaa venetilaan tai päivitä GPS."
      : "No car + walk shoreline spots matched within 15 km — try switching to Boat mode or refreshing GPS.";

    const recHtml = recSpots.length
      ? recSpots.map((rs, idx) => {
          const walkBadge = isShore
            ? `<span class="tag tag-fish">🚗 + 🚶 ~${rs.walkM} m</span>`
            : (rs.shoreOk ? `<span class="tag">🚗 ~${rs.walkM} m</span>` : "");
          return `
            <div class="log-item" data-zoom-lat="${rs.lat}" data-zoom-lon="${rs.lon}" style="cursor:pointer;border-left:3px solid #f59e0b;">
              <div class="log-top">
                <span class="log-spot">★ #${idx + 1} ${esc(rs.name)}</span>
                <div style="display:flex;gap:4px;align-items:center;">
                  ${walkBadge}
                  <span class="tag" style="color:#fcd34d;border-color:rgba(245,158,11,.4);">${rs.distKm.toFixed(1)} km</span>
                </div>
              </div>
              <div class="log-meta" style="margin-bottom:0;color:#cbd5e1;">${esc(rs.reason)}</div>
            </div>
          `;
        }).join("")
      : `<div class="log-item"><div style="font-size:.84rem;color:#cbd5e1;">${osmCache.loading ? (lang === "fi" ? "⏳ Skannataan 15 km karttakohteita, teitä ja polkuja..." : "⏳ Scanning 15 km topo spots, roads & trails...") : (isShore && osmCache.spots.length ? emptyShoreMsg : "🧭 " + esc(info.blueprint))}</div></div>`;

    const activeDepthText = isShore ? info.shoreDepth : info.depth;
    const srcLabel = resolved.source === "manual"
      ? (lang === "fi" ? "Manuaali" : "Manual")
      : (resolved.source === "log" || resolved.source === "input"
        ? (lang === "fi" ? "Lokidata" : "Log data")
        : (lang === "fi" ? "Oletus" : "Default"));

    box.innerHTML = `
      <div class="card-title">
        <span>🧭 ${lang === "fi" ? "TAKTINEN OPAS" : "TACTICAL ADVISOR"} — ${meta.icon} ${spName.toUpperCase()}</span>
        <div class="pill">
          <button type="button" id="btnAccessBoat" class="${!isShore ? "active" : ""}">🚤 ${lang === "fi" ? "Vene" : "Boat"}</button>
          <button type="button" id="btnAccessShore" class="${isShore ? "active" : ""}">🥾 ${lang === "fi" ? "Ranta" : "Shore"}</button>
        </div>
      </div>
      <div class="log-item" style="margin-bottom:10px;">
        <div class="log-top" style="margin-bottom:8px;">
          <span class="log-spot">${esc(info.regime)}</span>
          <span class="tag">🌡️ ${latestTemp.toFixed(1)}°C (${srcLabel})</span>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <input type="number" step="0.1" id="advTempInput" value="${esc(tempOverride)}" placeholder="${lang === "fi" ? "Syötä vedenlämpö °C (tai tyhjä = loki)" : "Override water °C (blank = log data)"}" inputmode="decimal" style="padding:7px 9px;font-size:.84rem;">
          <button type="button" id="btnApplyTemp" class="btn btn-secondary btn-small">${lang === "fi" ? "Aseta" : "Set"}</button>
          ${tempOverride !== "" ? `<button type="button" id="btnAutoTemp" class="btn btn-secondary btn-small">↻ ${lang === "fi" ? "Loki" : "Auto"}</button>` : ""}
        </div>
      </div>
      <div class="log-item" style="margin-bottom:14px;">
        <div style="margin-bottom:8px;"><strong style="color:#38bdf8;">📍 ${lang === "fi" ? "Syvyys & Rakenne" : "Depth & Structure"}:</strong><br/><span style="font-size:.86rem;">${esc(activeDepthText)}</span></div>
        <div style="margin-bottom:8px;"><strong style="color:#38bdf8;">🎣 ${lang === "fi" ? "Viehe & Uittonopeus" : "Lure & Retrieve"}:</strong><br/><span style="font-size:.86rem;">${esc(info.lure)}</span></div>
        <div><strong style="color:#38bdf8;">🎨 ${lang === "fi" ? "Suositeltu väri" : "Recommended Color"}:</strong><br/><span style="font-size:.86rem;">${esc(info.color)}</span></div>
        ${p.length ? `<div style="margin-top:10px;padding-top:9px;border-top:1px solid #334155;"><div style="font-size:.76rem;font-weight:700;color:#94a3b8;margin-bottom:6px;">🧠 ${lang === "fi" ? "Toimivin kaava (saalishistoriasta)" : "Winning Pattern (from your catches)"}</div><div class="log-tags">${p.join("")}</div></div>` : ""}
      </div>
      <div class="card-title">
        <span>🗺️ ${lang === "fi" ? "MAASTOKARTTA (15 KM SÄDE)" : "TOPO CHART (15 KM RADIUS)"}</span>
        <div style="display:flex;gap:5px;">
          <button type="button" id="btnChartMode" class="btn btn-secondary btn-small">${chartLayer === "sat" ? "🗺️ Topo" : "🛰️ Sat"}</button>
          <button type="button" id="btnCenterMe" class="btn btn-secondary btn-small">🎯 Me</button>
        </div>
      </div>
      <div id="advMap" style="margin-bottom:14px;"></div>
      <div class="card-title"><span>★ ${isShore ? (lang === "fi" ? "RANTAPAIKAT (AUTO + KÄVELY, 15 KM)" : "SHORE SPOTS (CAR + WALK, 15 KM)") : (lang === "fi" ? "SUOSITELLUT OTTIPAIKAT (15 KM)" : "RECOMMENDED SPOTS WITHIN 15 KM")}</span></div>
      ${recHtml}
    `;

    const applyTemp = () => {
      const raw = document.getElementById("advTempInput").value.trim();
      tempOverride = raw;
      if (raw === "") localStorage.removeItem(TEMP_OVERRIDE_KEY);
      else localStorage.setItem(TEMP_OVERRIDE_KEY, raw);
      render();
    };
    document.getElementById("btnApplyTemp").addEventListener("click", applyTemp);
    document.getElementById("advTempInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") applyTemp();
    });
    const autoBtn = document.getElementById("btnAutoTemp");
    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        tempOverride = "";
        localStorage.removeItem(TEMP_OVERRIDE_KEY);
        render();
      });
    }

    document.getElementById("btnAccessBoat").addEventListener("click", () => {
      accessMode = "boat";
      localStorage.setItem(ACCESS_KEY, "boat");
      render();
    });
    document.getElementById("btnAccessShore").addEventListener("click", () => {
      accessMode = "shore";
      localStorage.setItem(ACCESS_KEY, "shore");
      render();
    });
    document.getElementById("btnChartMode").addEventListener("click", () => {
      chartLayer = chartLayer === "sat" ? "topo" : "sat";
      render();
    });
    document.getElementById("btnCenterMe").addEventListener("click", () => {
      window.FFProd.refreshGps();
      if (map) map.setView([refLat, refLon], 12);
    });
    box.querySelectorAll("[data-zoom-lat]").forEach((card) => {
      card.addEventListener("click", () => {
        const zLat = parseFloat(card.dataset.zoomLat);
        const zLon = parseFloat(card.dataset.zoomLon);
        if (map && !isNaN(zLat) && !isNaN(zLon)) {
          map.setView([zLat, zLon], 14);
          document.getElementById("advMap").scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    buildMap(refLat, refLon, userClusters, recSpots, lang);
  }

  window.FFProdAdvisor = {
    render,
    invalidateMap: () => { if (map) map.invalidateSize(); }
  };
  render();
})();
