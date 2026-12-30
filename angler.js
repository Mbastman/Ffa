(function () {
  "use strict";

  const ANGLER_KEY = "ff_kingluoto_angler_v1";
  const STORAGE_KEY = "ff_kingluoto_logs_v1";
  let anglerName = localStorage.getItem(ANGLER_KEY) || "";

  function getLang() {
    return window.FishingFriend && window.FishingFriend.getLang ? window.FishingFriend.getLang() : "en";
  }

  function promptAngler() {
    const msg = getLang() === "fi"
      ? "Syötä kalastajan nimi / nimikirjaimet (tallentuu pysyvästi laitteelle):"
      : "Enter your Angler Name / Initials (saved permanently on this device):";
    const val = prompt(msg, anglerName);
    if (val !== null) {
      anglerName = val.trim();
      localStorage.setItem(ANGLER_KEY, anglerName);
      updateBadge();
      tagLogsInDom();
    }
  }

  function updateBadge() {
    const btn = document.getElementById("btnAngler");
    if (!btn) return;
    if (anglerName) {
      btn.textContent = "👤 " + anglerName;
    } else {
      btn.textContent = getLang() === "fi" ? "👤 Aseta kalastaja" : "👤 Set Angler";
    }
  }

  function injectHeaderBadge() {
    const brand = document.querySelector("header .brand");
    if (!brand || document.getElementById("btnAngler")) return;
    const sub = brand.querySelector("p");
    if (sub) sub.textContent = "HK Open 2027 • ";
    const target = sub || brand;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btnAngler";
    btn.style.cssText = "background:#1e293b;border:1px solid #334155;color:#38bdf8;border-radius:6px;padding:1px 7px;font-size:.72rem;font-weight:700;cursor:pointer;";
    btn.addEventListener("click", promptAngler);
    target.appendChild(btn);
    updateBadge();
  }

  function stampLatestLog() {
    if (!anglerName) return;
    try {
      const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (logs.length > 0 && !logs[0].angler) {
        logs[0].angler = anglerName;
        if (!logs[0].gpsFix) logs[0].gpsFix = {};
        logs[0].gpsFix.angler = anglerName;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
      }
    } catch (e) {}
  }

  function tagLogsInDom() {
    let logs = [];
    try { logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch (e) {}
    const byKey = {};
    logs.forEach((l) => {
      const who = l.angler || (l.gpsFix && l.gpsFix.angler) || "";
      if (who) byKey[l.entryKey] = who;
    });

    document.querySelectorAll("#logList .log-item").forEach((card) => {
      const delBtn = card.querySelector("[data-del]");
      const meta = card.querySelector(".log-meta");
      if (!delBtn || !meta) return;
      const key = delBtn.getAttribute("data-del");
      const who = byKey[key];
      let span = meta.querySelector(".ff-who");
      if (who) {
        if (!span) {
          span = document.createElement("span");
          span.className = "ff-who";
          meta.appendChild(span);
        }
        span.textContent = " • 👤 " + who;
      } else if (span) {
        span.remove();
      }
    });
  }

  function init() {
    injectHeaderBadge();
    const saveBtn = document.getElementById("btnSave");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        if (!anglerName) promptAngler();
        setTimeout(() => { stampLatestLog(); tagLogsInDom(); }, 30);
      }, true);
    }
    const list = document.getElementById("logList");
    if (list) {
      new MutationObserver(tagLogsInDom).observe(list, { childList: true });
    }
    ["btnEn", "btnFi", "btnSimple", "btnAdv"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => setTimeout(() => { updateBadge(); tagLogsInDom(); }, 20));
    });
    tagLogsInDom();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
