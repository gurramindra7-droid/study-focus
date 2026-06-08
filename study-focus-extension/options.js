const DEFAULT_SITES = [
  "youtube.com",
  "instagram.com",
  "twitter.com",
  "facebook.com",
  "reddit.com"
];

// Show a temporary message
function showMessage(text, isError = false) {
  const msg = document.getElementById("message");
  msg.textContent = text;
  msg.style.color = isError ? "#ef4444" : "#22c55e";
  setTimeout(() => { msg.textContent = ""; }, 2500);
}

// Render the full site list
function renderList(sites) {
  const list = document.getElementById("siteList");
  list.innerHTML = "";

  if (sites.length === 0) {
    list.innerHTML = '<p class="empty">No sites blocked. Add one above.</p>';
    return;
  }

  sites.forEach((site, index) => {
    const isDefault = DEFAULT_SITES.includes(site);

    const item = document.createElement("div");
    item.className = "site-item";

    // Left side — site name + tag
    const nameDiv = document.createElement("div");
    nameDiv.className = "site-name";

    const icon = document.createElement("span");
    icon.textContent = "🌐";

    const name = document.createElement("span");
    name.textContent = site;

    const tag = document.createElement("span");
    tag.className = isDefault ? "default-tag" : "custom-tag";
    tag.textContent = isDefault ? "default" : "custom";

    nameDiv.appendChild(icon);
    nameDiv.appendChild(name);
    nameDiv.appendChild(tag);

    // Right side — remove button
    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeSite(index, sites));

    item.appendChild(nameDiv);
    item.appendChild(removeBtn);
    list.appendChild(item);
  });
}

// Load sites from storage and render
function loadSites() {
  chrome.storage.local.get(["blockedSites"], (result) => {
    // If user has no custom list yet, load defaults
    const sites = result.blockedSites || DEFAULT_SITES;
    renderList(sites);
  });
}

// Add a new site
document.getElementById("addBtn").addEventListener("click", () => {
  let input = document.getElementById("siteInput").value.trim().toLowerCase();

  // Basic cleanup — remove https://, www., trailing slashes
  input = input
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");

  if (!input) {
    showMessage("Please enter a site.", true);
    return;
  }

  // Must contain a dot (basic domain validation)
  if (!input.includes(".")) {
    showMessage("Enter a valid domain like netflix.com", true);
    return;
  }

  chrome.storage.local.get(["blockedSites"], (result) => {
    const sites = result.blockedSites || DEFAULT_SITES;

    // Check for duplicates
    if (sites.includes(input)) {
      showMessage(`${input} is already in the list.`, true);
      return;
    }

    sites.push(input);

    chrome.storage.local.set({ blockedSites: sites }, () => {
      document.getElementById("siteInput").value = "";
      showMessage(`✅ ${input} added!`);
      renderList(sites);
    });
  });
});

// Allow pressing Enter to add
document.getElementById("siteInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("addBtn").click();
});

// Remove a site by index
function removeSite(index, sites) {
  const removed = sites[index];
  sites.splice(index, 1);

  chrome.storage.local.set({ blockedSites: sites }, () => {
    showMessage(`Removed ${removed}`);
    renderList(sites);
  });
}

// Load on page open
loadSites();