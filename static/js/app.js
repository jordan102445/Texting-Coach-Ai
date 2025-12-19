
    const submitButton = document.getElementById("submit");
    const statusText = document.getElementById("statusText");
    const out = document.getElementById("out");
    const context = document.getElementById("context");
    const tone = document.getElementById("tone");
    const customTone = document.getElementById("customTone");
    const presetSelect = document.getElementById("presetSelect");
    const presetName = document.getElementById("presetName");
    const savePreset = document.getElementById("savePreset");
    const toneBias = document.getElementById("toneBias");
    const toneBiasValue = document.getElementById("toneBiasValue");
    const lengthControl = document.getElementById("lengthControl");
    const emojiToggle = document.getElementById("emojiToggle");
    const persona = document.getElementById("persona");
    const userName = document.getElementById("userName");
    const profileSelect = document.getElementById("profileSelect");
    const profileName = document.getElementById("profileName");
    const saveProfile = document.getElementById("saveProfile");
    const safeMode = document.getElementById("safeMode");
    const workSafe = document.getElementById("workSafe");
    const kidsSafe = document.getElementById("kidsSafe");
    const noMarkdown = document.getElementById("noMarkdown");
    const retryButton = document.getElementById("retry");
    const installBtn = document.getElementById("installBtn");
    const installNote = document.getElementById("installNote");
    const installHint = document.getElementById("installHint");
    const copyButton = document.getElementById("copy");
    const historyList = document.getElementById("historyList");
    const clearHistoryBtn = document.getElementById("clearHistory");
    const rephraseBtn = document.getElementById("rephraseBtn");
    const shorterBtn = document.getElementById("shorterBtn");
    const longerBtn = document.getElementById("longerBtn");
    const regenBtn = document.getElementById("regenBtn");
    const warmerBtn = document.getElementById("warmerBtn");
    const directBtn = document.getElementById("directBtn");
    const playfulBtn = document.getElementById("playfulBtn");
    const conciseBtn = document.getElementById("conciseBtn");
    const reportBtn = document.getElementById("reportBtn");
    const shareBtn = document.getElementById("shareBtn");
    const saveBtn = document.getElementById("saveBtn");
    const thumbUp = document.getElementById("thumbUp");
    const thumbDown = document.getElementById("thumbDown");
    const progressLine = document.getElementById("progressLine");
    const outputSkeleton = document.getElementById("outputSkeleton");
    const elapsedLabel = document.getElementById("elapsed");
    const themeBtn = document.getElementById("themeBtn");
    const highContrast = document.getElementById("highContrast");
    const statRequests = document.getElementById("statRequests");
    const statAvg = document.getElementById("statAvg");
    const statLast = document.getElementById("statLast");
    const historySearch = document.getElementById("historySearch");
    const showPinned = document.getElementById("showPinned");
    const exportJson = document.getElementById("exportJson");
    const exportTxt = document.getElementById("exportTxt");
    const toast = document.getElementById("toast");
    const consolePanel = document.getElementById("clientConsole");
    const consoleBody = document.getElementById("consoleBody");
    const consoleClear = document.getElementById("consoleClear");
    const consoleClose = document.getElementById("consoleClose");

    const STORAGE_KEYS = {
      context: "coach:lastContext",
      tone: "coach:lastTone",
      reply: "coach:lastReply",
      toneCustom: "coach:lastToneCustom",
      length: "coach:lastLength",
      emoji: "coach:lastEmoji",
      history: "coach:history",
      persona: "coach:persona",
      name: "coach:name",
      safeMode: "coach:safeMode",
      workSafe: "coach:workSafe",
      kidsSafe: "coach:kidsSafe",
      stats: "coach:stats",
      theme: "coach:theme",
      toneBias: "coach:toneBias",
      noMarkdown: "coach:noMarkdown",
      presets: "coach:tonePresets",
      profiles: "coach:profiles",
      feedback: "coach:feedback",
      highContrast: "coach:highContrast"
    };
    let historyItems = [];
    let tonePresets = [];
    let profiles = [];
    let stats = { count: 0, totalMs: 0, lastMs: 0 };
    let timerHandle = null;
    let timerStart = null;

    const boot = () => {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js").catch(() => {
          console.debug("Service worker registration failed");
        });
      }
    };

    if (document.readyState === "complete") {
      boot();
    } else {
      window.addEventListener("load", boot);
    }

    restoreLastSession();
    window.addEventListener("online", () => setStatus("Back online. You can send now.", false));
    window.addEventListener("offline", () => setStatus("Offline. Reconnect to send or view the last reply below.", true));
    tone.addEventListener("change", toggleCustomTone);
    toneBias?.addEventListener("input", () => {
      const val = Number(toneBias.value);
      toneBiasValue.textContent = val === 0 ? "neutral" : val > 0 ? `+${val}` : `${val}`;
    });
    presetSelect?.addEventListener("change", applyPreset);
    savePreset?.addEventListener("click", saveCurrentPreset);
    highContrast?.addEventListener("change", () => {
      Helpers.applyContrast(highContrast.checked);
      localStorage.setItem(STORAGE_KEYS.highContrast, String(highContrast.checked));
    });

    clearHistoryBtn?.addEventListener("click", () => {
      historyItems = [];
      localStorage.removeItem(STORAGE_KEYS.history);
      renderHistory();
      setStatus("History cleared.", false);
    });

    checkHealth();
    initTheme();
    loadPresets();
    loadProfiles();
    loadStats();

    themeBtn?.addEventListener("click", cycleTheme);
    rephraseBtn?.addEventListener("click", () => send("rephrase"));
    shorterBtn?.addEventListener("click", () => send("shorten"));
    longerBtn?.addEventListener("click", () => send("expand"));
    regenBtn?.addEventListener("click", () => send("regenerate"));
    warmerBtn?.addEventListener("click", () => send("refine:warmer"));
    directBtn?.addEventListener("click", () => send("refine:more direct"));
    playfulBtn?.addEventListener("click", () => send("refine:more playful"));
    conciseBtn?.addEventListener("click", () => send("refine:more concise"));
    reportBtn?.addEventListener("click", reportCurrent);
    shareBtn?.addEventListener("click", shareReply);
    saveBtn?.addEventListener("click", saveReplyAsNote);
    thumbUp?.addEventListener("click", () => saveFeedback("up"));
    thumbDown?.addEventListener("click", () => saveFeedback("down"));
    profileSelect?.addEventListener("change", applyProfile);
    saveProfile?.addEventListener("click", saveCurrentProfile);
    historySearch?.addEventListener("input", renderHistory);
    showPinned?.addEventListener("change", renderHistory);
    exportJson?.addEventListener("click", exportHistoryJson);
    exportTxt?.addEventListener("click", exportHistoryTxt);
    consoleClear?.addEventListener("click", () => { consoleBody.textContent = ""; });
    consoleClose?.addEventListener("click", () => Helpers.toggleConsole(consolePanel, false));
    submitButton?.addEventListener("click", () => send());
    retryButton?.addEventListener("click", retrySend);
    copyButton?.addEventListener("click", copyReply);

    function setStatus(text, showRetry) {
      statusText.textContent = text;
      retryButton.hidden = !showRetry;
      retryButton.disabled = !showRetry;
      if (showRetry) {
        retryButton.focus({ preventScroll: true });
      }
    }

    function restoreLastSession() {
      try {
        const savedContext = localStorage.getItem(STORAGE_KEYS.context);
        const savedTone = localStorage.getItem(STORAGE_KEYS.tone);
        const savedToneCustom = localStorage.getItem(STORAGE_KEYS.toneCustom);
        const savedLength = localStorage.getItem(STORAGE_KEYS.length);
        const savedEmoji = localStorage.getItem(STORAGE_KEYS.emoji);
        const savedReply = localStorage.getItem(STORAGE_KEYS.reply);
        const savedPersona = localStorage.getItem(STORAGE_KEYS.persona);
        const savedName = localStorage.getItem(STORAGE_KEYS.name);
        const savedSafe = localStorage.getItem(STORAGE_KEYS.safeMode);
        const savedWork = localStorage.getItem(STORAGE_KEYS.workSafe);
        const savedKids = localStorage.getItem(STORAGE_KEYS.kidsSafe);
        const savedBias = localStorage.getItem(STORAGE_KEYS.toneBias);
        const savedNoMd = localStorage.getItem(STORAGE_KEYS.noMarkdown);
        const savedContrast = localStorage.getItem(STORAGE_KEYS.highContrast);
        historyItems = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]");
        renderHistory();

        if (savedContext) context.value = savedContext;
        if (savedTone) {
          tone.value = savedTone;
          toggleCustomTone();
        }
        if (savedToneCustom) {
          customTone.value = savedToneCustom;
        }
        if (savedLength) lengthControl.value = savedLength;
        if (savedEmoji) emojiToggle.checked = savedEmoji === "true";
        if (savedPersona) persona.value = savedPersona;
        if (savedName) userName.value = savedName;
        if (savedSafe) safeMode.checked = savedSafe === "true";
        if (savedWork) workSafe.checked = savedWork === "true";
        if (savedKids) kidsSafe.checked = savedKids === "true";
        if (savedBias) {
          toneBias.value = savedBias;
          toneBiasValue.textContent = Number(savedBias) === 0 ? "neutral" : Number(savedBias) > 0 ? `+${savedBias}` : savedBias;
        }
        if (savedNoMd) noMarkdown.checked = savedNoMd === "true";
        if (savedContrast) {
          highContrast.checked = savedContrast === "true";
          Helpers.applyContrast(highContrast.checked);
        }
        if (savedReply) {
          out.textContent = savedReply;
          setStatus("Loaded your last reply (available offline).", false);
          copyButton.disabled = false;
        }
      } catch (e) {
        console.debug("Local storage not available", e);
      }
      Helpers.applyContrast(highContrast.checked);
    }

    function persistSession(replyText) {
      try {
        localStorage.setItem(STORAGE_KEYS.context, context.value);
        localStorage.setItem(STORAGE_KEYS.tone, tone.value);
        localStorage.setItem(STORAGE_KEYS.toneCustom, customTone.value);
        localStorage.setItem(STORAGE_KEYS.length, lengthControl.value);
        localStorage.setItem(STORAGE_KEYS.emoji, String(emojiToggle.checked));
        localStorage.setItem(STORAGE_KEYS.persona, persona.value);
        localStorage.setItem(STORAGE_KEYS.name, userName.value);
        localStorage.setItem(STORAGE_KEYS.safeMode, String(safeMode.checked));
        localStorage.setItem(STORAGE_KEYS.workSafe, String(workSafe.checked));
        localStorage.setItem(STORAGE_KEYS.kidsSafe, String(kidsSafe.checked));
        localStorage.setItem(STORAGE_KEYS.toneBias, toneBias.value);
        localStorage.setItem(STORAGE_KEYS.noMarkdown, String(noMarkdown.checked));
        localStorage.setItem(STORAGE_KEYS.highContrast, String(highContrast.checked));
        localStorage.setItem(STORAGE_KEYS.reply, replyText);
      } catch (e) {
        console.debug("Could not persist session", e);
      }
    }

    function retrySend() {
      send();
    }

    function copyReply() {
      const text = out.textContent.trim();
      if (!text) return;
      navigator.clipboard?.writeText(text).then(() => {
        copyButton.textContent = "Copied";
        setTimeout(() => { copyButton.textContent = "Copy"; }, 1200);
      }).catch(() => {
        copyButton.textContent = "Copy failed";
        setTimeout(() => { copyButton.textContent = "Copy"; }, 1200);
      });
    }

    function toggleCustomTone() {
      const isCustom = tone.value === "custom";
      customTone.hidden = !isCustom;
      if (isCustom) {
        customTone.focus({ preventScroll: true });
      }
    }

    function escapeHtml(str) {
      return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
    }

    function renderHistory() {
      historyList.innerHTML = "";
      const term = (historySearch?.value || "").toLowerCase();
      const pinnedOnly = showPinned?.checked;
      const filtered = historyItems
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => {
          if (pinnedOnly && !item.pinned) return false;
          const haystack = `${item.reply || ""} ${item.tone || ""} ${item.persona || ""}`.toLowerCase();
          if (term && !haystack.includes(term)) return false;
          return true;
        });
      if (!filtered.length) {
        historyList.innerHTML = '<p class="muted small">No saved replies yet.</p>';
        return;
      }
      filtered.forEach(({ item, index }) => {
        const wrap = document.createElement("div");
        wrap.className = "history-item";

        const meta = document.createElement("div");
        meta.className = "history-meta";
        const time = new Date(item.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const tags = [item.tone || "tone", item.persona || "persona"].filter(Boolean).join(" · ");
        meta.textContent = `${time} · ${tags}`;

        const snippet = document.createElement("div");
        snippet.className = "history-snippet";
        snippet.innerHTML = escapeHtml(String(item.reply || "")).slice(0, 200);

        const textWrap = document.createElement("div");
        textWrap.appendChild(meta);
        textWrap.appendChild(snippet);

        const useBtn = document.createElement("button");
        useBtn.className = "ghost small";
        useBtn.type = "button";
        useBtn.textContent = "Use";
        useBtn.onclick = () => useHistory(index);

        const pinBtn = document.createElement("button");
        pinBtn.className = "ghost small";
        pinBtn.type = "button";
        pinBtn.textContent = item.pinned ? "Unpin" : "Pin";
        pinBtn.onclick = () => togglePin(index);

        const actions = document.createElement("div");
        actions.className = "history-actions";
        actions.appendChild(useBtn);
        actions.appendChild(pinBtn);

        wrap.appendChild(textWrap);
        wrap.appendChild(actions);
        historyList.appendChild(wrap);
      });
    }

    function addToHistory(entry) {
      try {
        const item = { ...entry, ts: Date.now(), pinned: entry.pinned || false };
        historyItems = [item, ...historyItems].slice(0, 20);
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(historyItems));
        renderHistory();
      } catch (e) {
        console.debug("Could not update history", e);
      }
    }

    
    function useHistory(index) {
      const item = historyItems[index];
      if (!item) return;
      context.value = item.context || "";
      tone.value = item.tone || "calm";
      toggleCustomTone();
      if (item.tone_custom) customTone.value = item.tone_custom;
      if (item.length) lengthControl.value = item.length;
      emojiToggle.checked = Boolean(item.emoji);
      persona.value = item.persona || "";
      userName.value = item.name || "";
      safeMode.checked = Boolean(item.safe_mode);
      workSafe.checked = Boolean(item.work_safe);
      kidsSafe.checked = Boolean(item.kids_safe);
      if (item.tone_bias) {
        toneBias.value = item.tone_bias;
        toneBiasValue.textContent = Number(item.tone_bias) === 0 ? "neutral" : item.tone_bias;
      }
      noMarkdown.checked = Boolean(item.no_markdown);
      out.textContent = item.reply || "";
      copyButton.disabled = !out.textContent;
      setStatus("Loaded from history. Tweak and resend.", false);
      context.focus();
    }

    function logError(err) {
      console.error("Reply error", err);
      Helpers.appendConsole(consoleBody, `Error: ${err?.message || err}`);
      Helpers.toggleConsole(consolePanel, true);
    }

    async function reportCurrent() {
      const text = out.textContent.trim();
      if (!text) return;
      try {
        await fetch("/report", {
          method: "POST",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify({ text, reason: "user_report" })
        });
        setStatus("Reported. Thanks for the feedback.", false);
      } catch (e) {
        console.debug("Report failed", e);
      }
    }

    
    function loadPresets() {
      try {
        tonePresets = JSON.parse(localStorage.getItem(STORAGE_KEYS.presets) || "[]");
      } catch (e) {
        tonePresets = [];
      }
      updatePresetSelect();
    }

    function updatePresetSelect() {
      if (!presetSelect) return;
      presetSelect.innerHTML = '<option value="">Select preset</option>';
      tonePresets.forEach((preset) => {
        const opt = document.createElement("option");
        opt.value = preset;
        opt.textContent = preset;
        presetSelect.appendChild(opt);
      });
    }

    function applyPreset() {
      const preset = presetSelect.value;
      if (!preset) return;
      tone.value = "custom";
      toggleCustomTone();
      customTone.value = preset;
    }

    function saveCurrentPreset() {
      const name = (presetName.value || customTone.value || tone.value).trim();
      if (!name) {
        Helpers.showToast(toast, "Add a preset name first.");
        return;
      }
      if (!tonePresets.includes(name)) {
        tonePresets.unshift(name);
        tonePresets = tonePresets.slice(0, 20);
        localStorage.setItem(STORAGE_KEYS.presets, JSON.stringify(tonePresets));
        updatePresetSelect();
      }
      presetName.value = "";
      Helpers.showToast(toast, "Preset saved.");
    }

    function loadProfiles() {
      try {
        profiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.profiles) || "[]");
      } catch (e) {
        profiles = [];
      }
      updateProfileSelect();
    }

    function updateProfileSelect() {
      if (!profileSelect) return;
      profileSelect.innerHTML = '<option value="">Select profile</option>';
      profiles.forEach((profile) => {
        const opt = document.createElement("option");
        opt.value = profile.name;
        opt.textContent = profile.name;
        profileSelect.appendChild(opt);
      });
    }

    function saveCurrentProfile() {
      const name = (profileName.value || userName.value || persona.value).trim();
      if (!name) {
        Helpers.showToast(toast, "Add a profile name first.");
        return;
      }
      const profile = {
        name,
        persona: persona.value,
        userName: userName.value,
        toneBias: toneBias.value,
        emoji: emojiToggle.checked,
        safeMode: safeMode.checked,
        workSafe: workSafe.checked,
        kidsSafe: kidsSafe.checked,
        noMarkdown: noMarkdown.checked
      };
      const idx = profiles.findIndex((p) => p.name === name);
      if (idx >= 0) {
        profiles[idx] = profile;
      } else {
        profiles.unshift(profile);
      }
      profiles = profiles.slice(0, 12);
      localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(profiles));
      updateProfileSelect();
      profileName.value = "";
      Helpers.showToast(toast, "Profile saved.");
    }

    function applyProfile() {
      const name = profileSelect.value;
      const profile = profiles.find((p) => p.name === name);
      if (!profile) return;
      persona.value = profile.persona || "";
      userName.value = profile.userName || "";
      toneBias.value = profile.toneBias || "0";
      toneBiasValue.textContent = Number(toneBias.value) === 0 ? "neutral" : Number(toneBias.value) > 0 ? `+${toneBias.value}` : toneBias.value;
      emojiToggle.checked = Boolean(profile.emoji);
      safeMode.checked = Boolean(profile.safeMode);
      workSafe.checked = Boolean(profile.workSafe);
      kidsSafe.checked = Boolean(profile.kidsSafe);
      noMarkdown.checked = Boolean(profile.noMarkdown);
      Helpers.showToast(toast, "Profile applied.");
    }

    async function shareReply() {
      const text = out.textContent.trim();
      if (!text) return;
      if (navigator.share) {
        try {
          await navigator.share({ title: "Texting Coach reply", text });
          return;
        } catch (e) {
          Helpers.appendConsole(consoleBody, `Share failed: ${e}`);
        }
      }
      navigator.clipboard?.writeText(text);
      Helpers.showToast(toast, "Reply copied.");
    }

    function saveReplyAsNote() {
      const text = out.textContent.trim();
      if (!text) return;
      const blob = new Blob([text], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `texting-coach-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      Helpers.showToast(toast, "Saved as note.");
    }

    function togglePin(index) {
      const item = historyItems[index];
      if (!item) return;
      item.pinned = !item.pinned;
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(historyItems));
      renderHistory();
    }

    function pinCurrent() {
      const text = out.textContent.trim();
      if (!text) return;
      addToHistory({
        context: context.value,
        tone: tone.value,
        tone_custom: customTone.value,
        length: lengthControl.value,
        emoji: emojiToggle.checked,
        persona: persona.value,
        name: userName.value,
        safe_mode: safeMode.checked,
        work_safe: workSafe.checked,
        kids_safe: kidsSafe.checked,
        tone_bias: toneBias.value,
        no_markdown: noMarkdown.checked,
        reply: text,
        pinned: true
      });
      Helpers.showToast(toast, "Pinned to history.");
    }

    function saveFeedback(kind) {
      const text = out.textContent.trim();
      if (!text) return;
      const entry = {
        kind,
        text,
        tone: tone.value,
        persona: persona.value,
        ts: Date.now()
      };
      let list = [];
      try {
        list = JSON.parse(localStorage.getItem(STORAGE_KEYS.feedback) || "[]");
      } catch (e) {
        list = [];
      }
      list.unshift(entry);
      list = list.slice(0, 50);
      localStorage.setItem(STORAGE_KEYS.feedback, JSON.stringify(list));
      Helpers.showToast(toast, kind === "up" ? "Saved as good example." : "Saved as needs work.");
    }

    function exportHistoryJson() {
      const blob = new Blob([JSON.stringify(historyItems, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `history-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      Helpers.showToast(toast, "History exported (JSON).");
    }

    function exportHistoryTxt() {
      const lines = historyItems.map((h) => {
        const time = new Date(h.ts).toLocaleString();
        return `${time} | ${h.tone || ""} | ${h.persona || ""}\n${h.reply || ""}\n`;
      });
      const blob = new Blob([lines.join("\n")], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `history-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      Helpers.showToast(toast, "History exported (TXT).");
    }

    function applyTheme(mode) {
      const root = document.documentElement;
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      const resolved = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
      root.dataset.theme = resolved;
      root.dataset.themeMode = mode;
      try {
        localStorage.setItem(STORAGE_KEYS.theme, mode);
      } catch (e) {
        console.debug("Could not persist theme", e);
      }
      themeBtn.textContent = mode === "system" ? "System" : mode === "dark" ? "Dark" : "Light";
    }

    function cycleTheme() {
      const current = document.documentElement.dataset.themeMode || "system";
      const next = current === "system" ? "light" : current === "light" ? "dark" : "system";
      applyTheme(next);
    }

    function initTheme() {
      let saved = "system";
      try {
        saved = localStorage.getItem(STORAGE_KEYS.theme) || "system";
      } catch (e) {
        console.debug("Theme read failed", e);
      }
      applyTheme(saved);
      if (window.matchMedia) {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
          if ((document.documentElement.dataset.themeMode || "system") === "system") {
            applyTheme("system");
          }
        });
      }
    }

    function startTimer() {
      timerStart = performance.now();
      if (timerHandle) clearInterval(timerHandle);
      timerHandle = setInterval(() => {
        const elapsedMs = performance.now() - timerStart;
        elapsedLabel.textContent = Helpers.formatMs(elapsedMs);
      }, 200);
    }

    function stopTimer(updateStatsFlag = false) {
      if (timerHandle) clearInterval(timerHandle);
      timerHandle = null;
      if (timerStart && updateStatsFlag) {
        const elapsedMs = performance.now() - timerStart;
        updateStats(elapsedMs);
      }
      timerStart = null;
    }

    function updateStats(durationMs) {
      stats.count += 1;
      stats.totalMs += durationMs;
      stats.lastMs = durationMs;
      try {
        localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
      } catch (e) {
        console.debug("Stats persist failed", e);
      }
      renderStats();
    }

    function renderStats() {
      const avgMs = stats.count ? stats.totalMs / stats.count : 0;
      statRequests.textContent = `${stats.count} req`;
      statAvg.textContent = `avg ${Helpers.formatMs(avgMs)}`;
      statLast.textContent = `last ${Helpers.formatMs(stats.lastMs)}`;
    }

    function loadStats() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.stats) || "{}");
        stats = { count: saved.count || 0, totalMs: saved.totalMs || 0, lastMs: saved.lastMs || 0 };
      } catch (e) {
        console.debug("Stats read failed", e);
      }
      renderStats();
    }

    async function checkHealth() {
      try {
        const res = await fetch("/health");
        const data = await res.json();
        if (!data.available) {
          console.warn("Model not available:", data);
        }
      } catch (e) {
        console.debug("Health check failed", e);
      }
    }

    context.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        send();
      } else if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });

    async function send(action = null) {
      if (!context.value.trim()) {
        statusText.textContent = "Add some conversation for the best reply.";
        context.focus();
        return;
      }

      if (Helpers.riskyCheck(context.value)) {
      Helpers.showToast(toast, "Warning: sensitive content detected. Keep it respectful and safe.");
      }

      if (Helpers.profanityCheck(context.value)) {
        setStatus("Message blocked by safety filter.", true);
        out.textContent = "Please edit the conversation to remove flagged language.";
        return;
      }

      // If offline, fail fast with a friendly message
      if (!navigator.onLine) {
        setStatus("Offline. Reconnect to send.", true);
        out.textContent = "Offline: can't reach the server right now.";
        return;
      }

      submitButton.disabled = true;
      setStatus("Writing a smooth reply...", false);
      out.textContent = "";
      copyButton.disabled = true;
      copyButton.textContent = "Copy";
      outputSkeleton.hidden = false;
      outputSkeleton.classList.add("active");
      const toneSelection = tone.value;
      const toneCustomValue = toneSelection === "custom" ? customTone.value.trim() : "";
      let streamStarted = false;
      progressLine.hidden = false;
      progressLine.classList.add("active");
      startTimer();

      try {
        const baseContext = action && out.textContent.trim() ? out.textContent : context.value;
        if (Helpers.riskyCheck(baseContext)) {
          Helpers.showToast(toast, "Warning: sensitive content detected. Keep it respectful and safe.");
        }
        if (Helpers.profanityCheck(baseContext)) {
          setStatus("Message blocked by safety filter.", true);
          out.textContent = "Please edit the text to remove flagged language.";
          return;
        }
        const res = await fetch("/reply", {
          method: "POST",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify({
            context: baseContext,
            role: "neutral",
            tone: toneSelection,
            tone_custom: toneCustomValue,
            goal: "continue chat",
            length: lengthControl.value,
            emoji: emojiToggle.checked,
            persona: persona.value,
            name: userName.value,
            safe_mode: safeMode.checked,
            work_safe: workSafe.checked,
            kids_safe: kidsSafe.checked,
            tone_bias: Number(toneBias.value),
            no_markdown: noMarkdown.checked,
            action
          })
        });

        let replyText = "";

        if (res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            replyText += decoder.decode(value, { stream: true });
            out.textContent = replyText;
            if (!streamStarted) {
              setStatus("Streaming reply...", false);
              streamStarted = true;
              outputSkeleton.hidden = true;
              outputSkeleton.classList.remove("active");
            }
          }
        } else {
          replyText = await res.text();
          out.textContent = replyText;
        }

        replyText = replyText || "No response received.";

        if (!res.ok) {
          throw new Error(replyText);
        }

        persistSession(replyText);
        addToHistory({
          context: context.value,
          tone: toneSelection,
          tone_custom: toneCustomValue,
          length: lengthControl.value,
          emoji: emojiToggle.checked,
          persona: persona.value,
          name: userName.value,
          safe_mode: safeMode.checked,
          work_safe: workSafe.checked,
          kids_safe: kidsSafe.checked,
          tone_bias: toneBias.value,
          no_markdown: noMarkdown.checked,
          reply: replyText
        });
        setStatus("Reply ready. Copy and send.", false);
        copyButton.disabled = false;
        out.focus({ preventScroll: true });
        stopTimer(true);
      } catch (err) {
        out.textContent = err?.message || "Something went wrong. Please try again.";
        logError(err);
        setStatus(
          navigator.onLine
            ? "Could not fetch a reply. Retry when ready."
            : "Offline. Reconnect and retry.",
          true
        );
        stopTimer(false);
      } finally {
        submitButton.disabled = false;
        progressLine.hidden = true;
        progressLine.classList.remove("active");
        outputSkeleton.hidden = true;
        outputSkeleton.classList.remove("active");
      }
    }
  


