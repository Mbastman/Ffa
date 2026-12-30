// HK Open 2027 — Google Sheets 2-Way Cloud Sync Plugin (Target Sheet: FFA2027)
(function () {
  const TARGET_SHEET_NAME = "FFA2027";
  const SHEET_URL_KEY = "ffa2027_google_sheet_webapp_url";
  const SYNCED_KEYS_SET = "ffa2027_previously_synced_keys";
  const PENDING_DELETES_SET = "ffa2027_pending_delete_keys";

  const SYNC_I18N = {
    en: {
      cardTitle: "☁️ Google Sheets Sync (FFA2027)",
      cardSub: "Paste your Google Apps Script Web App URL once. Catches, edits, and deletions sync 2-way with the FFA2027 sheet tab.",
      phUrl: "https://script.google.com/macros/s/.../exec",
      btnSaveUrl: "Save URL",
      btnSyncNow: "🔄 Sync FFA2027",
      statusNoUrl: "Not connected — running offline in browser storage.",
      statusReady: "Connected (FFA2027) • Last sync: {time}",
      statusSyncing: "Syncing 2-way with FFA2027...",
      statusPushed: "FFA2027 Synced! +{pushed} added, {total} rows{delNote}.",
      statusDelPart: " ({del} deleted)",
      statusError: "Sync failed (offline or invalid Web App URL).",
      toastSavedUrl: "FFA2027 Sheet URL saved!"
    },
    fi: {
      cardTitle: "☁️ Google Sheets -synkronointi (FFA2027)",
      cardSub: "Liitä Google Apps Script Web App -osoite kerran. Kirjaukset, muokkaukset ja poistot päivittyvät 2-suuntaisesti FFA2027-välilehdelle.",
      phUrl: "https://script.google.com/macros/s/.../exec",
      btnSaveUrl: "Tallenna osoite",
      btnSyncNow: "🔄 Synkronoi FFA2027",
      statusNoUrl: "Ei yhdistetty — tallentaa vain laitteen muistiin.",
      statusReady: "Yhdistetty (FFA2027) • Viimeisin: {time}",
      statusSyncing: "Synkronoidaan FFA2027-taulukkoon...",
      statusPushed: "FFA2027 synkronoitu! +{pushed} lisätty, {total} riviä{delNote}.",
      statusDelPart: " ({del} poistettu)",
      statusError: "Synkronointi epäonnistui (ei verkkoa tai virheellinen osoite).",
      toastSavedUrl: "FFA2027-taulukon osoite tallennettu!"
    }
  };

  let lastSyncTime = null;

  function getSheetUrl() {
    // Migrate legacy URL key seamlessly if present
    const current = (localStorage.getItem(SHEET_URL_KEY) || "").trim();
    if (current) return current;
    const legacy = (localStorage.getItem("hk27_google_sheet_webapp_url") || "").trim();
    if (legacy) {
      localStorage.setItem(SHEET_URL_KEY, legacy);
      return legacy;
    }
    return "";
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

  function injectSyncCard() {
    const viewLog = document.getElementById("viewLog");
    if (!viewLog || document.getElementById("cloudSyncCard")) return;

    const card = document.createElement("div");
    card.id = "cloudSyncCard";
    card.className = "card";
    card.innerHTML = `
      <h2 id="csTitle"></h2>
      <p id="csSub" style="font-size:12px; color:var(--muted); margin:0 0 10px 0;"></p>
      <div style="display:flex; gap:6px; margin-bottom:8px;">
        <input type="url" id="csUrlInput" style="font-size:13px; padding:9px 10px;" />
        <button type="button" class="btn-mini" id="csSaveBtn" onclick="saveGoogleSheetUrl()"></button>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span id="csStatus" style="font-size:11px; color:var(--accent);"></span>
        <button type="button" class="btn-mini" id="csSyncBtn" onclick="syncWithGoogleSheet(true)"></button>
      </div>
    `;

    const hint = document.getElementById("installHint");
    if (hint) viewLog.insertBefore(card, hint);
    else viewLog.appendChild(card);

    document.getElementById("csUrlInput").value = getSheetUrl();
    updateSyncCardLabels();
  }

  function updateSyncCardLabels() {
    const lang = (window.HK27 && window.HK27.getLang()) || "en";
    const t = SYNC_I18N[lang] || SYNC_I18N.en;
    const titleEl = document.getElementById("csTitle");
    if (!titleEl) return;

    titleEl.textContent = t.cardTitle;
    document.getElementById("csSub").textContent = t.cardSub;
    document.getElementById("csUrlInput").placeholder = t.phUrl;
    document.getElementById("csSaveBtn").textContent = t.btnSaveUrl;
    document.getElementById("csSyncBtn").textContent = t.btnSyncNow;

    const url = getSheetUrl();
    const statusEl = document.getElementById("csStatus");
    if (!url) statusEl.textContent = t.statusNoUrl;
    else if (lastSyncTime) statusEl.textContent = t.statusReady.replace("{time}", lastSyncTime);
    else statusEl.textContent = t.statusReady.replace("{time}", "-");
  }

  window.saveGoogleSheetUrl = function () {
    const val = (document.getElementById("csUrlInput").value || "").trim();
    localStorage.setItem(SHEET_URL_KEY, val);
    localStorage.removeItem(SYNCED_KEYS_SET);
    localStorage.removeItem(PENDING_DELETES_SET);
    const lang = (window.HK27 && window.HK27.getLang()) || "en";
    const t = SYNC_I18N[lang] || SYNC_I18N.en;
    updateSyncCardLabels();
    if (typeof showToast === "function") showToast(t.toastSavedUrl);
    if (val) window.syncWithGoogleSheet(true);
  };

  window.syncWithGoogleSheet = async function (manual = false) {
    const url = getSheetUrl();
    if (!url) return;

    const lang = (window.HK27 && window.HK27.getLang()) || "en";
    const t = SYNC_I18N[lang] || SYNC_I18N.en;
    const statusEl = document.getElementById("csStatus");
    if (statusEl) statusEl.textContent = t.statusSyncing;

    try {
      const localEntries = window.HK27.getEntries();
      const knownSynced = getStoredSet(SYNCED_KEYS_SET);
      const pendingDeletes = getStoredSet(PENDING_DELETES_SET);

      const brandNewLocal = localEntries.filter(e => {
        const k = entryKey(e);
        return !knownSynced.has(k) && !pendingDeletes.has(k);
      });

      let pushedCount = 0;
      let deletedOnServerCount = 0;

      if (brandNewLocal.length > 0 || pendingDeletes.size > 0) {
        const postRes = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            sheetName: TARGET_SHEET_NAME,
            entries: brandNewLocal,
            deleteKeys: Array.from(pendingDeletes)
          })
        });
        if (!postRes.ok) throw new Error("POST failed");
        const postData = await postRes.json();
        pushedCount = postData.added || 0;
        deletedOnServerCount = postData.deleted || 0;
        if (postData.ok) {
          localStorage.removeItem(PENDING_DELETES_SET);
        }
      }

      const sep = url.includes("?") ? "&" : "?";
      const getRes = await fetch(`${url}${sep}sheet=${encodeURIComponent(TARGET_SHEET_NAME)}`);
      if (!getRes.ok) throw new Error("GET failed");
      const getData = await getRes.json();

      if (getData && getData.ok && Array.isArray(getData.entries)) {
        const currentPending = getStoredSet(PENDING_DELETES_SET);
        const sheetEntries = getData.entries.filter(e => !currentPending.has(entryKey(e)));
        const sheetKeys = new Set(sheetEntries.map(entryKey));

        let deletedFromSheetCount = 0;
        localEntries.forEach(e => {
          const k = entryKey(e);
          if (knownSynced.has(k) && !sheetKeys.has(k)) {
            deletedFromSheetCount++;
          }
        });

        const stillUnsyncedOffline = localEntries.filter(e => {
          const k = entryKey(e);
          return !knownSynced.has(k) && !sheetKeys.has(k) && !currentPending.has(k);
        });

        const combined = [...sheetEntries, ...stillUnsyncedOffline]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        saveStoredSet(SYNCED_KEYS_SET, sheetKeys);
        localStorage.setItem(window.HK27.STORAGE_KEY, JSON.stringify(combined));

        if (typeof renderEntries === "function") renderEntries();
        if (window.HK27 && typeof window.HK27.renderAdvisor === "function") {
          window.HK27.renderAdvisor();
        }

        lastSyncTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        if (statusEl) statusEl.textContent = t.statusReady.replace("{time}", lastSyncTime);
        if (manual && typeof showToast === "function") {
          const totalDel = deletedOnServerCount + deletedFromSheetCount;
          const delNote = totalDel > 0 ? t.statusDelPart.replace("{del}", totalDel) : "";
          showToast(
            t.statusPushed
              .replace("{pushed}", pushedCount)
              .replace("{total}", sheetEntries.length)
              .replace("{delNote}", delNote)
          );
        }
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = t.statusError;
      if (manual && typeof showToast === "function") showToast(t.statusError);
    }
  };

  if (typeof window.saveEntry === "function") {
    const origSaveEntry = window.saveEntry;
    window.saveEntry = async function () {
      await origSaveEntry.apply(this, arguments);
      if (getSheetUrl()) window.syncWithGoogleSheet(false);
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
        if (getSheetUrl()) window.syncWithGoogleSheet(false);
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
        if (getSheetUrl()) window.syncWithGoogleSheet(false);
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
        if (getSheetUrl()) window.syncWithGoogleSheet(false);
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
  if (getSheetUrl()) window.syncWithGoogleSheet(false);
})();
