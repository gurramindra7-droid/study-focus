const QUOTES = [
  { text: "Stay focused. Your future self will thank you.", author: "Study Focus" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Focus is the gateway to all thinking.", author: "Daniel Goleman" },
  { text: "The ability to concentrate is a superpower.", author: "Cal Newport" },
  { text: "Small daily improvements lead to massive results.", author: "James Clear" },
  { text: "You don't have to be extreme, just consistent.", author: "Unknown" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "What you focus on grows. What you think about expands.", author: "Unknown" }
];

const TOTAL_SECONDS = 1500;
const RING_CIRCUMFERENCE = 326.7;

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return {
    h1: Math.floor(h / 10), h2: h % 10,
    m1: Math.floor(m / 10), m2: m % 10,
    s1: Math.floor(s / 10), s2: s % 10
  };
}

function updateFlipDigits(digits) {
  const ids = ["h1", "h2", "m1", "m2", "s1", "s2"];
  const values = [digits.h1, digits.h2, digits.m1, digits.m2, digits.s1, digits.s2];
  ids.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el.textContent !== values[i].toString()) {
      el.style.transform = "rotateX(-90deg)";
      el.style.opacity = "0";
      setTimeout(() => {
        el.textContent = values[i].toString();
        el.style.transform = "rotateX(0)";
        el.style.opacity = "1";
      }, 150);
    }
  });
}

function updateProgressCircle(timeLeft) {
  const completion = (TOTAL_SECONDS - timeLeft) / TOTAL_SECONDS;
  const offset = RING_CIRCUMFERENCE * (1 - completion);
  const ring = document.getElementById("ringFill");
  if (ring) ring.style.strokeDashoffset = offset;
  const percent = document.getElementById("progressPercent");
  if (percent) percent.textContent = Math.round(completion * 100) + "%";
}

function animateFlip() {
  chrome.runtime.sendMessage({ action: "getTime" }, (response) => {
    if (!response) return;
    const timeLeft = response.timeLeft;
    updateFlipDigits(formatTime(timeLeft));
    updateProgressCircle(timeLeft);
    if (timeLeft === 0 && response.unlockCode) {
      document.getElementById("statusTitle").textContent = "Focus Complete!";
      document.getElementById("unlockSection").style.display = "block";
      document.getElementById("progressPercent").textContent = "100%";
    }
  });
}

function rotateQuote() {
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  const quoteEl = document.getElementById("quoteText");
  const authorEl = document.getElementById("quoteAuthor");
  quoteEl.style.opacity = "0";
  authorEl.style.opacity = "0";
  setTimeout(() => {
    quoteEl.textContent = '"' + q.text + '"';
    authorEl.textContent = "\u2014 " + q.author;
    quoteEl.style.opacity = "1";
    authorEl.style.opacity = "1";
  }, 400);
}

window.addEventListener("DOMContentLoaded", () => {
  const idx = Math.floor(Math.random() * QUOTES.length);
  document.getElementById("quoteText").textContent = '"' + QUOTES[idx].text + '"';
  document.getElementById("quoteAuthor").textContent = "\u2014 " + QUOTES[idx].author;
  setInterval(rotateQuote, 30000);

  document.getElementById("unlockBtn").addEventListener("click", () => {
    const code = document.getElementById("codeInput").value;
    chrome.runtime.sendMessage({ action: "verifyCode", code }, (response) => {
      if (response.success) { window.location.href = "https://www.google.com"; }
      else { alert("Wrong code! Check your notification."); }
    });
  });
  document.getElementById("codeInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("unlockBtn").click();
  });
  document.getElementById("emergencyBtn").addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "emergencyExit" }, (response) => {
      if (response.success) {
        alert("Emergency exit used. Stay focused tomorrow!");
        window.location.href = "https://www.google.com";
      } else { alert("Emergency already used today."); }
    });
  });
  animateFlip();
  setInterval(animateFlip, 1000);
});
