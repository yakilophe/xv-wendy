/* ==========================================================
   CONFIGURACIÓN — edita SOLO esta parte
   ========================================================== */
const CONFIG = {
  // Fecha del evento (AAAA-MM-DD)
  fecha: "2026-12-19",
  // Hora principal del evento (formato 24 h "HH:MM", ej. "17:00"). Vacío = no se muestra hora.
  hora: "",

  horaMisa: "",        // ej. "5:00 PM"
  horaRecepcion: "",   // ej. "8:00 PM"

  // Código de vestimenta
  vestimenta: "Te invitamos a vestir de gala: formal.",
  // Colores sugeridos (círculos). Vacío [] = no se muestran. Ej: ["#dff0e6", "#d9c9b8", "#cfe0f7", "#e3f6d3", "#f7f3c4"]
  coloresVestimenta: [],

  // Itinerario. Vacío [] = se muestra "Próximamente".
  // Ejemplo:
  // itinerario: [
  //   { hora: "5:00 PM", texto: "Misa de acción de gracias" },
  //   { hora: "8:00 PM", texto: "Recepción" },
  //   { hora: "9:00 PM", texto: "Vals" },
  //   { hora: "10:00 PM", texto: "Cena" },
  //   { hora: "11:00 PM", texto: "¡A bailar!" },
  // ],
  itinerario: [],

  // Confirmación por WhatsApp (número con lada, solo dígitos, ej. "524491234567").
  // Vacío = no se muestra.
  whatsapp: "524651032418",
  rsvpTexto: "Por favor confirma tu asistencia antes del evento.",
};

/* ==========================================================
   (No necesitas editar nada debajo de esta línea)
   ========================================================== */
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const $ = (s) => document.querySelector(s);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const fecha = CONFIG.fecha ? new Date(`${CONFIG.fecha}T${CONFIG.hora || "00:00"}`) : null;
const fechaValida = !!fecha && !isNaN(fecha);

function horaTexto(d) {
  let h = d.getHours();
  const m = d.getMinutes();
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}

/* ---------- Textos ---------- */
const datos = {
  vestimentaTexto: CONFIG.vestimenta,
  rsvpTexto: CONFIG.rsvpTexto,
  horaMisaMay: CONFIG.horaMisa,
  horaRecepcionMay: CONFIG.horaRecepcion,
};
if (fechaValida) {
  const dia = DIAS[fecha.getDay()].toUpperCase();
  Object.assign(datos, {
    fechaCorta: `${fecha.getDate()} ${cap(MESES[fecha.getMonth()])} ${fecha.getFullYear()}`,
    diaSemanaMay: dia,
    mesMay: MESES[fecha.getMonth()].toUpperCase(),
    dia: String(fecha.getDate()),
    anio: String(fecha.getFullYear()),
    diaHora: CONFIG.hora ? `${dia}, ${horaTexto(fecha)}` : dia,
  });
}
document.querySelectorAll("[data-fill]").forEach((el) => {
  const v = datos[el.dataset.fill];
  if (v) el.textContent = v;
});

/* ---------- Calendario ---------- */
if (fechaValida) {
  $("#calendar").hidden = false;
  const y = fecha.getFullYear(), mo = fecha.getMonth();
  const heart = `<svg viewBox="0 0 60 54" aria-hidden="true"><path d="M30 50 C 10 36, 2 24, 6 13 C 10 3, 24 2, 30 13 C 36 2, 50 3, 54 13 C 58 24, 50 36, 30 50 Z" fill="none" stroke="#c97d93" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
  let html = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"].map((d) => `<span class="dow">${d}</span>`).join("");
  const first = new Date(y, mo, 1).getDay();
  const total = new Date(y, mo + 1, 0).getDate();
  for (let i = 0; i < first; i++) html += "<span></span>";
  for (let d = 1; d <= total; d++) {
    const hl = d === fecha.getDate();
    html += `<span class="d${hl ? " hl" : ""}">${d}${hl ? heart : ""}</span>`;
  }
  $("#calGrid").innerHTML = html;
}

/* ---------- Cuenta regresiva ---------- */
if (fechaValida) {
  $("#countdownBlock").hidden = false;
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let diff = Math.max(0, fecha - new Date());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    $("#cdD").textContent = d;
    $("#cdH").textContent = pad(h);
    $("#cdM").textContent = pad(m);
    $("#cdS").textContent = pad(s);
  };
  tick();
  setInterval(tick, 1000);

  // Botón "Agregar a mi calendario" (Google Calendar)
  const ymd = (dt) => `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, "0")}${String(dt.getDate()).padStart(2, "0")}`;
  const iso = (dt) => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const dates = CONFIG.hora
    ? `${iso(fecha)}/${iso(new Date(fecha.getTime() + 6 * 36e5))}`
    : `${ymd(fecha)}/${ymd(new Date(fecha.getTime() + 864e5))}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "XV Años de Wendy",
    dates,
    details: "¡Te espero para celebrar mis XV años!",
    location: "La Quinta Jardín de Eventos, Calle Francisco Villa No. 3, Pabellón de Arteaga, Ags.",
  });
  $("#calendarBtn").href = `https://calendar.google.com/calendar/render?${params}`;
}

/* ---------- Vestimenta ---------- */
$("#swatches").innerHTML = CONFIG.coloresVestimenta.map((c) => `<span style="background:${c}"></span>`).join("");

/* ---------- Itinerario ---------- */
const tl = $("#timeline");
if (CONFIG.itinerario.length) {
  tl.innerHTML = CONFIG.itinerario
    .map((i) => `<div class="t-item"><div class="t-time">${i.hora}</div><div class="t-text">${i.texto}</div></div>`)
    .join("");
} else {
  tl.classList.add("empty");
  tl.innerHTML = `<div class="soon"><span class="hourglass">⏳</span><p class="soon-title">PRÓXIMAMENTE</p><p>Muy pronto compartiré contigo cada momento de esta noche mágica.</p></div>`;
}

/* ---------- Confirmación ---------- */
if (CONFIG.whatsapp) {
  $("#rsvpBlock").hidden = false;
  const txt = encodeURIComponent("¡Hola! Confirmo mi asistencia a los XV años de Wendy 🌸");
  $("#rsvpBtn").href = `https://wa.me/${CONFIG.whatsapp}?text=${txt}`;
}

/* ==========================================================
   Fondo: jardín de flores pintado
   ========================================================== */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const canvas = $("#garden");
function paintGarden() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = Math.max(window.innerHeight, document.documentElement.clientHeight, screen.height || 0);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rnd = mulberry32(15);
  const hasFilter = typeof ctx.filter === "string";
  if (!hasFilter) Object.defineProperty(ctx, "filter", { value: "none", writable: true });
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const hexA = (hex, a) => {
    if (hex.startsWith("rgba(")) return hex + a + ")";
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const blob = (x, y, r, color, a) => {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, hexA(color, a));
    rg.addColorStop(0.7, hexA(color, a * 0.7));
    rg.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  const flower = (x, y, r, color, a) => {
    ctx.fillStyle = hexA(color, a);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + rnd();
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * r * 0.6, y + Math.sin(ang) * r * 0.6, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = `rgba(255,240,200,${a})`;
    ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, Math.PI * 2); ctx.fill();
  };

  // Cielo / luz dorada
  let g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#efd0d6");
  g.addColorStop(0.4, "#f8ead6");
  g.addColorStop(0.7, "#f3e1d4");
  g.addColorStop(1, "#efcfd8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Troncos lejanos
  ctx.filter = "blur(6px)";
  [0.06, 0.16, 0.3, 0.72, 0.86, 0.95].forEach((x, i) => {
    const tx = x * w, tw = 10 + rnd() * 22;
    const tg = ctx.createLinearGradient(tx, 0, tx + tw, 0);
    tg.addColorStop(0, "rgba(140,110,95,.10)");
    tg.addColorStop(0.5, "rgba(120,95,80,.22)");
    tg.addColorStop(1, "rgba(140,110,95,.08)");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(tx, h * 0.15);
    ctx.bezierCurveTo(tx + (i % 2 ? 14 : -14), h * 0.5, tx, h * 0.7, tx - 6, h);
    ctx.lineTo(tx + tw + 6, h);
    ctx.bezierCurveTo(tx + tw, h * 0.7, tx + tw + (i % 2 ? 14 : -14), h * 0.5, tx + tw, h * 0.15);
    ctx.fill();
  });

  // Camino iluminado
  ctx.filter = "blur(20px)";
  ctx.fillStyle = "rgba(255, 246, 228, .8)";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.9, w * 0.35, h * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sol
  ctx.filter = "none";
  g = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, Math.max(w, h) * 0.55);
  g.addColorStop(0, "rgba(255, 250, 228, .95)");
  g.addColorStop(0.35, "rgba(255, 241, 210, .45)");
  g.addColorStop(1, "rgba(255, 240, 220, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const pinks = ["#f2a5ba", "#f7c3d0", "#fbdde4", "#fff3f5", "#e7cdef", "#d1b7ea", "#f9cbb7", "#f4b5c7", "#eb93ad"];
  const greens = ["rgba(150,180,130,", "rgba(120,155,110,", "rgba(180,200,150,"];
  // Posición con preferencia por los bordes (marco de flores)
  const edgePoint = () => {
    const r = rnd();
    if (r < 0.36) return [rnd() * w, Math.pow(rnd(), 1.6) * h * 0.38];
    if (r < 0.62) return [Math.pow(rnd(), 1.7) * w * 0.3, rnd() * h];
    if (r < 0.88) return [w - Math.pow(rnd(), 1.7) * w * 0.3, rnd() * h];
    return [rnd() * w, h - Math.pow(rnd(), 1.6) * h * 0.22];
  };

  const scale = Math.max(0.7, Math.min(1.4, (w * h) / (390 * 844)));
  ctx.filter = "blur(10px)";
  for (let i = 0; i < 260 * scale; i++) {
    const [x, y] = edgePoint();
    if (rnd() < 0.22) blob(x, y, 20 + rnd() * 40, pick(greens), 0.35);
    else blob(x, y, 14 + rnd() * 36, pick(pinks), 0.45 + rnd() * 0.3);
  }
  ctx.filter = "blur(3px)";
  for (let i = 0; i < 650 * scale; i++) {
    const [x, y] = edgePoint();
    if (rnd() < 0.18) blob(x, y, 6 + rnd() * 12, pick(greens), 0.45);
    else blob(x, y, 4 + rnd() * 12, pick(pinks), 0.55 + rnd() * 0.35);
  }
  ctx.filter = "none";
  for (let i = 0; i < 520 * scale; i++) {
    const [x, y] = edgePoint();
    flower(x, y, 2 + rnd() * 5, pick(pinks), 0.7 + rnd() * 0.3);
  }
  // Rayos de luz y destellos
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 5; i++) {
    const x = w * (0.25 + rnd() * 0.5);
    const lg = ctx.createLinearGradient(x, 0, x + w * 0.1, h);
    lg.addColorStop(0, "rgba(255,240,210,.10)");
    lg.addColorStop(1, "rgba(255,240,210,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(x - 10, 0); ctx.lineTo(x + 30, 0);
    ctx.lineTo(x + w * 0.25, h); ctx.lineTo(x + w * 0.05, h);
    ctx.fill();
  }
  for (let i = 0; i < 70; i++) blob(rnd() * w, rnd() * h, 4 + rnd() * 8, "#fff6d8", 0.5);
  ctx.globalCompositeOperation = "source-over";
}
paintGarden();
let lastW = window.innerWidth, lastH = window.innerHeight, resizeT;
window.addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    if (Math.abs(window.innerWidth - lastW) > 40 || Math.abs(window.innerHeight - lastH) > 150) {
      lastW = window.innerWidth; lastH = window.innerHeight;
      paintGarden();
    }
  }, 250);
});

/* ---------- Pétalos ---------- */
const petalsBox = $("#petals");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function petal() {
  if (document.hidden) return;
  const p = document.createElement("span");
  const r = Math.random();
  p.className = "petal" + (r < 0.2 ? " lav" : r < 0.35 ? " peach" : "");
  const size = 8 + Math.random() * 10;
  p.style.width = size + "px";
  p.style.height = size * 0.85 + "px";
  p.style.left = Math.random() * 100 + "vw";
  p.style.setProperty("--sway", 20 + Math.random() * 60 + "px");
  const dur = 10 + Math.random() * 8;
  p.style.animationDuration = dur + "s";
  petalsBox.appendChild(p);
  setTimeout(() => p.remove(), dur * 1000);
}
if (!reduce) setInterval(petal, 1500);

/* ---------- Música ---------- */
const song = $("#song");
const fab = $("#musicBtn");
const cdBtn = $("#cdBtn");
const playBtn = $("#playBtn");
const toast = (msg) => {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 3200);
};
const fmtT = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
function setPlaying(on) {
  cdBtn.classList.toggle("playing", on);
  fab.querySelector(".cd").classList.toggle("playing", on);
  playBtn.textContent = on ? "❚❚" : "▶";
}
function play() {
  song.volume = 0.75;
  return song.play().then(
    () => setPlaying(true),
    () => {
      setPlaying(false);
      if (song.error) toast("Falta el archivo musica/cancion.mp3");
    }
  );
}
function toggle() {
  if (song.paused) play();
  else { song.pause(); setPlaying(false); }
}
[fab, cdBtn, playBtn].forEach((b) => b.addEventListener("click", toggle));
$("#prevBtn").addEventListener("click", () => { song.currentTime = 0; });
$("#nextBtn").addEventListener("click", () => { if (isFinite(song.duration)) song.currentTime = Math.min(song.duration - 1, song.currentTime + 15); });
song.addEventListener("loadedmetadata", () => { $("#tDur").textContent = fmtT(song.duration); });
song.addEventListener("timeupdate", () => {
  const p = song.duration ? (song.currentTime / song.duration) * 100 : 0;
  $("#tCur").textContent = fmtT(song.currentTime);
  $("#barFill").style.width = p + "%";
  $("#barDot").style.left = p + "%";
});

/* ---------- Navegación entre páginas ---------- */
const views = { inicio: "#view-home", detalles: "#view-detalles", familia: "#view-familia" };
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }),
  { threshold: 0.12 }
);
function showView() {
  const key = location.hash.replace("#", "") || "inicio";
  const target = views[key] || views.inicio;
  Object.values(views).forEach((sel) => { $(sel).hidden = sel !== target; });
  window.scrollTo(0, 0);
  $(target).querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
}
window.addEventListener("hashchange", showView);

/* ---------- Abrir sobre ---------- */
const envelope = $("#envelope");
let opened = false;
function openInvitation() {
  if (opened) return;
  opened = true;
  envelope.classList.add("open");
  play();
  for (let i = 0; i < 24; i++) setTimeout(petal, i * 70);
  setTimeout(() => {
    $("#intro").classList.add("gone");
    document.body.classList.remove("locked");
    const app = $("#app");
    app.classList.add("show");
    app.removeAttribute("aria-hidden");
    fab.hidden = false;
    showView();
  }, 2300);
}
$("#sealBtn").addEventListener("click", openInvitation);
envelope.addEventListener("click", openInvitation);
