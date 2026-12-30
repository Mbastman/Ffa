// HK Open 2027 — Supabase 2-Way Cloud Sync Plugin (Table: ffa2027_logs)
(function () {
  const SUPABASE_URL = "https://yqjffpugztnigrjsxsut.supabase.co";
  const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlxamZmcHVnenRuaWdyanN4c3V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MjgxNTAsImV4cCI6MjExNDIwNDE1MH0.9d7JROQazc_G1wN7vUsj5NByoC0VklUpz8j62nWt3So";
  const TABLE_NAME = "ffa2027_logs";

  const SYNCED_KEYS_SET = "ffa2027_sb_synced_keys";
  const PENDING_DELETES_SET = "ffa2027_sb_pending_deletes";

  const SYNC_TEXT = {
    en: {
      statusSyncing: "Syncing with FFA2027 database...",
      statusReady: "Connected (FFA2027) • Last sync: {time}",
      statusPushed: "Synced! +{pushed} added, {total} total{delNote}.",
      statusDelPart: " ({del} deleted)",
      statusError: "Sync paused (check SQL table or internet)."
    },
    fi: {
      statusSyncing: "Synkronoidaan FFA2027-tietokantaan...",
      statusReady: "Yhdistetty (FFA2027) • Viimeisin: {time}",
      statusPushed: "Synkronoitu! +{pushed} lisätty, {total} yhteensä{delNote}.",
      statusDelPart: " ({del} poistettu)",
      statusError: "Synkronointi viivästyi (tarkista yhteys tai taulu)."
    }
  };

  let isSyncing = false;

  function getEndpoint() {
    return `${SUPABASE_URL}/rest/v1/${TABLE_NAME}`;
  }

  function getHeaders(extra = {}) {
    return {
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      ...extra
    };
  }

  function entryKey(e) {
    return `${e.uid}_${e.timestamp}`;
  }

  function getStoredSet(storageKey) {
    try { return new Set(JSON.parse(localStorage.getItem(storageKey) || "[]")); }
    catch (e) { return new Set(); }
  }

  function saveStoredSet(storageKey, setObj) {
    localStorage.setItem(storageKey, JSON.stringify(Array.from(setObj)));
  }

  window.queueSupabaseDelete = function (keysToQueue) {
    if (!keysToQueue || !keysToQueue.length) return;
    const pending = getStoredSet(PENDING_DELETES_SET);
    const known = getStoredSet(SYNCED_KEYS_SET);
    keysToQueue.forEach(k => {
      pending.add(k);
      known.delete(k);
    });
    saveStoredSet(PENDING_DELETES_SET, pending);
    saveStoredSet(SYNCED_KEYS_SET, known);
    window.syncWithSupabase(false);
  };

  function toDbRow(e) {
    return {
      entry_key: entryKey(e),
      uid: Number(e.uid) || Date.now(),
      timestamp: e.timestamp,
      spot_id: String(e.spotId || "1"),
      zone: String(e.zone || "A"),
      spot_en: String(e.spotEn || ""),
      spot_fi: String(e.spotFi || ""),
      gps_fix: e.gpsFix || null,
      water_temp: Number(e.waterTemp) || 0,
      fish_len: parseInt(e.fishLen, 10) || 0,
      clarity_en: String(e.clarityEn || ""),
      clarity_fi: String(e.clarityFi || ""),
      depth: String(e.depth || ""),
      lure: String(e.lure || ""),
      color: String(e.color || ""),
      notes: String(e.notes || ""),
      weather: e.weather || null
    };
  }

  function fromDbRow(r) {
    return {
      uid: Number(r.uid) || Date.now(),
      timestamp: r.timestamp,
      spotId: String(r.spot_id || "1"),
      zone: String(r.zone || "A"),
      spotEn: String(r.spot_en || ""),
      spotFi: String(r.spot_fi || ""),
      gpsFix: r.gps_fix || null,
      waterTemp: Number(r.water_temp) || 0,
      fishLen: parseInt(r.fish_len, 10) || 0,
      clarityEn: String(r.clarity_en || ""),
      clarityFi: String(r.clarity_fi || ""),
      depth: String(r.depth || ""),
      lure: String(r.lure || ""),
      color: String(r.color || ""),
      notes: String(r.notes || ""),
      weather: r.weather || null
    };
  }

  window.syncWithSupabase = async function (manual = false) {
    if (isSyncing || !window.HK27) return;
    isSyncing = true;

    const lang = window.HK27.getLang() || "en";
    const t = SYNC_TEXT[lang] || SYNC_TEXT.en;
    const statusEl = document.getElementById("csStatus");
    if (statusEl) statusEl.textContent = t.statusSyncing;

    const endpoint = getEndpoint();

    try {
      const localEntries = window.HK27.getEntries();
      const knownSynced = getStoredSet(SYNCED_KEYS_SET);
      const pendingDeletes = getStoredSet(PENDING_DELETES_SET);

      let deletedOnServerCount = 0;
      if (pendingDeletes.size > 0) {
        const keysArr = Array.from(pendingDeletes);
        for (const k of keysArr) {
          const delRes = await fetch(`${endpoint}?entry_key=eq.${encodeURIComponent(k)}`, {
            method: "DELETE",
            headers: getHeaders()
          });
          if (!delRes.ok) throw new Error("DELETE failed");
          deletedOnServerCount++;
        }
        localStorage.removeItem(PENDING_DELETES_SET);
      }

      const brandNewLocal = localEntries.filter(e => {
        const k = entryKey(e);
        return !knownSynced.has(k) && !pendingDeletes.has(k);
      });

      let pushedCount = 0;
      if (brandNewLocal.length > 0) {
        const rowsToInsert = brandNewLocal.map(toDbRow);
        const postRes = await fetch(`${endpoint}?on_conflict=entry_key`, {
          method: "POST",
          headers: getHeaders({ "Prefer": "resolution=merge-duplicates,return=minimal" }),
          body: JSON.stringify(rowsToInsert)
        });
        if (!postRes.ok) throw new Error("POST failed");
        pushedCount = brandNewLocal.length;
      }

      const getRes = await fetch(`${endpoint}?select=*&order=timestamp.desc`, {
        method: "GET",
        headers: getHeaders()
      });
      if (!getRes.ok) throw new Error("GET failed");
      const dbRows = await getRes.json();

      if (Array.isArray(dbRows)) {
        const currentPending = getStoredSet(PENDING_DELETES_SET);
        const cloudEntries = dbRows
          .map(fromDbRow)
          .filter(e => !currentPending.has(entryKey(e)));
        const cloudKeys = new Set(cloudEntries.map(entryKey));

        let deletedFromCloudCount = 0;
        localEntries.forEach(e => {
          const k = entryKey(e);
          if (knownSynced.has(k) && !cloudKeys.has(k)) {
            deletedFromCloudCount++;
          }
        });

        const stillUnsyncedOffline = localEntries.filter(e => {
          const k = entryKey(e);
          return !knownSynced.has(k) && !cloudKeys.has(k) && !currentPending.has(k);
        });

        const combined = [...cloudEntries, ...stillUnsyncedOffline]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        saveStoredSet(SYNCED_KEYS_SET, cloudKeys);
        localStorage.setItem(window.HK27.STORAGE_KEY, JSON.stringify(combined));

        if (typeof renderEntries === "function") renderEntries();
        window.HK27.renderAdvisor();

        const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        if (statusEl) statusEl.textContent = t.statusReady.replace("{time}", nowStr);
        if (manual && typeof showToast === "function") {
          const totalDel = deletedOnServerCount + deletedFromCloudCount;
          const delNote = totalDel > 0 ? t.statusDelPart.replace("{del}", totalDel) : "";
          showToast(
            t.statusPushed
              .replace("{pushed}", pushedCount)
              .replace("{total}", cloudEntries.length)
              .replace("{delNote}", delNote)
          );
        }
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = t.statusError;
      if (manual && typeof showToast === "function") showToast(t.statusError);
    } finally {
      isSyncing = false;
    }
  };

  window.syncWithSupabase(false);
})();
