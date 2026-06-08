const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const today = new Date().toLocaleDateString();

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - day);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
}

function calculateStreak(sessions) {
  if (sessions.length === 0) return 0;
  const uniqueDays = new Set(sessions.map(s => s.date));
  const sortedDays = Array.from(uniqueDays).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  let streak = 0;
  const checkDate = new Date();
  for (let i = 0; i < sortedDays.length; i++) {
    const sessionDate = new Date(sortedDays[i]);
    if (sessionDate.toLocaleDateString() === checkDate.toLocaleDateString()) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else break;
  }
  return streak;
}

function calculateScore(sessions) {
  if (sessions.length === 0) return 0;
  const weekStart = getWeekStart();
  const weekSessions = sessions.filter(s => new Date(s.timestamp) >= weekStart);
  return Math.min(weekSessions.length * 10, 50) + Math.min(calculateStreak(sessions) * 10, 50);
}

function animateCounter(el, target, suffix) {
  if (!suffix) suffix = "";
  let current = 0;
  const step = Math.max(1, Math.floor(target / 30));
  const interval = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(interval); }
    el.textContent = current + suffix;
  }, 30);
}

chrome.storage.local.get(["sessions"], (result) => {
  const sessions = result.sessions || [];
  if (sessions.length === 0) { showEmpty(); return; }
  buildStats(sessions);
  buildChart(sessions);
  buildHistory(sessions);
  buildScore(sessions);
});

function showEmpty() {
  const list = document.getElementById("historyList");
  if (list) list.innerHTML = '<div class="empty-state"><p>No sessions yet. Start your first focus session!</p></div>';
  buildChart([]);
}

function buildStats(sessions) {
  const weekStart = getWeekStart();
  const todaySessions = sessions.filter(s => s.date === today);
  const weekSessions = sessions.filter(s => new Date(s.timestamp) >= weekStart);
  function fmt(m) { return m < 60 ? m + "m" : Math.floor(m/60) + "h " + (m%60) + "m"; }
  animateCounter(document.getElementById("totalSessions"), sessions.length);
  document.getElementById("todayTime").textContent = fmt(todaySessions.length * 25);
  document.getElementById("weekTime").textContent = fmt(weekSessions.length * 25);
}

function buildChart(sessions) {
  const weekStart = getWeekStart();
  const chart = document.getElementById("chart");
  if (!chart) return;
  chart.innerHTML = "";
  const dayCounts = [0,0,0,0,0,0,0];
  sessions.forEach(s => {
    const d = new Date(s.timestamp);
    if (d >= weekStart) dayCounts[d.getDay()]++;
  });
  const maxCount = Math.max(...dayCounts, 1);
  const todayIdx = new Date().getDay();
  DAY_NAMES.forEach((name, i) => {
    const isToday = i === todayIdx;
    const pct = (dayCounts[i] / maxCount) * 100;
    const g = document.createElement("div");
    g.className = "bar-group";
    const w = document.createElement("div");
    w.className = "bar-wrapper";
    const c = document.createElement("div");
    c.className = "bar-count" + (isToday ? " today" : "");
    c.textContent = dayCounts[i] > 0 ? dayCounts[i] : "";
    const b = document.createElement("div");
    b.className = "bar-fill " + (isToday ? "today" : "default");
    b.style.height = Math.max(pct, 3) + "%";
    b.style.animationDelay = (i * 0.1) + "s";
    w.appendChild(c); w.appendChild(b); g.appendChild(w);
    const l = document.createElement("div");
    l.className = "day-label" + (isToday ? " today" : "");
    l.textContent = name;
    g.appendChild(l);
    chart.appendChild(g);
  });
}

function buildHistory(sessions) {
  const list = document.getElementById("historyList");
  if (!list) return;
  if (sessions.length === 0) {
    list.innerHTML = '<div class="empty-state"><p>No sessions yet.</p></div>';
    return;
  }
  list.innerHTML = "";
  [...sessions].reverse().slice(0, 10).forEach((s, i) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.style.animationDelay = (i * 0.05) + "s";
    const left = document.createElement("div");
    left.className = "history-left";
    const dot = document.createElement("span");
    dot.className = "history-dot";
    const date = document.createElement("span");
    date.className = "history-date";
    date.textContent = s.date === today ? "Today" : s.date;
    left.appendChild(dot); left.appendChild(date);
    const dur = document.createElement("span");
    dur.className = "history-duration";
    dur.textContent = s.duration + " min";
    item.appendChild(left); item.appendChild(dur);
    list.appendChild(item);
  });
}

function buildScore(sessions) {
  const score = calculateScore(sessions);
  const streak = calculateStreak(sessions);
  const scoreEl = document.getElementById("focusScore");
  const ringEl = document.getElementById("scoreRing");
  const descEl = document.getElementById("scoreDesc");
  const streakEl = document.getElementById("streakDisplay");
  if (scoreEl) {
    let c = 0;
    const s = Math.max(1, Math.floor(score / 25));
    const iv = setInterval(() => { c += s; if (c >= score) { c = score; clearInterval(iv); } scoreEl.textContent = c; }, 30);
  }
  if (ringEl) {
    const off = 213.6 * (1 - score / 100);
    ringEl.style.strokeDashoffset = off;
    ringEl.style.stroke = score >= 70 ? "#00FF88" : score >= 40 ? "#F59E0B" : "#FF4D4D";
  }
  if (descEl) {
    if (score >= 80) descEl.textContent = "Exceptional focus streak! Keep it up!";
    else if (score >= 60) descEl.textContent = "Great consistency! You're building momentum.";
    else if (score >= 40) descEl.textContent = "Good start! Try to maintain daily sessions.";
    else if (score >= 20) descEl.textContent = "Getting started. Consistency is key!";
    else descEl.textContent = "Complete sessions to build your score.";
  }
  if (streakEl) {
    streakEl.innerHTML = streak > 0
      ? '&#128293; ' + streak + " day" + (streak > 1 ? "s" : "") + " streak!"
      : '&#128293; Start a streak today!';
  }
}
