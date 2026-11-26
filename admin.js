const loggedIn = getLoggedInUser();
if (!loggedIn || loggedIn.role !== "admin") {
  alert("Admin access only. Please log in.");
  window.location.href = "login.html";
}

let users = getUsers().map(user => ({
  ...user,
  role: user.role || "user",
  plan: user.plan || "Free"
}));
let songs = loadSongs();
let playlists = loadData("playlists", DEFAULT_PLAYLISTS);

function createUniqueId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function isValidAudioPath(file) {
  if (!file) return true;
  // Matches local paths or URLs ending in common audio formats, optionally followed by query/hash
  return /\.(mp3|wav|ogg|m4a|flac|aac)([?#].*)?$/i.test(file);
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value ?? "";
  row.appendChild(cell);
  return cell;
}

function addDeleteButton(cell, label, callback) {
  const button = document.createElement("button");
  button.className = "delete-btn";
  button.textContent = label;
  button.addEventListener("click", callback);
  cell.appendChild(button);
}

function render() {
  document.getElementById("totalUsers").textContent = users.length;
  document.getElementById("totalSongs").textContent = songs.length;
  document.getElementById("totalPlaylists").textContent = playlists.length;
  document.getElementById("totalArtists").textContent = new Set(
    songs.map(song => (song.artist || "").trim().toLowerCase()).filter(Boolean)
  ).size;

  const userBody = document.getElementById("userTableBody");
  userBody.innerHTML = "";
  users.forEach(user => {
    const row = document.createElement("tr");
    [user.id, user.name, user.email, user.plan, user.role].forEach(value => addCell(row, value));
    userBody.appendChild(row);
  });

  const songBody = document.getElementById("songTableBody");
  songBody.innerHTML = "";
  songs.forEach(song => {
    const row = document.createElement("tr");
    [song.title, song.artist, song.genre, song.duration, song.file || "—"].forEach(value => addCell(row, value));
    const cell = addCell(row, "");
    addDeleteButton(cell, "Delete", () => deleteSong(song.id));
    songBody.appendChild(row);
  });

  const playlistBody = document.getElementById("playlistTableBody");
  playlistBody.innerHTML = "";
  playlists.forEach(playlist => {
    const row = document.createElement("tr");
    [playlist.name, playlist.genre, (playlist.songIds || []).length].forEach(value => addCell(row, value));
    const cell = addCell(row, "");
    addDeleteButton(cell, "Delete", () => deletePlaylist(playlist.id));
    playlistBody.appendChild(row);
  });

  const select = document.getElementById("playlistSongs");
  select.innerHTML = "";
  songs.forEach(song => {
    const option = document.createElement("option");
    option.value = song.id;
    option.textContent = `${song.title} — ${song.artist}`;
    select.appendChild(option);
  });
}

function deleteSong(id) {
  if (!confirm("Delete this song? It will also be removed from playlists.")) return;
  songs = songs.filter(song => song.id !== id);
  playlists.forEach(playlist => {
    playlist.songIds = (playlist.songIds || []).filter(songId => songId !== id);
  });
  saveData("songs", songs);
  saveData("playlists", playlists);
  render();
}

function deletePlaylist(id) {
  if (!confirm("Delete this playlist?")) return;
  playlists = playlists.filter(item => item.id !== id);
  saveData("playlists", playlists);
  render();
}

document.getElementById("songForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("songTitle").value.trim();
  const artist = document.getElementById("songArtist").value.trim();
  const genre = document.getElementById("songGenre").value.trim();
  const duration = document.getElementById("songDuration").value.trim();
  const file = document.getElementById("songFile").value.trim();

  if (!title || !artist || !genre) return;
  if (!/^\d+:[0-5]\d$/.test(duration)) {
    alert("Duration must look like 3:30.");
    return;
  }
  if (!isValidAudioPath(file)) {
    alert("Audio path must be empty or end in .mp3, .wav, .ogg, .m4a, .flac, or .aac.");
    return;
  }

  songs.push({ id: createUniqueId(), title, artist, genre, duration, file });
  saveData("songs", songs);
  event.target.reset();
  render();
});

document.getElementById("playlistForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("playlistName").value.trim();
  const genre = document.getElementById("playlistGenre").value.trim();
  const songIds = Array.from(document.getElementById("playlistSongs").selectedOptions).map(option => Number(option.value));
  if (!name || !genre) return;

  playlists.push({ id: createUniqueId(), name, genre, songIds });
  saveData("playlists", playlists);
  event.target.reset();
  render();
});

render();