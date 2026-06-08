// ============================================================
// Study Focus — Content Script
// Injects a floating focus widget at the bottom center of
// every page during active focus sessions.
// Uses Shadow DOM for complete CSS isolation from websites.
// ============================================================

(function() {
  "use strict";

  const SESSION_SECONDS = 1500;
  let widgetRoot = null;
  let timerInterval = null;
  let isFocusActive = false;

  // ----- Build the widget DOM with Shadow DOM -----
  function buildWidget() {
    // Outer container — fixed position, bottom-center
    const host = document.createElement("div");
    host.id = "sf-widget-host";
    Object.assign(host.style, {
      all: "initial",
      position: "fixed",
      bottom: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: "999999",
      display: "block",
      width: "auto",
      height: "auto",
      pointerEvents: "none"
    });

    // Attach shadow root for CSS isolation
    const shadow = host.attachShadow({ mode: "open" });

    // ----- Inline styles inside shadow root -----
    const style = document.createElement("style");
    style.textContent = `
      :host {
        all: initial;
        display: block;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      @keyframes sfSlideUp {
        from {
          opacity: 0;
          transform: translateY(16px) scale(0.95);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes sfPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
      }

      .sf-container {
        display: flex;
        align-items: center;
        gap: 16px;
        background: rgba(6, 11, 24, 0.88);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 16px;
        padding: 14px 20px;
        box-shadow:
          0 8px 40px rgba(0, 0, 0, 0.5),
          inset 0 1px 0 rgba(255, 255, 255, 0.05);
        min-width: 300px;
        max-width: 420px;
        user-select: none;
        pointer-events: auto;
        animation: sfSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .sf-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, #00FF88, #3B82F6);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        flex-shrink: 0;
        box-shadow: 0 0 20px rgba(0, 255, 136, 0.2);
        line-height: 1;
      }

      .sf-info {
        flex: 1;
        min-width: 0;
      }

      .sf-title {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        color: rgba(255, 255, 255, 0.4);
        margin-bottom: 2px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }

      .sf-timer-row {
        display: flex;
        align-items: baseline;
        gap: 8px;
      }

      .sf-timer {
        font-size: 28px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        letter-spacing: 1px;
        background: linear-gradient(135deg, #00FF88, rgba(0, 255, 136, 0.6));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        line-height: 1.2;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }

      .sf-label {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.3);
        font-weight: 500;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }

      .sf-progress-section {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;
        min-width: 80px;
      }

      .sf-percent {
        font-size: 13px;
        font-weight: 700;
        color: #00FF88;
        text-shadow: 0 0 10px rgba(0, 255, 136, 0.3);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-variant-numeric: tabular-nums;
      }

      .sf-progress-track {
        width: 80px;
        height: 4px;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 4px;
        overflow: hidden;
      }

      .sf-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #00FF88, rgba(0, 255, 136, 0.4));
        border-radius: 4px;
        transition: width 0.5s ease;
        box-shadow: 0 0 8px rgba(0, 255, 136, 0.3);
      }

      .sf-close-btn {
        width: 24px;
        height: 24px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.04);
        color: rgba(255, 255, 255, 0.3);
        cursor: pointer;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: all 0.2s;
        font-family: sans-serif;
        line-height: 1;
        padding: 0;
      }

      .sf-close-btn:hover {
        background: rgba(255, 77, 77, 0.15);
        border-color: rgba(255, 77, 77, 0.3);
        color: #FF4D4D;
      }

      .sf-complete-text {
        font-size: 11px;
        font-weight: 600;
        color: #00FF88;
        text-shadow: 0 0 10px rgba(0, 255, 136, 0.3);
        white-space: nowrap;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }

      @media (max-width: 480px) {
        .sf-container {
          min-width: 260px;
          padding: 10px 14px;
          gap: 12px;
        }
        .sf-timer { font-size: 22px; }
        .sf-progress-section { min-width: 60px; }
        .sf-progress-track { width: 60px; }
      }
    `;

    // ----- Inner HTML -----
    const inner = document.createElement("div");
    inner.className = "sf-container";
    inner.innerHTML = `
      <div class="sf-icon">&#9670;</div>
      <div class="sf-info">
        <div class="sf-title">Focus Mode</div>
        <div class="sf-timer-row">
          <span class="sf-timer" id="sfTimerDisplay">25:00</span>
          <span class="sf-label" id="sfTimerLabel">remaining</span>
        </div>
      </div>
      <div class="sf-progress-section">          <span class="sf-percent" id="sfPercentDisplay">0%</span>
        <div class="sf-progress-track">
          <div class="sf-progress-fill" id="sfProgressFill"></div>
        </div>
      </div>
      <button class="sf-close-btn" id="sfCloseBtn">&#10005;</button>
    `;

    shadow.appendChild(style);
    shadow.appendChild(inner);

    // Attach close button handler
    const closeBtn = inner.querySelector("#sfCloseBtn");
    if (closeBtn) {
      closeBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        chrome.runtime.sendMessage({ action: "emergencyExit" }, function(resp) {
          if (resp && resp.success) {
            removeWidget();
          }
        });
      });
    }

    return host;
  }

  // ----- Format seconds to MM:SS -----
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  // ----- Update timer display -----
  function updateTimerDisplay(timeLeft) {
    if (!widgetRoot) return;
    const shadow = widgetRoot.shadowRoot;
    if (!shadow) return;

    const timerEl = shadow.getElementById("sfTimerDisplay");
    const percentEl = shadow.getElementById("sfPercentDisplay");
    const fillEl = shadow.getElementById("sfProgressFill");
    const labelEl = shadow.getElementById("sfTimerLabel");

    if (!timerEl) return;

    timerEl.textContent = formatTime(timeLeft);

    if (labelEl) {
      labelEl.textContent = timeLeft > 0 ? "remaining" : "Session Complete!";
    }

    if (percentEl && fillEl) {
      const pct = Math.round(((SESSION_SECONDS - timeLeft) / SESSION_SECONDS) * 100);
      percentEl.textContent = pct + "%";
      fillEl.style.width = pct + "%";
    }
  }

  // ----- Sync timer with background -----
  function syncTimer() {
    chrome.runtime.sendMessage({ action: "getTime" }, function(response) {
      if (!response) {
        // Extension context invalidated
        removeWidget();
        return;
      }
      if (response.timeLeft === 0) {
        // Session completed — keep widget showing "complete"
        updateTimerDisplay(0);
        if (timerInterval) {
          clearInterval(timerInterval);
          timerInterval = setInterval(function() {
            // Keep showing 00:00 after completion
            updateTimerDisplay(0);
          }, 5000);
        }
        return;
      }
      updateTimerDisplay(response.timeLeft);
    });
  }

  // ----- Inject widget into page -----
  function injectWidget() {
    if (document.getElementById("sf-widget-host")) return;
    if (isFocusActive) return;
    isFocusActive = true;

    widgetRoot = buildWidget();
    document.documentElement.appendChild(widgetRoot);

    // Start timer sync
    syncTimer();
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(syncTimer, 1000);
  }

  // ----- Remove widget -----
  function removeWidget() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (widgetRoot && widgetRoot.parentNode) {
      widgetRoot.parentNode.removeChild(widgetRoot);
    }
    widgetRoot = null;
    isFocusActive = false;
  }

  // ----- Check focus state on page load -----
  function checkInitialState() {
    chrome.runtime.sendMessage({ action: "checkFocus" }, function(response) {
      if (response && response.isRunning) {
        injectWidget();
      }
    });
  }

  // ----- Listen for focus state changes from background -----
  chrome.runtime.onMessage.addListener(function(msg, sender, sendResponse) {
    if (msg.action === "focusStarted") {
      injectWidget();
    } else if (msg.action === "focusStopped") {
      removeWidget();
    }
  });

  // ----- Initialize -----
  // Wait for DOM to be ready, then check focus state
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkInitialState);
  } else {
    checkInitialState();
  }

})();
