const chapters = [
  { title: "Chương 1: Khởi đầu", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/chuong-1.mp4" },
  { title: "Chương 2: Tiếp diễn", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/chuong-2.mp4" },
  { title: "Chương 3: Tên chương mới", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/aram.mp3" },
  { title: "Chương 4: Tuatn", src: "https://pub-1437511a3f66471e9107ba8140703469.r2.dev/vaic.mp3" }
];

const listEl = document.getElementById("story-list");
const audio = document.getElementById("audio");
const nowEl = document.getElementById("now-playing");
let currentIndex = 0;

function saveKey(index) {
  return "webtruyen_time_" + index;
}

function loadChapter(index, autoPlay = true) {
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

chapters.forEach((ch, idx) => {
  const row = document.createElement("div");
  row.className = "chapter";
  row.innerHTML = `<span>${ch.title}</span><button>Phát</button>`;
  row.querySelector("button").onclick = () => loadChapter(idx, true);
  listEl.appendChild(row);
});

audio.addEventListener("timeupdate", () => {
  if (!audio.paused && audio.currentTime > 0) {
    localStorage.setItem(saveKey(currentIndex), String(Math.floor(audio.currentTime)));
  }
});

audio.addEventListener("ended", () => {
  localStorage.removeItem(saveKey(currentIndex));
  nextChapter();
});

document.getElementById("prev-btn").onclick = prevChapter;
document.getElementById("next-btn").onclick = nextChapter;
document.getElementById("back-15").onclick = () => {
  audio.currentTime = Math.max(0, audio.currentTime - 15);
};
document.getElementById("fwd-15").onclick = () => {
  audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15);
};

document.querySelectorAll("[data-rate]").forEach((btn) => {
  btn.onclick = () => {
    audio.playbackRate = Number(btn.dataset.rate);
  };
});

let sleepTimeout = null;
let sleepInterval = null;
const sleepStatusEl = document.getElementById("sleep-status");

function clearSleepTimer() {
  if (sleepTimeout) {
    clearTimeout(sleepTimeout);
    sleepTimeout = null;
  }
  if (sleepInterval) {
    clearInterval(sleepInterval);
    sleepInterval = null;
  }
  if (sleepStatusEl) sleepStatusEl.textContent = "";
}

document.querySelectorAll("[data-sleep]").forEach((btn) => {
  btn.onclick = () => {
    const minutes = Number(btn.dataset.sleep);
    clearSleepTimer();
    if (minutes <= 0) return;

    const endTime = Date.now() + minutes * 60 * 1000;

    const updateStatus = () => {
      const remainSec = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      const m = Math.floor(remainSec / 60);
      const s = String(remainSec % 60).padStart(2, "0");
      if (sleepStatusEl) {
        sleepStatusEl.textContent = `Sẽ tự tắt sau: ${m}:${s}`;
      }
    };

    updateStatus();
    sleepInterval = setInterval(updateStatus, 1000);
    sleepTimeout = setTimeout(() => {
      audio.pause();
      clearSleepTimer();
      if (sleepStatusEl) sleepStatusEl.textContent = "Đã tự động tắt.";
    }, minutes * 60 * 1000);
  };
});


