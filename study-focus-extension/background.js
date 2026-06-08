importScripts("config.js");

const DEFAULT_BLOCKED_SITES = [
  "youtube.com",
  "instagram.com",
  "twitter.com",
  "facebook.com",
  "reddit.com"
];

const SESSION_SECONDS = 1500;
const API = CONFIG.API_URL;

let sessionCompleted = false;

// Save to local storage AND send to backend
function saveSession() {
  const sessionData = {
    date: new Date().toLocaleDateString(),
    duration: Math.round(SESSION_SECONDS / 60) || 1,
    timestamp: Date.now()
  };

  // Step 1 — always save locally first (works without internet)
  chrome.storage.local.get(["sessions"], (result) => {
    const sessions = result.sessions || [];
    sessions.push(sessionData);
    chrome.storage.local.set({ sessions }, () => {
      console.log("Session saved locally. Total:", sessions.length);
    });
  });

  // Step 2 — send to backend if user is logged in
  chrome.storage.local.get(["authToken"], async (result) => {
    if (!result.authToken) {
      console.log("Not logged in — session saved locally only.");
      return;
    }

    try {
      const res = await fetch(`${API}/session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${result.authToken}`
        },
        body: JSON.stringify(sessionData)
      });

      if (res.ok) {
        console.log("Session synced to backend ✅");
      } else {
        console.log("Backend save failed — kept locally.");
      }

    } catch (error) {
      console.log("Backend unreachable — kept locally.");
    }
  });
}

function generateCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function handleSessionComplete() {
  const code = generateCode();

  chrome.storage.local.set({
    focusActive: false,
    unlockCode: code
  }, () => {
    saveSession();

    chrome.notifications.create("focusDone", {
      type: "basic",
      iconUrl: "icons/icon.png",
      title: "Focus Session Complete! 🎉",
      message: `Great work! Your unlock code is: ${code}`
    });
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  if (msg.action === "startFocus") {
    sessionCompleted = false;
    chrome.storage.local.set({
      focusActive: true,
      startTime: Date.now(),
      unlockCode: null
    }, () => { sendResponse({ success: true }); });
    return true;
  }

  if (msg.action === "stopFocus") {
    sessionCompleted = false;
    chrome.storage.local.set({
      focusActive: false,
      startTime: null,
      unlockCode: null
    }, () => { sendResponse({ success: true }); });
    return true;
  }

  if (msg.action === "getTime") {
    chrome.storage.local.get(["focusActive", "startTime", "unlockCode"], (result) => {
      if (!result.focusActive || !result.startTime) {
        sendResponse({ timeLeft: SESSION_SECONDS, unlockCode: null });
        return;
      }

      const elapsed = Math.floor((Date.now() - result.startTime) / 1000);
      const timeLeft = Math.max(SESSION_SECONDS - elapsed, 0);

      if (timeLeft === 0 && !sessionCompleted) {
        sessionCompleted = true;
        handleSessionComplete();
      }

      sendResponse({
        timeLeft,
        unlockCode: timeLeft === 0 ? result.unlockCode : null
      });
    });
    return true;
  }

  if (msg.action === "checkFocus") {
    chrome.storage.local.get(["focusActive"], (result) => {
      sendResponse({ isRunning: !!result.focusActive });
    });
    return true;
  }

  if (msg.action === "verifyCode") {
    chrome.storage.local.get(["unlockCode"], (result) => {
      if (result.unlockCode && msg.code === result.unlockCode) {
        chrome.storage.local.set({ focusActive: false, unlockCode: null });
        sendResponse({ success: true });
      } else {
        sendResponse({ success: false });
      }
    });
    return true;
  }

  if (msg.action === "emergencyExit") {
    const today = new Date().toLocaleDateString();
    chrome.storage.local.get(["emergencyDate"], (result) => {
      if (result.emergencyDate === today) {
        sendResponse({ success: false });
      } else {
        sessionCompleted = false;
        chrome.storage.local.set({
          emergencyDate: today,
          focusActive: false,
          startTime: null,
          unlockCode: null
        }, () => { sendResponse({ success: true }); });
      }
    });
    return true;
  }

});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete") return;
  if (!tab.url) return;

  chrome.storage.local.get(["focusActive", "blockedSites"], (result) => {
    if (!result.focusActive) return;

    const sites = result.blockedSites || DEFAULT_BLOCKED_SITES;
    const isBlocked = sites.some(site => tab.url.includes(site));

    if (isBlocked) {
      chrome.tabs.update(tabId, {
        url: chrome.runtime.getURL("blocked.html")
      });
    }
  });
});