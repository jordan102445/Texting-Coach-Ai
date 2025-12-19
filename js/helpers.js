(function () {
  function showToast(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    el.classList.add("visible");
    setTimeout(() => {
      el.classList.remove("visible");
      el.hidden = true;
    }, 2200);
  }

  function appendConsole(el, message) {
    if (!el) return;
    el.textContent += `${new Date().toLocaleTimeString()} ${message}\n`;
  }

  function toggleConsole(panel, show) {
    if (!panel) return;
    panel.hidden = !show;
  }

  function applyContrast(enabled) {
    document.documentElement.dataset.contrast = enabled ? "high" : "normal";
  }

  function formatMs(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function profanityCheck(text) {
    const banned = ["kill", "suicide", "hate crime"];
    const lower = text.toLowerCase();
    return banned.some((w) => lower.includes(w));
  }

  function riskyCheck(text) {
    const risky = ["nudes", "underage", "meet at night", "drunk", "sex", "hookup", "pressure"];
    const lower = text.toLowerCase();
    return risky.some((w) => lower.includes(w));
  }

  window.Helpers = {
    showToast,
    appendConsole,
    toggleConsole,
    applyContrast,
    formatMs,
    profanityCheck,
    riskyCheck
  };
})();
