const API = CONFIG.API_URL;

// Show message helper
function showMessage(text, isError = false) {
  const msg = document.getElementById("message");
  msg.textContent = text;
  msg.className = isError ? "error" : "";
}

// Tab switching
document.getElementById("loginTab").addEventListener("click", () => {
  document.getElementById("loginTab").classList.add("active");
  document.getElementById("registerTab").classList.remove("active");
  document.getElementById("loginForm").classList.add("active");
  document.getElementById("registerForm").classList.remove("active");
  showMessage("");
});

document.getElementById("registerTab").addEventListener("click", () => {
  document.getElementById("registerTab").classList.add("active");
  document.getElementById("loginTab").classList.remove("active");
  document.getElementById("registerForm").classList.add("active");
  document.getElementById("loginForm").classList.remove("active");
  showMessage("");
});

// Login
document.getElementById("loginBtn").addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    showMessage("Please fill all fields.", true);
    return;
  }

  const btn = document.getElementById("loginBtn");
  btn.disabled = true;
  btn.textContent = "Logging in...";

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message, true);
      return;
    }

    // Save token and user info to chrome storage
    chrome.storage.local.set({
      authToken: data.token,
      authUser: data.user
    }, () => {
      showMessage("Login successful! Redirecting...");
      setTimeout(() => { window.close(); }, 1000);
    });

  } catch (error) {
    showMessage("Cannot connect to server. Is it running?", true);
  } finally {
    btn.disabled = false;
    btn.textContent = "Login";
  }
});

// Register
document.getElementById("registerBtn").addEventListener("click", async () => {
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value.trim();

  if (!name || !email || !password) {
    showMessage("Please fill all fields.", true);
    return;
  }

  const btn = document.getElementById("registerBtn");
  btn.disabled = true;
  btn.textContent = "Creating account...";

  try {
    const res = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message, true);
      return;
    }

    showMessage("Account created! Please login.");

    // Switch to login tab
    setTimeout(() => {
      document.getElementById("loginTab").click();
    }, 1500);

  } catch (error) {
    showMessage("Cannot connect to server. Is it running?", true);
  } finally {
    btn.disabled = false;
    btn.textContent = "Create Account";
  }
});