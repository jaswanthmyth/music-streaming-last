const DEFAULT_SONGS = [
  { id: 1, title: "Midnight Drive", artist: "Neon Waves", genre: "Pop", duration: "0:35", file: "songs/midnight-drive.mp3", mood: "Late night" },
  { id: 2, title: "Monsoon", artist: "Raag Fusion", genre: "Indie", duration: "0:44", file: "songs/monsoon.mp3", mood: "Chill" },
  { id: 3, title: "Skyline", artist: "Neon Waves", genre: "Pop", duration: "0:32", file: "songs/skyline.mp3", mood: "Feel good" }
];
const DEFAULT_PLAYLISTS = [
  { id: 1, name: "Top Hits", genre: "Pop", songIds: [1, 3] },
  { id: 2, name: "Chill Evenings", genre: "Indie", songIds: [2] }
];
function loadData(key, defaults) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) return saved;
  } catch {}
  localStorage.setItem(key, JSON.stringify(defaults));
  return defaults;
}
function saveData(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function loadSongs() { return loadData("songs", DEFAULT_SONGS); }