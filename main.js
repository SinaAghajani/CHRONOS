const $ = (id) => document.getElementById(id);
const state = {
  timezone: "Asia/Tehran",
  format: "24",
  showSeconds: true,
  timerSound: true,
  stopwatchRunning: false,
  stopwatchStart: 0,
  stopwatchElapsed: 0,
  stopwatchFrame: null,
  timerRunning: false,
  timerEnd: 0,
  timerTotal: 0,
  timerInterval: null,
  tracks: [],
  trackIndex: -1,
};
const pad = (n) => String(n).padStart(2, "0");
const formatDuration = (ms) => {
  const t = Math.max(0, Math.floor(ms / 10));
  return `${pad(Math.floor(t / 360000))}:${pad(Math.floor(t / 6000) % 60)}:${pad(Math.floor(t / 100) % 60)}<span class="ms">.${pad(t % 100)}</span>`;
};
const zoneName = (z) =>
  z === "local" ? Intl.DateTimeFormat().resolvedOptions().timeZone : z;
let previousDigits = "";

function updateClock() {
  const now = new Date(),
    zone = zoneName(state.timezone);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: state.format === "12" ? "h12" : "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const h = parts.hour,
    m = parts.minute,
    s = parts.second;
  const digits = `${h}${m}${s}`;
  [
    ["hours", h],
    ["minutes", m],
    ["seconds", s],
  ].forEach(([id, value]) => {
    const el = $(id);
    if (el.textContent !== value) {
      el.textContent = value;
      el.classList.remove("flip");
      void el.offsetWidth;
      el.classList.add("flip");
    }
  });
  $("seconds").style.display = state.showSeconds ? "" : "none";
  document.querySelectorAll(".clock .colon")[1].style.display =
    state.showSeconds ? "" : "none";
  $("ampm").textContent =
    state.format === "12"
      ? parts.dayPeriod || (Number(h) >= 12 ? "PM" : "AM")
      : "";
  $("zoneLabel").textContent = zone.toUpperCase();
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const dp = Object.fromEntries(dateParts.map((p) => [p.type, p.value]));
  const dateForZone = new Date(`${dp.year}-${dp.month}-${dp.day}T12:00:00Z`);
  $("weekday").textContent = new Intl.DateTimeFormat("fa-IR", {
    timeZone: zone,
    weekday: "long",
  }).format(now);
  $("jalaliDate").textContent = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: zone,
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(now);
  $("gregorianDate").textContent = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "long",
    day: "numeric",
  })
    .format(now)
    .toUpperCase();
  const offset =
    new Intl.DateTimeFormat("en", {
      timeZone: zone,
      timeZoneName: "shortOffset",
    })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")?.value || "UTC";
  $("timezoneOffset").textContent = offset.replace("GMT", "UTC ");
  $("dayOfYear").textContent = String(
    Math.floor(
      (Date.UTC(+dp.year, +dp.month - 1, +dp.day) - Date.UTC(+dp.year, 0, 1)) /
        86400000,
    ) + 1,
  ).padStart(3, "0");
  document.querySelectorAll("[data-zone]").forEach((el) => {
    el.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: el.dataset.zone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).format(now);
  });
}
setInterval(updateClock, 250);
updateClock();

function renderStopwatch() {
  const elapsed =
    state.stopwatchElapsed +
    (state.stopwatchRunning ? performance.now() - state.stopwatchStart : 0);
  $("stopwatchDisplay").innerHTML = formatDuration(elapsed);
  if (state.stopwatchRunning)
    state.stopwatchFrame = requestAnimationFrame(renderStopwatch);
}
$("swStart").addEventListener("click", () => {
  state.stopwatchRunning = !state.stopwatchRunning;
  if (state.stopwatchRunning) {
    state.stopwatchStart = performance.now();
    $("swStart").textContent = "توقف";
    $("swStart").classList.add("danger");
    renderStopwatch();
  } else {
    state.stopwatchElapsed += performance.now() - state.stopwatchStart;
    $("swStart").textContent = "ادامه";
    cancelAnimationFrame(state.stopwatchFrame);
    renderStopwatch();
  }
});
$("swReset").addEventListener("click", () => {
  state.stopwatchRunning = false;
  state.stopwatchElapsed = 0;
  cancelAnimationFrame(state.stopwatchFrame);
  $("swStart").textContent = "شروع";
  $("laps").innerHTML =
    '<span class="empty-state">هنوز دوری ثبت نشده است</span>';
  renderStopwatch();
});
$("swLap").addEventListener("click", () => {
  const elapsed =
    state.stopwatchElapsed +
    (state.stopwatchRunning ? performance.now() - state.stopwatchStart : 0);
  if (!elapsed) return toast("ابتدا کرنومتر را شروع کن.");
  const row = document.createElement("div");
  row.className = "lap-row";
  row.innerHTML = `<span> LAP ${$("laps").querySelectorAll(".lap-row").length + 1}</span><b>${formatDuration(elapsed).replace(/<[^>]*>/g, "")}</b>`;
  if ($("laps").querySelector(".empty-state")) $("laps").innerHTML = "";
  $("laps").prepend(row);
});

function timerTick() {
  const remaining = Math.max(0, state.timerEnd - Date.now());
  const sec = Math.ceil(remaining / 1000),
    h = Math.floor(sec / 3600),
    m = Math.floor((sec % 3600) / 60),
    s = sec % 60;
  $("timerHint").textContent = `${pad(h)}:${pad(m)}:${pad(s)} باقی مانده`;
  $("timerProgress").style.width =
    `${state.timerTotal ? 100 * (1 - remaining / state.timerTotal) : 0}%`;
  if (remaining <= 0) {
    clearInterval(state.timerInterval);
    state.timerRunning = false;
    $("timerStart").textContent = "شروع تایمر";
    $("timerHint").textContent = "زمان به پایان رسید!";
    toast("⏰ زمان تایمر تمام شد!");
    if (state.timerSound) playBeep();
  }
}
$("timerStart").addEventListener("click", () => {
  if (state.timerRunning) {
    state.timerRemaining = Math.max(0, state.timerEnd - Date.now());
    clearInterval(state.timerInterval);
    state.timerRunning = false;
    $("timerStart").textContent = "ادامه تایمر";
    return;
  }
  if ($("timerStart").textContent === "ادامه تایمر") {
    state.timerEnd = Date.now() + (state.timerRemaining || 0);
    state.timerTotal = state.timerTotal || state.timerRemaining;
  } else {
    const h = Math.max(0, +$("timerHours").value || 0),
      m = Math.min(59, Math.max(0, +$("timerMinutes").value || 0)),
      s = Math.min(59, Math.max(0, +$("timerSeconds").value || 0));
    state.timerTotal = (h * 3600 + m * 60 + s) * 1000;
    if (!state.timerTotal) return toast("یک زمان معتبر وارد کن.");
    state.timerEnd = Date.now() + state.timerTotal;
  }
  state.timerRunning = true;
  $("timerStart").textContent = "توقف";
  state.timerInterval = setInterval(timerTick, 100);
  timerTick();
});
$("timerReset").addEventListener("click", () => {
  clearInterval(state.timerInterval);
  state.timerRunning = false;
  state.timerEnd = 0;
  state.timerTotal = 0;
  $("timerStart").textContent = "شروع تایمر";
  $("timerHint").textContent = "زمان دلخواه را وارد کن.";
  $("timerProgress").style.width = "0%";
});
function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.22, 0.44].forEach((t) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = 740;
      o.connect(g);
      g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.18);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.2);
    });
  } catch {}
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timeout);
  toast.timeout = setTimeout(() => el.classList.remove("show"), 2300);
}
$("fullscreenBtn").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement)
      await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    toast("تمام‌صفحه در این مرورگر پشتیبانی نمی‌شود.");
  }
});
$("settingsBtn").addEventListener("click", () => {
  $("settingsModal").classList.add("open");
  $("settingsModal").setAttribute("aria-hidden", "false");
});
$("closeSettings").addEventListener("click", closeSettings);
$("settingsModal").addEventListener("click", (e) => {
  if (e.target === $("settingsModal")) closeSettings();
});
function closeSettings() {
  $("settingsModal").classList.remove("open");
  $("settingsModal").setAttribute("aria-hidden", "true");
}
const themes = {
  cyan: ["#35d8ff", "53,216,255"],
  purple: ["#a78bfa", "167,139,250"],
  red: ["#ff5577", "255,85,119"],
  green: ["#48e0a4", "72,224,164"],
};
function setTheme(name) {
  const [hex, rgb] = themes[name] || themes.cyan;
  document.documentElement.style.setProperty("--accent", hex);
  document.documentElement.style.setProperty("--accent-rgb", rgb);
  document
    .querySelectorAll(".theme-dot")
    .forEach((b) =>
      b.classList.toggle("active", b.dataset.themeChoice === name),
    );
  document.body.dataset.theme = name;
  localStorage.setItem("chronos-theme", name);
}
document
  .querySelectorAll("[data-theme-choice]")
  .forEach((b) =>
    b.addEventListener("click", () => setTheme(b.dataset.themeChoice)),
  );
$("saveSettings").addEventListener("click", () => {
  state.format = $("hourFormat").value;
  state.timezone = $("mainTimezone").value;
  state.showSeconds = $("showSeconds").checked;
  state.timerSound = $("timerSound").checked;
  localStorage.setItem(
    "chronos-settings",
    JSON.stringify({
      format: state.format,
      timezone: state.timezone,
      showSeconds: state.showSeconds,
      timerSound: state.timerSound,
    }),
  );
  updateClock();
  closeSettings();
  toast("تنظیمات ذخیره شد.");
});
try {
  const saved = JSON.parse(localStorage.getItem("chronos-settings") || "null");
  if (saved) {
    Object.assign(state, saved);
    $("hourFormat").value = state.format;
    $("mainTimezone").value = state.timezone;
    $("showSeconds").checked = state.showSeconds;
    $("timerSound").checked = state.timerSound;
  }
} catch {}
setTheme(localStorage.getItem("chronos-theme") || "cyan");

const audio = $("audio");
function renderPlaylist() {
  const list = $("playlist");
  list.innerHTML = "";
  if (!state.tracks.length) {
    list.innerHTML = '<span class="empty-state">لیست پخش خالی است</span>';
    return;
  }
  state.tracks.forEach((track, i) => {
    const b = document.createElement("button");
    b.className = "track-item" + (i === state.trackIndex ? " active" : "");
    b.textContent = `${i + 1}. ${track.name}`;
    b.title = track.name;
    b.addEventListener("click", () => loadTrack(i, true));
    list.append(b);
  });
}
function loadTrack(index, autoplay = false) {
  if (index < 0 || index >= state.tracks.length) return;
  state.trackIndex = index;
  audio.src = state.tracks[index].url;
  $("trackName").textContent = state.tracks[index].name;
  $("trackInfo").textContent =
    `TRACK ${pad(index + 1)} / ${pad(state.tracks.length)}`;
  renderPlaylist();
  if (autoplay)
    audio.play().catch(() => toast("برای پخش، یک‌بار دکمه پخش را بزن."));
}
$("audioFiles").addEventListener("change", (e) => {
  [...e.target.files].forEach((file) =>
    state.tracks.push({ name: file.name, url: URL.createObjectURL(file) }),
  );
  if (state.trackIndex < 0 && state.tracks.length) loadTrack(0);
  renderPlaylist();
  toast(`${e.target.files.length} فایل اضافه شد.`);
  e.target.value = "";
});
$("playTrack").addEventListener("click", () => {
  if (!state.tracks.length) return toast("ابتدا یک فایل صوتی اضافه کن.");
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
});
audio.addEventListener("play", () => {
  $("playTrack").textContent = "Ⅱ";
  $("musicPanel")?.classList.add("playing");
  document.querySelector(".music-panel").classList.add("playing");
});
audio.addEventListener("pause", () => {
  $("playTrack").textContent = "▶";
  document.querySelector(".music-panel").classList.remove("playing");
});
$("prevTrack").addEventListener("click", () =>
  loadTrack(
    (state.trackIndex - 1 + state.tracks.length) % state.tracks.length,
    true,
  ),
);
$("nextTrack").addEventListener("click", () =>
  loadTrack((state.trackIndex + 1) % state.tracks.length, true),
);
audio.addEventListener("ended", () => {
  if (state.trackIndex < state.tracks.length - 1)
    loadTrack(state.trackIndex + 1, true);
  else {
    $("playTrack").textContent = "▶";
    document.querySelector(".music-panel").classList.remove("playing");
  }
});
audio.addEventListener("loadedmetadata", () => {
  $("duration").textContent = clockFormat(audio.duration);
  $("seekBar").max = audio.duration || 100;
});
audio.addEventListener("timeupdate", () => {
  $("currentTime").textContent = clockFormat(audio.currentTime);
  $("seekBar").value = audio.currentTime || 0;
});
$("seekBar").addEventListener("input", (e) => {
  audio.currentTime = +e.target.value;
});
$("volume").addEventListener("input", (e) => (audio.volume = +e.target.value));
audio.volume = 0.8;
function clockFormat(sec) {
  if (!Number.isFinite(sec)) return "00:00";
  return `${pad(Math.floor(sec / 60))}:${pad(Math.floor(sec % 60))}`;
}
