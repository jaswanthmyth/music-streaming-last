// Frontend demo helper. Production apps must hash and verify passwords on a server.
async function hashPassword(password) {
  if (window.crypto && window.crypto.subtle) {
    const bytes = new TextEncoder().encode("wave-demo:" + password);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  // Fallback is for local demonstrations only, not secure password storage.
  let hash = 5381;
  for (let i = 0; i < password.length; i++) hash = ((hash << 5) + hash + password.charCodeAt(i)) >>> 0;
  return "fallback-" + hash.toString(16);
}
function getUsers() {
  try { return JSON.parse(localStorage.getItem("users") || "[]"); }
  catch { return []; }
}
function saveUsers(users) { localStorage.setItem("users", JSON.stringify(users)); }
function getLoggedInUser() {
  try { return JSON.parse(localStorage.getItem("loggedInUser") || "null"); }
  catch { return null; }
}
function logout() { localStorage.removeItem("loggedInUser"); window.location.href = "login.html"; }