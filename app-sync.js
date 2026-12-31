(function () {
  "use strict";

  const SB_URL = "https://dajfmdbfkthbexyivcbl.supabase.co";
  const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhamZtZGJma3RoYmV4eWl2Y2JsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNzQ5MTMsImV4cCI6MjA5MTk1MDkxM30.t_Z9n89sU0g3G_z_R1X2X7p3Y_B8k6G3M2_P5K4H8N4";
  const GROUP_ID = "FFA2027";
  const CLOUD_FLAG = "ff_prod_cloud_on_v1";

  let cloudOn = localStorage.getItem(CLOUD_FLAG) !== "0";

  function setStatus(txt) {
    const el = document.getElementById("syncStatus");
    if (el) el.textContent = txt;
  }

  function updateToggleBtn() {
    const btn = document.getElementById("btnToggleCloud");
    if (btn) btn.textContent = cloudOn ? "Cloud: ON" : "Cloud: OFF";
  }

  function headers() {
    return {
      "apikey": SB_KEY,
      "Authorization": "Bearer " + SB_KEY,
      "Content-Type": "application/json",
      "Prefer": "resolution=merge-duplicates,return=minimal"
    };
  }

  async function pullAndMerge() {
    updateToggleBtn();
    if (!cloudOn) {
      setStatus("🔒 Local mode (Cloud OFF)");
      return;
    }
    if (!window.FFProd) return;
    setStatus("☁️ Syncing...");
    try {
      const url = `${SB_URL}/rest/v1/fishing_logs?group_id=eq.${encodeURIComponent(GROUP_ID)}&select=*`;
      const res = await fetch(url, { headers: headers() });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const rows = await res.json();
      const map = new Map();
      window.FFProd.getLogs().forEach((l) => {
        const k = l.entryKey || String(l.uid);
        l.entryKey = k;
        map.set(k, l);
      });
      rows.forEach((r) => {
        if (!r.entry_key) return;
        const g = r.gps_fix || {};
        map.set(r.entry_key, {
          entryKey: r.entry_key,
          uid: Number(r.entry_key.split("_")[0]) || Date.now(),
          timestamp: r.logged_at || new Date().toISOString(),
          angler: g.angler || r.angler || "Team",
          species: g.species || r.species || "pike",
          spotId: r.spot_id || "unknown",
          spotEn: r.spot_en || r.spot_id || "Spot",
          spotFi: r.spot_fi || r.spot_en || "Paikka",
          gpsFix: r.gps_fix || null,
          waterTemp: Number(r.water_temp) || 0,
          fishLen: Number(r.fish_len) || 0,
          clarity: r.clarity || "Slightly Stained",
          depth: r.depth || "",
          lure: r.lure || "",
          color: r.color || "",
          structures: Array.isArray(g.structures) ? g.structures : [],
          retrieve: g.retrieve || "",
          weather: r.weather || {}
        });
      });
      const merged = Array.from(map.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      window.FFProd.setLogsFromSync(merged);
      setStatus(`☁️ Synced (${merged.length})`);
      pushAll(merged, true);
    } catch (e) {
      setStatus("⚠️ Offline (Saved locally)");
    }
  }

  async function pushAll(logs, silent) {
    if (!cloudOn || !Array.isArray(logs) || !logs.length) return;
    try {
      const payload = logs.map((l) => ({
        entry_key: l.entryKey || String(l.uid),
        group_id: GROUP_ID,
        logged_at: l.timestamp,
        spot_id: l.spotId || "unknown",
        spot_en: l.spotEn || "Spot",
        spot_fi: l.spotFi || l.spotEn || "Paikka",
        gps_fix: Object.assign({}, l.gpsFix || {}, {
          angler: l.angler || "Team",
          species: l.species || "pike",
          structures: l.structures || [],
          retrieve: l.retrieve || ""
        }),
        water_temp: Number(l.waterTemp) || 0,
        fish_len: Number(l.fishLen) || 0,
        clarity: l.clarity || "",
        depth: l.depth || "",
        lure: l.lure || "",
        color: l.color || "",
        weather: l.weather || {}
      }));
      const res = await fetch(`${SB_URL}/rest/v1/fishing_logs?on_conflict=entry_key`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      if (!silent) setStatus(`☁️ Synced (${logs.length})`);
    } catch (e) {
      if (!silent) setStatus("⚠️ Offline (Saved locally)");
    }
  }

  async function deleteEntry(entryKey) {
    if (!cloudOn || !entryKey) return;
    try {
      await fetch(`${SB_URL}/rest/v1/fishing_logs?entry_key=eq.${encodeURIComponent(entryKey)}&group_id=eq.${encodeURIComponent(GROUP_ID)}`, {
        method: "DELETE",
        headers: headers()
      });
      setStatus("☁️ Deleted & synced");
    } catch (e) {}
  }

  const toggleBtn = document.getElementById("btnToggleCloud");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      cloudOn = !cloudOn;
      localStorage.setItem(CLOUD_FLAG, cloudOn ? "1" : "0");
      updateToggleBtn();
      if (cloudOn) pullAndMerge();
      else setStatus("🔒 Local mode (Cloud OFF)");
    });
  }

  const syncBtn = document.getElementById("btnSyncNow");
  if (syncBtn) syncBtn.addEventListener("click", pullAndMerge);

  window.FFProdSync = { pullAndMerge, pushAll, deleteEntry };
  pullAndMerge();
})();
