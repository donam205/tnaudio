// Giữ lại 4 chương cũ trên R2 (nếu không cần nữa thì xóa 4 dòng trong ngoặc vuông đi)
const baseChapters = [
  { title: "Chương 1: Khởi đầu", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/chuong-1.mp4" },
  { title: "Chương 2: Tiếp diễn", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/chuong-2.mp4" },
  { title: "Chương 3: Tên chương mới", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/aram.mp3" },
  { title: "Chương 4: Tuatn", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/vaic.mp3" }
];

let chapters = [...baseChapters];

const listEl = document.getElementById("story-list");
const audio = document.getElementById("audio");
const nowEl = document.getElementById("now-playing");
let currentIndex = 0;

function saveKey(index) {
  return "webtruyen_time_" + index;
}

function loadChapter(index, autoPlay = true) {
  if (!chapters[index]) return;
  currentIndex = index;
  const ch = chapters[index];
  audio.src = ch.src;
  nowEl.textContent = "Đang phát: " + ch.title;

  const applySavedTime = () => {
    const saved = Number(localStorage.getItem(saveKey(index)) || 0);
    if (saved > 0 && saved < audio.duration - 2) {
      audio.currentTime = saved;
    }
    audio.removeEventListener("loadedmetadata", applySavedTime);
  };
  audio.addEventListener("loadedmetadata", applySavedTime);

  if (autoPlay) audio.play().catch(() => {});

  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: ch.title,
      artist: "Web Truyện Audio"
    });
    navigator.mediaSession.setActionHandler("play", () => audio.play());
    navigator.mediaSession.setActionHandler("pause", () => audio.pause());
    navigator.mediaSession.setActionHandler("seekbackward", () => {
      audio.currentTime = Math.max(0, audio.currentTime - 15);
    });
    navigator.mediaSession.setActionHandler("seekforward", () => {
      audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15);
    });
    navigator.mediaSession.setActionHandler("previoustrack", prevChapter);
    navigator.mediaSession.setActionHandler("nexttrack", nextChapter);
  }
}

function prevChapter() {
  if (currentIndex > 0) loadChapter(currentIndex - 1, true);
}

function nextChapter() {
  if (currentIndex < chapters.length - 1) loadChapter(currentIndex + 1, true);
}

function renderList() {
  listEl.innerHTML = "";
  chapters.forEach((ch, idx) => {
    const row = document.createElement("div");
    row.className = "chapter";
    row.innerHTML = `<span>${ch.title}</span><button>Phát</button>`;
    row.querySelector("button").onclick = () => loadChapter(idx, true);
    listEl.appendChild(row);
  });
}

audio.addEventListener("timeupdate", () => {
  if (audio.currentTime > 0) {
    localStorage.setItem(saveKey(currentIndex), audio.currentTime);
  }
});

audio.addEventListener("ended", () => {
  localStorage.removeItem(saveKey(currentIndex));
  nextChapter();
});

async function init() {
  try {
    const res = await fetch("https://api.github.com/repos/donam205/tnaudio/contents/");
    const files = await res.json();

    if (Array.isArray(files)) {
      const githubMP3s = files
        .filter(f => f.type === "file" && f.name.toLowerCase().endsWith(".mp3"))
        .map(f => ({
          title: f.name.replace(/\.mp3$/i, ""),
          src: encodeURIComponent(f.name)
        }));
      chapters = [...baseChapters, ...githubMP3s];
    }
  } catch (e) {
    console.error("Không tải được danh sách MP3 từ GitHub:", e);
  }

  renderList();
  if (chapters.length > 0) loadChapter(0, false);
}

init();
