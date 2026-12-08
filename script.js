// ===== Настройки — редактирайте тук =====
const WEDDING = {
  title: "Сватбата на Вихра и Деян",
  start: "2027-08-29T16:00:00+03:00", // начало на ритуала (българско лятно време)
  end: "2027-08-29T23:59:00+03:00",
  location: "ул. Първа 11, с. Камен бряг, общ. Каварна, България",
};

// Линк към Google формата — сменете го тук и всички бутони ще водят към него
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeiLPvF--lqyvSu3D-iEVHVQV0p_aSxixlukpECg9oEIC7NcQ/viewform";
document.querySelectorAll("[data-form]").forEach((a) => { a.href = FORM_URL; });

document.documentElement.classList.remove("no-js");

// ----- Навигация: плътен фон след началния екран, меню на цял екран -----
const nav = document.getElementById("nav");
const toggle = document.getElementById("navToggle");
const menu = document.getElementById("menu");

const onScroll = () => nav.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.75);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Затвори менюто" : "Отвори менюто");
  menu.classList.toggle("is-open", open);
  menu.setAttribute("aria-hidden", String(!open));
  nav.classList.toggle("menu-open", open);
  document.body.style.overflow = open ? "hidden" : "";
}
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// ----- Обратно броене -----
const target = new Date(WEDDING.start).getTime();
const cd = {
  d: document.querySelector('[data-cd="d"]'),
  h: document.querySelector('[data-cd="h"]'),
  m: document.querySelector('[data-cd="m"]'),
};
function tick() {
  const diff = Math.max(0, target - Date.now());
  cd.d.textContent = Math.floor(diff / 864e5);
  cd.h.textContent = String(Math.floor((diff % 864e5) / 36e5)).padStart(2, "0");
  cd.m.textContent = String(Math.floor((diff % 36e5) / 6e4)).padStart(2, "0");
}
tick();
setInterval(tick, 30000);

// ----- Плавно появяване при скролване -----
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      io.unobserve(entry.target);
    }
  });
}, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ----- Добави в календара (.ics файл) -----
document.getElementById("addToCalendar").addEventListener("click", () => {
  const fmt = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding//BG", "BEGIN:VEVENT",
    `UID:${Date.now()}@wedding`,
    `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${fmt(WEDDING.start)}`,
    `DTEND:${fmt(WEDDING.end)}`,
    `SUMMARY:${WEDDING.title}`,
    `LOCATION:${WEDDING.location.replace(/,/g, "\\,")}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "svatba.ics" });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// ----- Ще дойдеш ли? -----
// И двата бутона отварят Google формата; след това показваме подходящо съобщение.
const choice = document.getElementById("rsvpChoice");
function answer(id) {
  choice.hidden = true;
  const box = document.getElementById(id);
  box.hidden = false;
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
document.getElementById("rsvpYes").addEventListener("click", () => answer("thanksYes"));
document.getElementById("rsvpNo").addEventListener("click", () => answer("thanksNo"));

// ----- Кумове: скриваме инициала, щом има снимка -----
document.querySelectorAll(".kum__photo").forEach((el) => {
  const m = el.style.getPropertyValue("--img").match(/url\(['"]?([^'")]+)/);
  if (!m) return;
  const img = new Image();
  img.onload = () => el.classList.add("has-img");
  img.src = m[1];
});
