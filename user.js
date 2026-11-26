const currentUser = getLoggedInUser();
if (!currentUser) { alert("Please log in first."); window.location.href = "login.html"; }
if (currentUser && currentUser.role === "admin") window.location.href = "admin.html";

let songs = loadSongs();
let playlists = loadData("playlists", DEFAULT_PLAYLISTS);
let users = getUsers();
let profile = users.find(user => user.id === currentUser.id);
if (!profile) { profile = { ...currentUser, favorites: [], recentlyPlayed: [], customPlaylists: [] }; users.push(profile); }
profile.favorites = profile.favorites || [];
profile.recentlyPlayed = profile.recentlyPlayed || [];
profile.customPlaylists = profile.customPlaylists || [];
function persistProfile() { users = getUsers(); const index = users.findIndex(user => user.id === currentUser.id); if (index >= 0) users[index] = profile; else users.push(profile); saveUsers(users); }
document.getElementById("welcomeName").textContent = currentUser.name.split(" ")[0];
document.getElementById("sideName").textContent = currentUser.name;
document.getElementById("avatarInitial").textContent = currentUser.name.charAt(0).toUpperCase();

const audio = document.getElementById("audioPlayer");
let queue = [], queueIndex = -1, shuffle = false, repeat = false;
const songGrid = document.getElementById("songGrid");
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char])); }
function songCard(song, showLike = true) {
  const liked = profile.favorites.includes(song.id);
  return `<article class="song-card"><div class="song-cover cover-${Math.abs(Number(song.id)) % 5}"><span>♫</span><button class="card-play" data-play="${song.id}" title="Play">▶</button></div><div class="song-card-info"><b>${escapeHTML(song.title)}</b><small>${escapeHTML(song.artist)} · ${escapeHTML(song.genre)}</small></div>${showLike ? `<button class="icon-btn like-btn ${liked ? "liked" : ""}" data-like="${song.id}" title="Toggle favorite">${liked ? "♥" : "♡"}</button>` : ""}</article>`;
}
function bindSongCards(container) {
  container.querySelectorAll("[data-play]").forEach(button => button.addEventListener("click", () => playSong(Number(button.dataset.play), songs)));
  container.querySelectorAll("[data-like]").forEach(button => button.addEventListener("click", () => toggleFavorite(Number(button.dataset.like))));
}
function renderSongs(filter = "") {
  const query = filter.toLowerCase();
  const matches = songs.filter(song => `${song.title} ${song.artist} ${song.genre}`.toLowerCase().includes(query));
  songGrid.innerHTML = matches.length ? matches.map(song => songCard(song)).join("") : `<p class="empty-state">No songs match your search yet.</p>`;
  bindSongCards(songGrid);
}
function toggleFavorite(id) {
  profile.favorites = profile.favorites.includes(id) ? profile.favorites.filter(item => item !== id) : [...profile.favorites, id];
  persistProfile(); renderSongs(document.getElementById("searchBox").value); renderFavorites(); renderRecent(); renderPlaylists(); updateCurrentLike();
}
function renderFavorites() {
  const list = songs.filter(song => profile.favorites.includes(song.id));
  document.getElementById("favoriteCount").textContent = list.length;
  const grid = document.getElementById("favoriteGrid");
  grid.innerHTML = list.length ? list.map(song => songCard(song)).join("") : `<p class="empty-state">Songs you like will show up here. Tap ♡ on any track.</p>`;
  bindSongCards(grid);
}
function renderRecent() {
  const list = profile.recentlyPlayed.map(id => songs.find(song => song.id === id)).filter(Boolean);
  const grid = document.getElementById("recentGrid");
  grid.innerHTML = list.length ? list.map(song => songCard(song, false)).join("") : `<p class="empty-state">Your listening history will appear here.</p>`;
  bindSongCards(grid);
}
function renderPlaylists() {
  const builtIn = playlists.map(item => ({ ...item, custom: false }));
  const custom = profile.customPlaylists.map(item => ({ ...item, custom: true }));
  const all = [...builtIn, ...custom];
  const grid = document.getElementById("playlistGrid");
  grid.innerHTML = all.length ? all.map((item, index) => `<article class="playlist-card"><div class="playlist-art art-${index % 4}">♫</div><div><b>${escapeHTML(item.name)}</b><small>${escapeHTML(item.genre || "Your mix")} · ${(item.songIds || []).length} tracks</small><button class="text-link playlist-play" data-playlist="${item.custom ? "c" : "d"}-${item.id}">Play playlist →</button></div></article>`).join("") : `<p class="empty-state">No playlists yet.</p>`;
  grid.querySelectorAll("[data-playlist]").forEach(button => button.addEventListener("click", () => {
    const [type, id] = button.dataset.playlist.split("-");
    const item = type === "c" ? profile.customPlaylists.find(p => p.id === Number(id)) : playlists.find(p => p.id === Number(id));
    if (item) playSong(item.songIds[0], item.songIds.map(songId => songs.find(song => song.id === songId)).filter(Boolean));
  }));
}
function formatTime(seconds) { if (!Number.isFinite(seconds)) return "0:00"; return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`; }
function playSong(id, list) {
  const valid = list.filter(song => song && song.file);
  queue = valid; queueIndex = queue.findIndex(song => song.id === id);
  if (queueIndex < 0) return;
  startCurrent();
}
function startCurrent() {
  const song = queue[queueIndex];
  if (!song) return;
  audio.src = song.file;
  document.getElementById("nowPlaying").textContent = song.title;
  document.getElementById("nowArtist").textContent = song.artist;
  document.getElementById("playPauseBtn").textContent = "Ⅱ";
  profile.recentlyPlayed = [song.id, ...profile.recentlyPlayed.filter(id => id !== song.id)].slice(0, 8);
  persistProfile(); renderRecent(); updateCurrentLike();
  audio.play().catch(() => { document.getElementById("playPauseBtn").textContent = "▶"; document.getElementById("nowArtist").textContent = "Audio file missing — add it to songs/"; });
}
function nextSong() {
  if (!queue.length) return;
  if (shuffle && queue.length > 1) { let next; do { next = Math.floor(Math.random() * queue.length); } while (next === queueIndex); queueIndex = next; }
  else if (queueIndex + 1 < queue.length) queueIndex++;
  else if (repeat) queueIndex = 0;
  else return;
  startCurrent();
}
function updateCurrentLike() {
  const song = queue[queueIndex];
  const button = document.getElementById("likeCurrent");
  button.textContent = song && profile.favorites.includes(song.id) ? "♥" : "♡";
  button.classList.toggle("liked", !!song && profile.favorites.includes(song.id));
}
document.getElementById("searchBox").addEventListener("input", event => renderSongs(event.target.value));
document.getElementById("playlistForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("newPlaylistName").value.trim();
  if (!name) return;
  profile.customPlaylists.push({ id: Date.now(), name, genre: "My playlist", songIds: [] });
  persistProfile(); event.target.reset(); renderPlaylists();
});
document.getElementById("playPauseBtn").addEventListener("click", () => { if (!audio.src) { if (songs.length) playSong(songs[0].id, songs); } else if (audio.paused) audio.play(); else audio.pause(); });
audio.addEventListener("play", () => document.getElementById("playPauseBtn").textContent = "Ⅱ");
audio.addEventListener("pause", () => document.getElementById("playPauseBtn").textContent = "▶");
document.getElementById("nextBtn").addEventListener("click", nextSong);
document.getElementById("prevBtn").addEventListener("click", () => { if (audio.currentTime > 3) audio.currentTime = 0; else if (queueIndex > 0) { queueIndex--; startCurrent(); } });
document.getElementById("shuffleBtn").addEventListener("click", event => { shuffle = !shuffle; event.currentTarget.classList.toggle("active-control", shuffle); });
document.getElementById("repeatBtn").addEventListener("click", event => { repeat = !repeat; event.currentTarget.classList.toggle("active-control", repeat); });
document.getElementById("likeCurrent").addEventListener("click", () => { if (queue[queueIndex]) toggleFavorite(queue[queueIndex].id); });
document.getElementById("volume").addEventListener("input", event => audio.volume = Number(event.target.value));
document.getElementById("progress").addEventListener("input", event => { if (audio.duration) audio.currentTime = audio.duration * Number(event.target.value) / 100; });
audio.addEventListener("timeupdate", () => {
  document.getElementById("currentTime").textContent = formatTime(audio.currentTime);
  document.getElementById("totalTime").textContent = formatTime(audio.duration);
  document.getElementById("progress").value = audio.duration ? audio.currentTime / audio.duration * 100 : 0;
});
audio.addEventListener("ended", nextSong);
renderSongs(); renderFavorites(); renderRecent(); renderPlaylists(); persistProfile();