const timer = document.getElementById("timer");
const status = document.getElementById("status");

// Check login state when popup opens
chrome.storage.local.get(["authToken", "authUser"], (result) => {
  if (result.authToken && result.authUser) {
    // Logged in — show user bar
    document.getElementById("userBar").style.display = "flex";
    document.getElementById("userName").textContent = result.authUser.name;
    document.getElementById("loginBar").style.display = "none";
  } else {
    // Not logged in — show login prompt
    document.getElementById("loginBar").style.display = "block";
    document.getElementById("userBar").style.display = "none";
  }
});

// Click login bar → open auth page
document.getElementById("loginBar").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("auth.html") });
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  chrome.storage.local.remove(["authToken", "authUser"], () => {
    document.getElementById("userBar").style.display = "none";
    document.getElementById("loginBar").style.display = "block";
    status.textContent = "Logged out.";
  });
});

// Timer
function updateTimer() {
  chrome.runtime.sendMessage({ action: "getTime" }, (response) => {
    if (!response) return;

    let time = response.timeLeft;
    let min = Math.floor(time / 60);
    let sec = time % 60;

    timer.textContent =
      `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;

    if (time === 0) {
      status.textContent = "✅ Session complete! Check notification.";
    }
  });
}

document.getElementById("startBtn").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "startFocus" }, () => {
    status.textContent = "🔥 Focus started! Sites are blocked.";
  });
});

document.getElementById("stopBtn").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "stopFocus" }, () => {
    status.textContent = "⏹ Focus stopped.";
    timer.textContent = "25:00";
  });
});

document.getElementById("emergencyBtn").addEventListener("click", () => {
  const confirmed = confirm("Use your 1 emergency exit for today?");
  if (!confirmed) return;

  chrome.runtime.sendMessage({ action: "emergencyExit" }, (response) => {
    if (response && response.success) {
      status.textContent = "🚨 Emergency exit used.";
      timer.textContent = "25:00";
    } else {
      status.textContent = "❌ Emergency already used today.";
    }
  });
});

document.getElementById("analyticsBtn").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("analytics.html") });
});

document.getElementById("settingsBtn").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("options.html") });
});

setInterval(updateTimer, 1000);