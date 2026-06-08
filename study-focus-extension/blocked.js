window.addEventListener("DOMContentLoaded", () => {

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  // Sync timer display with background.js every second
  function updateTimer() {
    chrome.runtime.sendMessage({ action: "getTime" }, (response) => {
      if (!response) return;

      document.getElementById("timer").textContent = formatTime(response.timeLeft);

      // When session completes, show unlock input
      if (response.timeLeft === 0 && response.unlockCode) {
        document.getElementById("status").textContent = "Focus Complete! 🎉 Enter Unlock Code";
        document.getElementById("unlockSection").style.display = "block";
      }
    });
  }

  // Unlock with code
  document.getElementById("unlockBtn").addEventListener("click", () => {
    const code = document.getElementById("codeInput").value;

    chrome.runtime.sendMessage({ action: "verifyCode", code }, (response) => {
      if (response.success) {
        window.location.href = "https://www.google.com";
      } else {
        alert("Wrong code! Check your notification.");
      }
    });
  });

  // Emergency exit
  document.getElementById("emergencyBtn").addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "emergencyExit" }, (response) => {
      if (response.success) {
        alert("Emergency exit used. Stay focused tomorrow!");
        window.location.href = "https://www.google.com";
      } else {
        alert("Emergency already used today.");
      }
    });
  });

  setInterval(updateTimer, 1000);

});