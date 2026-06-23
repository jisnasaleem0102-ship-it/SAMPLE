// Edit invitation content here. The page updates from this single object.
const INVITATION = {
  bride: "Jisna Saleem",
  groom: "Muhammed Bilal",
  shortBride: "Jisna",
  shortGroom: "Bilal",
  weddingDate: "2026-10-18T11:00:00+05:30",
  displayDate: "October 18, 2026",
  formalDate: "Sunday, October 18, 2026",
  numericDate: "18 · 10 · 2026",
  time: "11:00 AM",
  venue: "Eram International Convention and Exhibition Centre",
  mapUrl: "https://maps.app.goo.gl/7JgvixD8xfSchb228",
  message: "With gratitude to Allah (SWT), we invite you to celebrate our Nikah and seek your presence and heartfelt duas as we begin our journey together."
};

const $ = (selector) => document.querySelector(selector);
const setText = (selector, value) => {
  const el = $(selector);
  if (el) el.textContent = value;
};

function applyContent() {
  setText("#coverBride", INVITATION.shortBride);
  setText("#coverGroom", INVITATION.shortGroom);
  setText("#coverDate", INVITATION.numericDate);
  setText("#brideName", INVITATION.bride);
  setText("#groomName", INVITATION.groom);
  setText("#heroDate", INVITATION.displayDate);
  setText("#invitationMessage", INVITATION.message);
  setText("#venueDate", INVITATION.formalDate);
  setText("#venueTime", INVITATION.time);
  setText("#venueName", INVITATION.venue);
  $("#mapButton").href = INVITATION.mapUrl;
}

function openInvitation() {
  $("#cover").classList.add("opened");
  $("#invitation").classList.add("visible");
  $("#invitation").setAttribute("aria-hidden", "false");
  document.body.classList.remove("locked");
  window.setTimeout(() => $(".hero-copy")?.classList.add("in-view"), 500);
  tryMusic();
}

$("#openInvitation").addEventListener("click", openInvitation);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

function updateCountdown() {
  const diff = Math.max(0, new Date(INVITATION.weddingDate).getTime() - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const minutes = Math.floor((diff / 60000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  setText("#days", String(days).padStart(3, "0"));
  setText("#hours", String(hours).padStart(2, "0"));
  setText("#minutes", String(minutes).padStart(2, "0"));
  setText("#seconds", String(seconds).padStart(2, "0"));
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

const canvas = $("#scratchCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const scratchCard = $("#scratchCard");
let drawing = false;
let lastPoint = null;
let checked = 0;
let hasRevealed = false;

function paintScratchCover() {
  const rect = scratchCard.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * scale);
  canvas.height = Math.round(rect.height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
  gradient.addColorStop(0, "#8b6328");
  gradient.addColorStop(.45, "#ead38e");
  gradient.addColorStop(.7, "#ad7d31");
  gradient.addColorStop(1, "#684414");
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.globalAlpha = .15;
  for (let i = -rect.height; i < rect.width; i += 14) {
    ctx.fillStyle = i % 28 ? "#fff" : "#3b250b";
    ctx.fillRect(i, 0, 1, rect.height * 2);
    ctx.rotate(-0.35);
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.globalAlpha = 1;
}

function pointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  const touch = event.touches?.[0] || event;
  return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
}

function scratch(point) {
  const width = canvas.getBoundingClientRect().width;
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(34, width * .13);
  ctx.beginPath();
  if (lastPoint) ctx.moveTo(lastPoint.x, lastPoint.y);
  else ctx.moveTo(point.x, point.y);
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
  lastPoint = point;
  $("#scratchPrompt").style.opacity = "0";
  if (++checked % 9 === 0) checkScratchProgress();
}

function checkScratchProgress() {
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let clear = 0;
  for (let i = 3; i < pixels.length; i += 40) if (pixels[i] < 30) clear++;
  if (clear / (pixels.length / 40) > .36) revealDate();
}

function revealDate() {
  if (hasRevealed) return;
  hasRevealed = true;
  scratchCard.classList.add("revealed");
  $("#revealButton").style.visibility = "hidden";
  createPetals();
}

["pointerdown", "touchstart"].forEach((type) => canvas.addEventListener(type, (event) => {
  event.preventDefault();
  drawing = true;
  lastPoint = null;
  scratch(pointFromEvent(event));
}, { passive: false }));

["pointermove", "touchmove"].forEach((type) => canvas.addEventListener(type, (event) => {
  if (!drawing) return;
  event.preventDefault();
  scratch(pointFromEvent(event));
}, { passive: false }));

["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((type) => {
  window.addEventListener(type, () => { drawing = false; lastPoint = null; });
});

$("#revealButton").addEventListener("click", revealDate);
window.addEventListener("resize", () => { if (!hasRevealed) paintScratchCover(); });

function createPetals() {
  const layer = $("#petalLayer");
  for (let i = 0; i < 34; i++) {
    const petal = document.createElement("i");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--fall", `${3.5 + Math.random() * 3}s`);
    petal.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
    petal.style.setProperty("--spin", `${360 + Math.random() * 720}deg`);
    petal.style.animationDelay = `${Math.random() * 1.6}s`;
    petal.style.transform = `scale(${.55 + Math.random()})`;
    layer.appendChild(petal);
    window.setTimeout(() => petal.remove(), 8000);
  }
}

const music = $("#weddingMusic");
const soundToggle = $("#soundToggle");
let musicAvailable = false;

fetch("assets/wedding-music.mp3", { method: "HEAD" }).then((response) => {
  if (response.ok) {
    musicAvailable = true;
    soundToggle.hidden = false;
  }
}).catch(() => {});

async function tryMusic() {
  if (!musicAvailable) return;
  try {
    await music.play();
    soundToggle.classList.add("playing");
  } catch (_) {
    soundToggle.classList.remove("playing");
  }
}

soundToggle.addEventListener("click", async () => {
  if (music.paused) await tryMusic();
  else {
    music.pause();
    soundToggle.classList.remove("playing");
  }
});

applyContent();
paintScratchCover();
