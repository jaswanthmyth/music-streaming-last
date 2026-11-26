const signupForm = document.getElementById("signupForm");
const signupMessage = document.getElementById("message");
signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const plan = document.getElementById("plan").value;
  if (name.length < 3) { signupMessage.textContent = "Name must contain at least 3 characters."; return; }
  if (password.length < 6) { signupMessage.textContent = "Password must be at least 6 characters."; return; }
  if (password !== confirmPassword) { signupMessage.textContent = "Passwords do not match."; return; }
  if (!plan) { signupMessage.textContent = "Please select a plan."; return; }
  const users = getUsers();
  if (users.some(user => user.email.toLowerCase() === email) || email === "admin@example.com") {
    signupMessage.textContent = "This email is already registered."; return;
  }
  users.push({ id: Date.now(), name, email, passwordHash: await hashPassword(password), plan, role: "user", favorites: [], recentlyPlayed: [], customPlaylists: [] });
  saveUsers(users);
  alert("Account created successfully. Please log in.");
  window.location.href = "login.html";
});