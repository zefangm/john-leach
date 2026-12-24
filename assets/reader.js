const $ = selector => document.querySelector(selector);
const menu = $(".menu"), modal = $("dialog"), notes = $("#footnotes");
const links = [...document.querySelectorAll("nav .chapters a")];
const targets = links.map(link => document.getElementById(link.hash.slice(1)));
const article = $("article section");
const progress = $("#progress");

function update() {
  const boundary = $("header").offsetHeight + 64;
  let active = 0;
  targets.forEach((target, i) => {
    if (target.getBoundingClientRect().top <= boundary) active = i;
  });
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  if (bottom && !notes.open) active = links.length - 2;
  if (notes.open && (bottom || notes.getBoundingClientRect().top < innerHeight / 2)) active = links.length - 1;
  for (const group of document.querySelectorAll(".chapters")) {
    const current = group.querySelector("[aria-current]");
    const next = group.children[active];
    if (current === next) continue;
    current?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
  }
  const rect = article.getBoundingClientRect();
  const distance = Math.max(1, rect.height - innerHeight + boundary);
  progress.style.width = 100 * Math.max(0, Math.min(1, (boundary - rect.top) / distance)) + "%";
}
function revealNote() {
  const key = location.hash.slice(1);
  if (key === "footnotes" || /^fn\d+$/.test(key)) {
    notes.open = true;
    document.getElementById(key)?.scrollIntoView();
  }
  update();
}
document.addEventListener("click", e => {
  const a = e.target.closest("a");
  if (!menu.contains(e.target) || a) menu.open = false;
  if (e.target === modal) modal.close();
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (a.getAttribute("href") === "#footnotes") notes.open = true;
  if (!a.matches(".footnote-ref") || !modal.showModal) return;
  const source = document.getElementById(a.hash.slice(1));
  if (!source) return;
  e.preventDefault();
  $("#note").textContent = "Note " + a.textContent;
  $("#citation").innerHTML = source.innerHTML;
  $("#citation .footnote-back")?.remove();
  modal.showModal();
  modal.scrollTop = 0;
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
let size = 0;
$("#font").onclick = () => {
  size = (size + 1) % 3;
  document.documentElement.style.setProperty("--size", ["", "1.38rem", "1.55rem"][size]);
  update();
};
let openBeforePrint;
window.addEventListener("beforeprint", () => { openBeforePrint = notes.open; notes.open = true; });
window.addEventListener("afterprint", () => { notes.open = openBeforePrint; });
notes.addEventListener("toggle", update);
window.addEventListener("hashchange", revealNote);
window.addEventListener("scroll", update, {passive:true});
window.addEventListener("resize", update);
window.addEventListener("pageshow", update);
revealNote();
