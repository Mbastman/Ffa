// HK Open 2027 — Supabase 2-Way Cloud Sync Plugin (Table: ffa2027_logs)
(function () {
  const DEFAULT_SUPABASE_URL = "https://yqjffpugztnigrjsxsut.supabase.co";
  const DEFAULT_SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlxamZmcHVnenRuaWdyanN4c3V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MjgxNTAsImV4cCI6MjExNDIwNDE1MH0.9d7JROQazc_G1wN7vUsj5NByoC0VklUpz8j62nWt3So";
  const TABLE_NAME = "ffa2027_logs";

  const SYNCED_KEYS_SET = "ffa2027_sb_synced_keys";
  const PENDING_DELETES_SET = "ffa2027_sb_pending_deletes";

  const SYNC_I18N = {
    en: {
      cardTitle: "☁️ FFA2027 Live Cloud Sync (Supabase)",
      cardSub: "Pre-configured for your team. Catches, spot checks, and deletions sync automatically across all phones.",
      btnSyncNow: "🔄 Sync Now",
      statusSyncing: "Syncing with FFA2027 database...",
      statusReady: "Connected (FFA2027) • Last sync: {time}",
      statusPushed: "Synced! +{pushed} added, {total} total{delNote}.",
      statusDelPart: " ({del} deleted)",
      statusError: "Offline / sync delayed (saved locally on phone)."
    },
    fi: {
      cardTitle: "☁️ FFA2027 Pilvisynkronointi (Supabase)",
      cardSub: "Valmiiksi yhdistetty tiimillesi. Saaliit, paikat ja poistot synkronoituvat automaattisesti kaikille puhelimille.",
      btnSyncNow: "🔄 Synkronoi nyt",
      statusSyncing: "Synkronoidaan FFA2027-tietokantaan...",
      statusReady: "Yhdistetty (FFA2027) • Viimeisin: {time}",
      statusPushed: "Synkronoitu! +{pushed} lisätty, {total} yhteensä{delNote}.",
      statusDelPart: " ({del} poistettu)",
      statusError: "Ei verkkoa / synkronointi viivästyi (tallennettu puhelimeen)."
    }
  };

  let lastSyncTime = null;
  let isSyncing = false;

  function getBaseEndpoint() {
    const cleanBase = DEFAULT_SUPABASE_URL.replace(/\/rest\/v1\/?$/i, "").replace(/\/$/, "");
    return `${cleanBase}/rest/v1/${TABLE_NAME}`;
  }

  function getHeaders(extra = {}) {
    return {
      "apikey": DEFAULT_SUPABASE_KEY,
      "Authorization": `Bearer ${DEFAULT_SUPABASE_KEY}`,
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

  function queueDeletionKeys(keysToQueue) {
    if (!keysToQueue || !keysToQueue.length) return;
    const pending = getStoredSet(PENDING_DELETES_SET);
    const known = getStoredSet(SYNCED_KEYS_SET);
    keysToQueue.forEach(k => {
      pending.add(k);
      known.delete(k);
    });
    saveStoredSet(PENDING_DELETES_SET, pending);
    saveStoredSet(SYNCED_KEYS_SET, known);
  }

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

  function injectSyncCard() {
    const viewLog = document.getElementById("viewLog");
    if (!viewLog || document.getElementById("cloudSyncCard")) return;

    const card = document.createElement("div");
    card.id = "cloudSyncCard";
    card.className = "card";
    card.innerHTML = `
      <h2 id="csTitle"></h2>
      <p id="csSub" style="font-size:12px; color:var(--muted); margin:0 0 10px 0;"></p>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span id="csStatus" style="font-size:11px; color:var(--accent);"></span>
        <button type="button" class="btn-mini" id="csSyncBtn" onclick="syncWithGoogleSheet(true)"></button>
      </div>
    `;

    const hint = document.getElementById("installHint");
    if (hint) viewLog.insertBefore(card, hint);
    else viewLog.appendChild(card);

    updateSyncCardLabels();
  }

  function updateSyncCardLabels() {
    const lang = (window.HK27 && window.HK27.getLang()) || "en";
    const t = SYNC_I18N[lang] || SYNC_I18N.en;
    const titleEl = document.getElementById("csTitle");
    if (!titleEl) return;

    titleEl.textContent = t.cardTitle;
    document.getElementById("csSub").textContent = t.cardSub;
    document.getElementById("csSyncBtn").textContent = t.btnSyncNow;

    const statusEl = document.getElementById("csStatus");
    statusEl.textContent = t.statusReady.replace("{time}", lastSyncTime || "-");
  }

  window.syncWithGoogleSheet = async function (manual = false) {
    if (isSyncing) return;
    isSyncing = true;

    const lang = (window.HK27 && window.HK27.getLang()) || "en";
    const t = SYNC_I18N[lang] || SYNC_I18N.en;
    const statusEl = document.getElementById("csStatus");
    if (statusEl) statusEl.textContent = t.statusSyncing;

    const endpoint = getBaseEndpoint();

    try {
      const localEntries = window.HK27.getEntries();
      const knownSynced = getStoredSet(SYNCED_KEYS_SET);
      const pendingDeletes = getStoredSet(PENDING_DELETES_SET);

      // 1. Delete rows queued for deletion on this phone
      let deletedOnServerCount = 0;
      if (pendingDeletes.size > 0) {
        const keysArr = Array.from(pendingDeletes);
        const inList = keysArr.map(k => `"${k.replace(/"/g, "")}"`).join(",");
        const delRes = await fetch(`${endpoint}?entry_key=in.(${encodeURIComponent(inList)})`, {
          method: "DELETE",
          headers: getHeaders({ "Prefer": "return=representation" })
        });
        if (!delRes.ok) throw new Error("DELETE failed");
        const delRows = await delRes.json();
        deletedOnServerCount = Array.isArray(delRows) ? delRows.length : keysArr.length;
        localStorage.removeItem(PENDING_DELETES_SET);
      }

      // 2. Upsert any new local entries not yet confirmed in Supabase
      const brandNewLocal = localEntries.filter(e => {
        const k = entryKey(e);
        return !knownSynced.has(k) && !pendingDeletes.has(k);
      });

      let pushedCount = 0;
      if (brandNewLocal.length > 0) {
        const rowsToInsert = brandNewLocal.map(toDbRow);
        const postRes = await fetch(`${endpoint}?on_conflict=entry_key`, {
          method: "POST",
          headers: getHeaders({ "Prefer": "resolution=merge-duplicates,return=representation" }),
          body: JSON.stringify(rowsToInsert)
        });
        if (!postRes.ok) throw new Error("POST failed");
        const inserted = await postRes.json();
        pushedCount = Array.isArray(inserted) ? inserted.length : brandNewLocal.length;
      }

      // 3. Fetch authoritative table from Supabase ordered newest first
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
        if (window.HK27 && typeof window.HK27.renderAdvisor === "function") {
          window.HK27.renderAdvisor();
        }

        lastSyncTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        if (statusEl) statusEl.textContent = t.statusReady.replace("{time}", lastSyncTime);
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

  if (typeof window.saveEntry === "function") {
    const origSaveEntry = window.saveEntry;
    window.saveEntry = function () {
      origSaveEntry.apply(this, arguments);
      window.syncWithGoogleSheet(false);
    };
  }

  if (typeof window.deleteEntry === "function") {
    const origDeleteEntry = window.deleteEntry;
    window.deleteEntry = function (idx) {
      const before = window.HK27.getEntries();
      const target = before[idx];
      origDeleteEntry.apply(this, arguments);
      if (target) {
        queueDeletionKeys([entryKey(target)]);
        window.syncWithGoogleSheet(false);
      }
    };
  }

  if (typeof window.clearAll === "function") {
    const origClearAll = window.clearAll;
    window.clearAll = function () {
      const before = window.HK27.getEntries();
      origClearAll.apply(this, arguments);
      const after = window.HK27.getEntries();
      if (before.length > 0 && after.length === 0) {
        queueDeletionKeys(before.map(entryKey));
        window.syncWithGoogleSheet(false);
      }
    };
  }

  if (typeof window.cleanOverlappingLogs === "function") {
    const origClean = window.cleanOverlappingLogs;
    window.cleanOverlappingLogs = function () {
      const before = window.HK27.getEntries();
      origClean.apply(this, arguments);
      const afterKeys = new Set(window.HK27.getEntries().map(entryKey));
      const removedKeys = before.map(entryKey).filter(k => !afterKeys.has(k));
      if (removedKeys.length > 0) {
        queueDeletionKeys(removedKeys);
        window.syncWithGoogleSheet(false);
      }
    };
  }

  if (typeof window.setLang === "function") {
    const origSetLang = window.setLang;
    window.setLang = function () {
      origSetLang.apply(this, arguments);
      updateSyncCardLabels();
    };
  }

  injectSyncCard();
  window.syncWithGoogleSheet(false);
})();
