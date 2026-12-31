(function () {
  "use strict";

  const SB_URL = "https://dajfmdbfkthbexyivcbl.supabase.co";
  const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhamZtZGJma3RoYmV4eWl2Y2JsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNzQ5MTMsImV4cCI6MjA5MTk1MDkxM30.t_Z9n89sU0g3G_z_R1X2X7p3Y_B8k6G3M2_P5K4H8N4";
  const GROUP_ID = "FFA2027";
  const CACHE_KEY = "ff_prod_sync_online_v1";

  let isOnline = localStorage.getItem(CACHE_KEY) === "1";

  function setSyncState(state, detail) {
    const btn = document.getElementById("btnSyncNow");
    if (!btn) return;
    btn.classList.remove("sync-on", "sync-off", "sync-busy");
    if (state === "on") {
      isOnline = true;
      localStorage.setItem(CACHE_KEY, "1");
      btn.classList.add("sync-on");
      btn.title = detail || "Cloud Sync Online — tap to sync now";
    } else if (state === "busy") {
      btn.classList.add("sync-busy");
      btn.title = detail || "Syncing...";
    } else {
      isOnline = false;
      localStorage.setItem(CACHE_KEY, "0");
      btn.classList.add("sync-off");
      btn.title = detail || "Sync Offline — tap to retry";
    }
  }

  function readHeaders() {
    return {
      "apikey": SB_KEY,
      "Authorization": "Bearer " + SB_KEY,
      "Accept": "application/json"
    };
  }

  function writeHeaders() {
    return {
      "apikey": SB_KEY,
      "Authorization": "Bearer " + SB_KEY,
      "Content-Type": "application/json",
      "Prefer": "resolution=merge-duplicates,return=minimal"
    };
  }

  function buildPayload(logs) {
    return logs.map((l) => ({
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
  }

  async function upsertRows(logs) {
    if (!Array.isArray(logs) || !logs.length) return true;
    const payload = buildPayload(logs);

    let res = await fetch(`${SB_URL}/rest/v1/fishing_logs?on_conflict=entry_key`, {
      method: "POST",
      headers: writeHeaders(),
      body: JSON.stringify(payload)
    });
    if (res.ok) return true;

    // Fallback if entry_key does not have a UNIQUE constraint in Postgres: insert only missing keys
    const existingRes = await fetch(`${SB_URL}/rest/v1/fishing_logs?group_id=eq.${encodeURIComponent(GROUP_ID)}&select=entry_key`, {
      headers: readHeaders()
    });
    if (!existingRes.ok) return false;
    const existingRows = await existingRes.json();
    const existingSet = new Set(existingRows.map((r) => r.entry_key));
    const freshOnly = payload.filter((p) => !existingSet.has(p.entry_key));
    if (!freshOnly.length) return true;

    const insRes = await fetch(`${SB_URL}/rest/v1/fishing_logs`, {
      method: "POST",
      headers: {
        "apikey": SB_KEY,
        "Authorization": "Bearer " + SB_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(freshOnly)
    });
    return insRes.ok;
  }

  async function pullAndMerge() {
    if (!window.FFProd) return;
    setSyncState("busy", "Syncing...");
    try {
      const url = `${SB_URL}/rest/v1/fishing_logs?group_id=eq.${encodeURIComponent(GROUP_ID)}&select=*`;
      const res = await fetch(url, { headers: readHeaders() });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${errTxt}`);
      }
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
          uid: Number(String(r.entry_key).split("_")[0]) || Date.now(),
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
      const pushed = await upsertRows(merged);
      setSyncState(pushed ? "on" : "off", pushed ? `Synced (${merged.length})` : "Push failed — check RLS/schema");
    } catch (e) {
      setSyncState("off", "Sync offline: " + (e && e.message ? e.message : "Network error"));
    }
  }

  async function pushAll(logs) {
    if (!Array.isArray(logs) || !logs.length) return;
    setSyncState("busy", "Pushing...");
    try {
      const ok = await upsertRows(logs);
      setSyncState(ok ? "on" : "off", ok ? `Synced (${logs.length})` : "Push failed");
    } catch (e) {
      setSyncState("off", "Sync offline");
    }
  }

  async function deleteEntry(entryKey) {
    if (!entryKey) return;
    try {
      const res = await fetch(`${SB_URL}/rest/v1/fishing_logs?entry_key=eq.${encodeURIComponent(entryKey)}&group_id=eq.${encodeURIComponent(GROUP_ID)}`, {
        method: "DELETE",
        headers: readHeaders()
      });
      setSyncState(res.ok ? "on" : "off");
    } catch (e) {
      setSyncState("off");
    }
  }

  const syncBtn = document.getElementById("btnSyncNow");
  if (syncBtn) {
    setSyncState(isOnline ? "on" : "off");
    syncBtn.addEventListener("click", pullAndMerge);
  }

  window.addEventListener("online", pullAndMerge);
  window.addEventListener("offline", () => setSyncState("off", "Browser offline"));

  window.FFProdSync = { pullAndMerge, pushAll, deleteEntry };
  pullAndMerge();
})();
