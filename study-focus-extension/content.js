chrome.runtime.sendMessage({ action: "checkFocus" }, (response) => {
  if (response && response.isRunning) {
    window.location.href = chrome.runtime.getURL("blocked.html");
  }
});