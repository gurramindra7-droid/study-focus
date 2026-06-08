// Day names for the chart
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Get today's date string (matches what saveSession stores)
const today = new Date().toLocaleDateString();

// Get the start of this week (Sunday)
function getWeekStart() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - day);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
}

// Read sessions and build the analytics page
chrome.storage.local.get(["sessions"], (result) => {
  const sessions = result.sessions || [];

  if (sessions.length === 0) {
    showEmpty();
    return;
  }

  buildStats(sessions);
  buildChart(sessions);
  buildHistory(sessions);
});

function showEmpty() {
  document.getElementById("historyList").innerHTML =
    '<p class="empty">No sessions yet. Start your first focus session! 🚀</p>';
  buildChart([]); // still draw empty chart
}

// Top stat cards
function buildStats(sessions) {
  const weekStart = getWeekStart();

  // Today's sessions
  const todaySessions = sessions.filter(s => s.date === today);
  const todayMinutes = todaySessions.length * 25;

  // This week's sessions
  const weekSessions = sessions.filter(s => {
    const sessionDate = new Date(s.timestamp);
    return sessionDate >= weekStart;
  });
  const weekMinutes = weekSessions.length * 25;

  // Format minutes nicely
  function formatMinutes(mins) {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }

  document.getElementById("totalSessions").textContent = sessions.length;
  document.getElementById("todayTime").textContent = formatMinutes(todayMinutes);
  document.getElementById("weekTime").textContent = formatMinutes(weekMinutes);
}

// Bar chart — one bar per day this week
function buildChart(sessions) {
  const weekStart = getWeekStart();
  const chart = document.getElementById("chart");
  chart.innerHTML = "";

  // Count sessions per day of this week
  const dayCounts = [0, 0, 0, 0, 0, 0, 0]; // Sun to Sat

  sessions.forEach(s => {
    const sessionDate = new Date(s.timestamp);
    if (sessionDate >= weekStart) {
      const dayIndex = sessionDate.getDay();
      dayCounts[dayIndex]++;
    }
  });

  const maxCount = Math.max(...dayCounts, 1); // avoid divide by zero
  const todayDayIndex = new Date().getDay();

  // Build one bar group per day
  DAY_NAMES.forEach((dayName, i) => {
    const count = dayCounts[i];
    const heightPercent = (count / maxCount) * 100;
    const isToday = i === todayDayIndex;

    const group = document.createElement("div");
    group.className = "bar-group";

    // Session count above bar
    const countLabel = document.createElement("div");
    countLabel.className = `bar-count${isToday ? " today" : ""}`;
    countLabel.textContent = count > 0 ? count : "";

    // The bar itself
    const bar = document.createElement("div");
    bar.className = `bar${isToday ? " today" : ""}`;
    bar.style.height = `${Math.max(heightPercent, 3)}%`;
    bar.title = `${count} session${count !== 1 ? "s" : ""}`;

    // Day name below bar
    const label = document.createElement("div");
    label.className = "day-label";
    label.textContent = dayName;

    group.appendChild(countLabel);
    group.appendChild(bar);
    group.appendChild(label);
    chart.appendChild(group);
  });
}

// Recent sessions list — newest first
function buildHistory(sessions) {
  const list = document.getElementById("historyList");

  if (sessions.length === 0) {
    list.innerHTML = '<p class="empty">No sessions yet.</p>';
    return;
  }

  // Show last 10 sessions, newest first
  const recent = [...sessions].reverse().slice(0, 10);

  recent.forEach(s => {
    const item = document.createElement("div");
    item.className = "session-item";

    const dateDiv = document.createElement("div");
    dateDiv.className = "session-date";

    // Show "Today" instead of the date if it's today
    dateDiv.textContent = s.date === today ? "Today" : s.date;

    const durationDiv = document.createElement("div");
    durationDiv.className = "session-duration";
    durationDiv.textContent = `${s.duration} min ✅`;

    item.appendChild(dateDiv);
    item.appendChild(durationDiv);
    list.appendChild(item);
  });
}