const timer = document.getElementById("timer");
const status = document.getElementById("status");
const statusDot = document.getElementById("statusDot");
const focusDot = document.getElementById("focusDot");
const focusLabel = document.getElementById("focusLabel");
const timerCard = document.getElementById("timerCard");
const progressRing = document.getElementById("progressRing");
const sessionInfo = document.getElementById("sessionInfo");

const CIRCUMFERENCE = 408.4;
const TOTAL_SECONDS = 1500;

chrome.storage.local.get(["authToken", "authUser"], (result) => {
  if (result.authToken && result.authUser) {
    document.getElementById("userBar").style.display = "flex";
    document.getElementById("userName").textContent = result.authUser.name;
    document.getElementById("loginBar").style.display = "none";
  } else {
    document.getElementById("loginBar").style.display = "block";
    document.getElementById("userBar").style.display = "none";
  }
});

document.getElementById("loginBar").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("auth.html") });
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  chrome.storage.local.remove(["authToken", "authUser"], () => {
    document.getElementById("userBar").style.display = "none";
    document.getElementById("loginBar").style.display = "block";
    setStatus("Signed out", "idle");
  });
});

function setStatus(text, type) {
  status.textContent = text;
  statusDot.className = "status-dot " + type;
  if (type === "running") {
    focusDot.className = "focus-dot active";
    focusLabel.textContent = "Focusing";
    timerCard.classList.add("active");
    progressRing.classList.add("active");
  } else {
    focusDot.className = "focus-dot";
    focusLabel.textContent = type === "complete" ? "Done" : "Idle";
    timerCard.classList.remove("active");
    progressRing.classList.remove("active");
  }
}

function updateProgress(timeLeft) {
  const progress = timeLeft / TOTAL_SECONDS;
  const offset = CIRCUMFERENCE * (1 - progress);
  progressRing.style.strokeDashoffset = offset;
}

function updateTimer() {
  chrome.runtime.sendMessage({ action: "getTime" }, (response) => {
    if (!response) return;
    let time = response.timeLeft;
    let min = Math.floor(time / 60);
    let sec = time % 60;
    timer.textContent = min.toString().padStart(2, "0") + ":" + sec.toString().padStart(2, "0");
    updateProgress(time);
    if (time === 0) {
      timer.classList.add("completed");
      sessionInfo.textContent = "Session complete!";
      setStatus("Session complete! Check notification.", "complete");
    } else if (time < TOTAL_SECONDS) {
      timer.classList.remove("completed");
      setStatus("Stay focused!", "running");
      sessionInfo.textContent = Math.floor((TOTAL_SECONDS - time) / 60) + " min elapsed";
    }
  });
}

document.getElementById("startBtn").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "startFocus" }, () => {
    setStatus("Focus started! Sites are blocked.", "running");
    sessionInfo.textContent = "0 min elapsed";
    timer.classList.remove("completed");
  });
});

document.getElementById("stopBtn").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "stopFocus" }, () => {
    setStatus("Focus stopped.", "idle");
    timer.textContent = "25:00";
    updateProgress(TOTAL_SECONDS);
    timer.classList.remove("completed");
    sessionInfo.textContent = "Ready to start";
  });
});

document.getElementById("emergencyBtn").addEventListener("click", () => {
  if (!confirm("Use your 1 emergency exit for today?")) return;
  chrome.runtime.sendMessage({ action: "emergencyExit" }, (response) => {
    if (response && response.success) {
      setStatus("Emergency exit used.", "idle");
      timer.textContent = "25:00";
      updateProgress(TOTAL_SECONDS);
      timer.classList.remove("completed");
      sessionInfo.textContent = "Ready to start";
    } else {
      setStatus("Emergency already used today.", "emergency");
    }
  });
});

document.getElementById("analyticsBtn").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("analytics.html") });
});

document.getElementById("settingsBtn").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("options.html") });
});

setStatus("Ready to focus", "idle");
updateProgress(TOTAL_SECONDS);
updateTimer();
setInterval(updateTimer, 1000);
