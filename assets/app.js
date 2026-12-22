const fa = document.documentElement.lang === "fa";
const base = fa ? "" : "../";
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
for (const box of document.querySelectorAll("[data-list]")) {
  const type = box.dataset.list;
  for (const x of CONTENT[type]) {
    const card = el("article", {className: "item"});
    const title = x.name || (fa ? x.fa : x.en);
    if (type === "videos") card.append(el("iframe", {src: `https://www.aparat.com/video/video/embed/videohash/${x.id}/vt/frame`, title, allowFullscreen: true, loading: "lazy"}));
    if (type === "gallery") card.append(el("img", {src: base + x.img, alt: title, loading: "lazy"}));
    card.append(el("h3", {textContent: title}));
    const text = x.text || (fa ? x.textFa : x.textEn);
    if (text) card.append(el("p", {textContent: text}));
    if (type === "links") card.append(x.url
      ? el("a", {href: x.url, target: "_blank", rel: "noopener", textContent: fa ? "ورود به کانال" : "Open channel"})
      : el("span", {textContent: fa ? "به‌زودی" : "Coming soon"}));
    box.append(card);
  }
  if (!box.children.length) box.append(el("p", {textContent: fa ? "به‌زودی اینجا پر می‌شود." : "Coming soon."}));
}

const intro = document.querySelector(".intro");
intro.onclick = () => intro.remove();
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const watcher = new IntersectionObserver(list => {
  for (const s of list) if (s.isIntersecting) links.forEach(a => a.classList.toggle("on", a.hash === "#" + s.target.id));
}, {rootMargin: "-40% 0px -55%"});
document.querySelectorAll("section").forEach(s => watcher.observe(s));
addEventListener("scroll", () => {
  document.getElementById("bar").style.width = 100 * scrollY / (document.body.scrollHeight - innerHeight) + "%";
});
const cv = document.getElementById("net"), g = cv.getContext("2d");
const dots = Array.from({length: 55}, () => [Math.random(), Math.random(), Math.random() - .5, Math.random() - .5]);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
function draw() {
  const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight;
  dots.forEach((d, i) => {
    d[0] = (d[0] + d[2] / 1500 + 1) % 1; d[1] = (d[1] + d[3] / 1500 + 1) % 1;
    g.fillStyle = "#6d28d9"; g.fillRect(d[0] * w, d[1] * h, 2, 2);
    for (const e of dots.slice(i + 1)) {
      const len = Math.hypot((d[0] - e[0]) * w, (d[1] - e[1]) * h);
      if (len < 130) { g.strokeStyle = `rgba(150,90,255,${1 - len / 130})`; g.beginPath(); g.moveTo(d[0] * w, d[1] * h); g.lineTo(e[0] * w, e[1] * h); g.stroke(); }
    }
  });
  if (!still) requestAnimationFrame(draw);
}
draw();

const reveal = new IntersectionObserver(list => list.forEach(s => s.isIntersecting && s.target.classList.add("show")), {rootMargin: "0px 0px -60px"});
document.documentElement.classList.add("js");
document.querySelectorAll("section").forEach(s => reveal.observe(s));
