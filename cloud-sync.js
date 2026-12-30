(function () {
  "use strict";

  const SUPABASE_URL = "https://yqjffpugztnigrjsxsut.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlxamZmcHVnenRuaWdyanN4c3V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MjgxNTAsImV4cCI6MjExNDIwNDE1MH0.9d7JROQazc_G1wN7vUsj5NByoC0VklUpz8j62nWt3So";
  const TABLE_ENDPOINT = `${SUPABASE_URL}/rest/v1/ffa2027_logs`;

  const PENDING_DEL_KEY = "ff_pending_deletes_v1";
  const KNOWN_CLOUD_KEY = "ff_known_cloud_keys_v1";

  let isSyncing = false;

  function getHeaders(extra) {
    return Object.assign(
      {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
      },
      extra || {}
    );
  }

  function loadJsonSet(key) {
    try {
      const arr = JSON.parse(localStorage.getItem(key) || "[]");
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) {
      return new Set();
    }
  }

  function saveJsonSet(key, setObj) {
    localStorage.setItem(key, JSON.stringify(Array.from(setObj)));
  }

  function toDbRow(entry) {
    return {
      entry_key: entry.entryKey,
      uid: entry.uid || Date.now(),
      timestamp: entry.timestamp,
      spot_id: entry.spotId || null,
      zone: entry.zone || null,
      spot_en: entry.spotEn || null,
      spot_fi: entry.spotFi || null,
      gps_fix: entry.gpsFix || null,
      water_temp: Number(entry.waterTemp),
      fish_len: Number(entry.fishLen || 0),
      clarity_en: entry.clarityEn || null,
      clarity_fi: entry.clarityFi || null,
      depth: entry.depth || null,
      lure: entry.lure || null,
      color: entry.color || null,
      notes: entry.notes || null,
      weather: entry.weather || null
    };
  }

  function fromDbRow(row) {
    return {
      entryKey: row.entry_key,
      uid: row.uid,
      timestamp: row.timestamp,
      spotId: row.spot_id,
      zone: row.zone,
      spotEn: row.spot_en,
      spotFi: row.spot_fi,
      gpsFix: row.gps_fix,
      waterTemp: row.water_temp,
      fishLen: row.fish_len || 0,
      clarityEn: row.clarity_en,
      clarityFi: row.clarity_fi,
      depth: row.depth || "",
      lure: row.lure || "",
      color: row.color || "",
      notes: row.notes || "",
      weather: row.weather || null
    };
  }

  async function queueDelete(entryKey) {
    const pending = loadJsonSet(PENDING_DEL_KEY);
    pending.add(entryKey);
    saveJsonSet(PENDING_DEL_KEY, pending);
    await syncNow();
  }

  async function syncNow() {
    if (isSyncing || !window.FishingFriend) return;
    isSyncing = true;

    const lang = window.FishingFriend.getLang();
    window.FishingFriend.setSyncStatus(lang === "fi" ? "Synkronoidaan Supabasen kanssa..." : "Syncing with Supabase...");

    try {
      // 1. Push any queued deletions first
      const pendingDeletes = loadJsonSet(PENDING_DEL_KEY);
      for (const delKey of Array.from(pendingDeletes)) {
        const delRes = await fetch(`${TABLE_ENDPOINT}?entry_key=eq.${encodeURIComponent(delKey)}`, {
          method: "DELETE",
          headers: getHeaders()
        });
        if (delRes.ok) {
          pendingDeletes.delete(delKey);
        }
      }
      saveJsonSet(PENDING_DEL_KEY, pendingDeletes);

      // 2. Fetch all current cloud rows
      const getRes = await fetch(`${TABLE_ENDPOINT}?select=*&order=timestamp.desc`, {
        method: "GET",
        headers: getHeaders()
      });
      if (!getRes.ok) {
        const errTxt = await getRes.text();
        throw new Error(`HTTP ${getRes.status}: ${errTxt.slice(0, 80)}`);
      }
      const cloudRows = await getRes.json();
      const cloudMap = new Map();
      cloudRows.forEach((r) => cloudMap.set(r.entry_key, fromDbRow(r)));

      const previouslyKnown = loadJsonSet(KNOWN_CLOUD_KEY);
      const localLogs = window.FishingFriend.getLogs();
      const localMap = new Map();
      localLogs.forEach((l) => localMap.set(l.entryKey, l));

      // 3. Find local entries not yet in cloud (and not deleted remotely)
      const toUpload = [];
      localMap.forEach((entry, key) => {
        if (!cloudMap.has(key) && !previouslyKnown.has(key) && !pendingDeletes.has(key)) {
          toUpload.push(toDbRow(entry));
        }
      });

      if (toUpload.length > 0) {
        const postRes = await fetch(TABLE_ENDPOINT, {
          method: "POST",
          headers: getHeaders({ Prefer: "resolution=merge-duplicates" }),
          body: JSON.stringify(toUpload)
        });
        if (!postRes.ok) {
          const errTxt = await postRes.text();
          throw new Error(`Upload HTTP ${postRes.status}: ${errTxt.slice(0, 80)}`);
        }
        toUpload.forEach((row) => cloudMap.set(row.entry_key, fromDbRow(row)));
      }

      // 4. Merge cloud state back to local (respecting remote deletions)
      const merged = Array.from(cloudMap.values()).sort((a, b) => (b.uid || 0) - (a.uid || 0));
      const newKnown = new Set(merged.map((m) => m.entryKey));
      saveJsonSet(KNOWN_CLOUD_KEY, newKnown);
      window.FishingFriend.setLogs(merged);

      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      window.FishingFriend.setSyncStatus(
        lang === "fi"
          ? `✅ Synkronoitu (${merged.length} kirjausta) • klo ${timeStr}`
          : `✅ Synced (${merged.length} logs) • ${timeStr}`
      );
    } catch (err) {
      window.FishingFriend.setSyncStatus(
        lang === "fi"
          ? `⚠️ Offline / Virhe: ${err.message}`
          : `⚠️ Offline / Error: ${err.message}`
      );
    } finally {
      isSyncing = false;
    }
  }

  window.FFCloud = {
    syncNow,
    queueDelete
  };
})();
