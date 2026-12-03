// 12play v4 — 라이브러리 없음. v3 기반, 메가메뉴만 대메뉴별로 분리.
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hd = $(".hd");

  // 헤더 배경
  if (hd) {
    const hero = $(".hero, .sv");
    const solid = () => hd.classList.toggle("solid", !hero || scrollY > 60);
    solid();
    addEventListener("scroll", solid, { passive: true });
  }

  // 메가메뉴 — 호버한 대메뉴의 컬럼만 열린다
  const gnb = $(".gnb");
  const mega = $(".mega");
  const grid = $(".mega-grid");
  if (hd && gnb && mega && grid) {
    let t;
    const open = (i) => { clearTimeout(t); grid.dataset.active = i; hd.classList.add("mega-on"); };
    const shut = () => { t = setTimeout(() => hd.classList.remove("mega-on"), 160); };
    $$(".gnb > li").forEach((li, i) => {
      li.addEventListener("mouseenter", () => open(i));
      $$("a", li).forEach((a) => a.addEventListener("focus", () => open(i)));
    });
    gnb.addEventListener("mouseleave", shut);
    mega.addEventListener("mouseenter", () => clearTimeout(t));
    mega.addEventListener("mouseleave", shut);
    $$(".mega-col a").forEach((a) =>
      a.addEventListener("focus", () => open(a.closest(".mega-col").dataset.m)));
    addEventListener("keydown", (e) => e.key === "Escape" && hd.classList.remove("mega-on"));
  }

  // 모바일 패널
  const burger = $(".burger");
  if (burger) {
    const set = (on) => {
      document.body.classList.toggle("m-open", on);
      burger.setAttribute("aria-expanded", on);
    };
    burger.addEventListener("click", () => set(!document.body.classList.contains("m-open")));
    $$(".m-panel a").forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  }

  // 현재 메뉴 표시
  const here = location.pathname.split("/").pop() || "index.html";
  $$(".gnb > li").forEach((li, i) => {
    const cols = $$(`.mega-col[data-m="${i}"] a`);
    const hit = [...$$("a", li), ...cols].some((a) => a.getAttribute("href") === here);
    li.classList.toggle("on", hit);
  });

  // 등장
  const io = new IntersectionObserver(
    (es, o) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      o.unobserve(e.target);
    }),
    { rootMargin: "0px 0px -60px" }
  );
  $$(".up").forEach((el) => io.observe(el));

  // 히어로 인트로
  const intro = $(".hero");
  if (intro) requestAnimationFrame(() => intro.classList.add("in"));

  // 가로 스와이퍼
  $$(".swipe").forEach((root) => {
    const track = $(".swipe-track", root);
    const cur = $("[data-cur]", root);
    const tot = $("[data-tot]", root);
    const figs = $$("figure", track);
    if (!figs.length) return;
    const pad = (n) => String(n).padStart(2, "0");
    if (tot) tot.textContent = pad(figs.length);

    const step = () => figs[0].getBoundingClientRect().width + 14;
    const idx = () => Math.round(track.scrollLeft / step());
    const sync = () => cur && (cur.textContent = pad(Math.min(idx() + 1, figs.length)));
    sync();

    track.addEventListener("scroll", sync, { passive: true });
    $("[data-prev]", root)?.addEventListener("click", () =>
      track.scrollBy({ left: -step(), behavior: "smooth" }));
    $("[data-next]", root)?.addEventListener("click", () =>
      track.scrollBy({ left: step(), behavior: "smooth" }));
  });

  // 라이트박스
  const shots = $$(".masonry button");
  if (shots.length) {
    const lb = document.createElement("div");
    lb.className = "lb";
    lb.innerHTML =
      '<img alt=""><button class="x" aria-label="닫기">&times;</button>' +
      '<button class="p" aria-label="이전">&#8249;</button>' +
      '<button class="n" aria-label="다음">&#8250;</button><span class="c"></span>';
    document.body.append(lb);

    const pic = $("img", lb), c = $(".c", lb);
    const srcs = shots.map((b) => $("img", b).src);
    let i = 0;
    const show = (n) => {
      i = (n + srcs.length) % srcs.length;
      pic.src = srcs[i];
      c.textContent = `${i + 1} / ${srcs.length}`;
    };
    const close = () => { lb.classList.remove("on"); document.body.style.overflow = ""; };

    shots.forEach((b, n) => b.addEventListener("click", () => {
      show(n); lb.classList.add("on"); document.body.style.overflow = "hidden";
    }));
    $(".x", lb).addEventListener("click", close);
    $(".p", lb).addEventListener("click", () => show(i - 1));
    $(".n", lb).addEventListener("click", () => show(i + 1));
    lb.addEventListener("click", (e) => e.target === lb && close());
    addEventListener("keydown", (e) => {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
  }

  // 넓은 표 가로 스크롤
  $$(".acc table").forEach((t) => {
    if (t.parentElement.classList.contains("scroll-x")) return;
    const box = document.createElement("div");
    box.className = "scroll-x";
    t.replaceWith(box);
    box.append(t);
  });
});
