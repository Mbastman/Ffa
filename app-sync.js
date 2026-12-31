(function () {
  "use strict";

  const SB_URL = "https://yqjffpugztnigrjsxsut.supabase.co";
  const SB_KEY = "sb_publishable_2ibaFvPcL-J3X8wquPDLeA_AwQI45VA";
  const GROUP_ID = "FFA2027";
  const CACHE_KEY = "ff_prod_sync_online_v3";

  let isOnline = localStorage.getItem(CACHE_KEY) === "1";

  function authHeaders(extra) {
    const h = { "apikey": SB_KEY };
    if (SB_KEY.startsWith("eyJ")) {
      h["Authorization"] = "Bearer " + SB_KEY;
    }
    return Object.assign(h, extra || {});
  }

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

  function showToast(msg) {
    const el = document.getElementById("saveStatus");
    if (!el) return;
    el.textContent = msg;
    setTimeout(() => { if (el.textContent === msg) el.textContent = ""; }, 4000);
  }

  function buildPayload(logs) {
    return logs.map((l) => ({
      entry_key: String(l.entryKey || l.uid),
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
    if (!Array.isArray(logs) || !logs.length) return { ok: true };
    const payload = buildPayload(logs);

    let res = await fetch(`${SB_URL}/rest/v1/fishing_logs?on_conflict=entry_key`, {
      method: "POST",
      headers: authHeaders({
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=minimal"
      }),
      body: JSON.stringify(payload)
    });
    if (res.ok) return { ok: true };

    const existingRes = await fetch(`${SB_URL}/rest/v1/fishing_logs?group_id=eq.${encodeURIComponent(GROUP_ID)}&select=entry_key`, {
      headers: authHeaders()
    });
    if (!existingRes.ok) {
      const txt = await existingRes.text().catch(() => "");
      return { ok: false, err: `Read HTTP ${existingRes.status}: ${txt.slice(0, 70)}` };
    }
    const existingRows = await existingRes.json();
    const existingSet = new Set(existingRows.map((r) => String(r.entry_key)));
    const freshOnly = payload.filter((p) => !existingSet.has(p.entry_key));
    if (!freshOnly.length) return { ok: true };

    const insRes = await fetch(`${SB_URL}/rest/v1/fishing_logs`, {
      method: "POST",
      headers: authHeaders({
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      }),
      body: JSON.stringify(freshOnly)
    });
    if (!insRes.ok) {
      const txt = await insRes.text().catch(() => "");
      return { ok: false, err: `Insert HTTP ${insRes.status}: ${txt.slice(0, 70)}` };
    }
    return { ok: true };
  }

  async function pullAndMerge(manualClick) {
    if (!window.FFProd) return;
    setSyncState("busy", "Syncing...");
    try {
      const endpoint = `${SB_URL}/rest/v1/fishing_logs?group_id=eq.${encodeURIComponent(GROUP_ID)}&select=*`;
      const res = await fetch(endpoint, {
        method: "GET",
        cache: "no-store",
        headers: authHeaders()
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${errTxt.slice(0, 70)}`);
      }
      const rows = await res.json();
      const map = new Map();
      window.FFProd.getLogs().forEach((l) => {
        const k = String(l.entryKey || l.uid);
        l.entryKey = k;
        map.set(k, l);
      });
      rows.forEach((r) => {
        if (!r.entry_key) return;
        const g = r.gps_fix || {};
        map.set(String(r.entry_key), {
          entryKey: String(r.entry_key),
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

      const pushRes = await upsertRows(merged);
      if (pushRes.ok) {
        setSyncState("on", `Synced (${merged.length})`);
        if (manualClick) showToast(`☁️ Synced (${merged.length})`);
      } else {
        setSyncState("off", pushRes.err || "Push failed");
        if (manualClick) showToast(`⚠️ ${pushRes.err || "Push failed"}`);
      }
    } catch (e) {
      const msg = (e && e.message) ? e.message : "Network error";
      setSyncState("off", msg);
      if (manualClick) showToast(`⚠️ Sync: ${msg}`);
    }
  }

  async function pushAll(logs) {
    if (!Array.isArray(logs) || !logs.length) return;
    setSyncState("busy", "Pushing...");
    try {
      const res = await upsertRows(logs);
      setSyncState(res.ok ? "on" : "off", res.ok ? `Synced (${logs.length})` : res.err);
    } catch (e) {
      setSyncState("off", e && e.message ? e.message : "Sync offline");
    }
  }

  async function deleteEntry(entryKey) {
    if (!entryKey) return;
    try {
      const res = await fetch(`${SB_URL}/rest/v1/fishing_logs?entry_key=eq.${encodeURIComponent(entryKey)}&group_id=eq.${encodeURIComponent(GROUP_ID)}`, {
        method: "DELETE",
        headers: authHeaders()
      });
      setSyncState(res.ok ? "on" : "off");
    } catch (e) {
      setSyncState("off");
    }
  }

  const syncBtn = document.getElementById("btnSyncNow");
  if (syncBtn) {
    setSyncState(isOnline ? "on" : "off");
    syncBtn.addEventListener("click", () => pullAndMerge(true));
  }

  window.addEventListener("online", () => pullAndMerge(false));
  window.addEventListener("offline", () => setSyncState("off", "Browser offline"));

  window.FFProdSync = { pullAndMerge, pushAll, deleteEntry };
  pullAndMerge(false);
})();
