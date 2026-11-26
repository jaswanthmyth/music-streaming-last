const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("message");
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const passwordHash = await hashPassword(password);
  const admin = { id: 1, name: "Admin", email: "admin@example.com", passwordHash: await hashPassword("admin123"), plan: "Premium", role: "admin" };
  const users = getUsers();
  const user = [admin, ...users].find(item => item.email.toLowerCase() === email && (item.passwordHash ? item.passwordHash === passwordHash : item.password === password));
  if (!user) { loginMessage.textContent = "Email or password is incorrect."; return; }
  if (!user.passwordHash && user.password) {
    user.passwordHash = passwordHash; delete user.password; saveUsers(users);
  }
  localStorage.setItem("loggedInUser", JSON.stringify({ id: user.id, name: user.name, email: user.email, plan: user.plan || "Free", role: user.role || "user" }));
  window.location.href = user.role === "admin" ? "admin.html" : "user.html";
});