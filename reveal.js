/* Animación de revelación: se usa en el juego (celulares) y en el proyector.
   Reveal.show({image,name,final:()=>({title,sub}),closeLabel,onClose}) */
(function () {
  var CSS = "" +
  "#rv{position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:14px;padding:18px 14px;box-sizing:border-box;text-align:center;color:#fff8ec;overflow-y:auto;background:radial-gradient(ellipse at 50% 30%,#2a5a43 0%,#0a1c14 72%)}" +
  "#rv *{box-sizing:border-box}" +
  "#rv .stage{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}" +
  "#rv .t1{font-size:clamp(26px,5.2vw,58px);font-weight:800;line-height:1.15;animation:rvIn .6s ease both}" +
  "#rv .t2{font-size:clamp(18px,3vw,32px);opacity:.9;animation:rvIn .6s .5s ease both}" +
  "#rv .cd{font-size:clamp(130px,34vw,320px);font-weight:900;line-height:1;color:#f4b942;text-shadow:0 0 50px #f4b942aa;animation:rvPop .9s ease both}" +
  "#rv .frame{position:relative;border-radius:18px;padding:6px;background:linear-gradient(135deg,#ffe9a8,#f4b942,#b87a12);box-shadow:0 0 70px #f4b942aa,0 20px 50px #000a;animation:rvReveal 1.5s cubic-bezier(.2,.9,.2,1) both}" +
  "#rv .frame img{display:block;max-width:min(86vw,560px);max-height:54vh;border-radius:13px}" +
  "#rv.compact .frame img{max-height:34vh}" +
  "@media(min-width:900px) and (min-height:600px){#rv.compact .frame img{max-height:38vh}}" +
  "#rv .nm{font-size:clamp(34px,7vw,88px);font-weight:900;color:#f4b942;min-height:1.1em;letter-spacing:.03em;text-shadow:0 4px 0 #6b4306}" +
  "#rv.compact .nm{font-size:clamp(28px,5vw,56px)}" +
  "#rv .win{width:min(94vw,720px);padding:16px 18px;border-radius:20px;background:#fff8ec;color:#2a1a08;box-shadow:0 12px 40px #000a;animation:rvSlide .7s cubic-bezier(.2,.9,.2,1) both}" +
  "#rv .win .wt{font-size:clamp(26px,5vw,52px);font-weight:900;color:#a8271d;line-height:1.1}" +
  "#rv .win .ws{margin-top:6px;font-size:clamp(17px,2.6vw,30px);font-weight:800}" +
  "#rv .win .wg{margin-top:4px;font-size:clamp(34px,5vw,56px);display:inline-block;animation:rvBounce 1s ease-in-out infinite}" +
  "#rv .win .wm{font-size:clamp(13px,1.6vw,18px);opacity:.75;font-weight:700;margin-top:4px}" +
  "#rv .flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:2002}" +
  "#rv .flash.go{animation:rvFlash 1s ease-out both}" +
  "#rv canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2001}" +
  "#rv .x{position:fixed;top:12px;right:12px;z-index:2003;border:2px solid #fff8ec88;background:#0008;color:#fff8ec;font:inherit;font-weight:800;border-radius:12px;padding:8px 14px;cursor:pointer;animation:rvIn .5s ease both}" +
  "@keyframes rvIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
  "@keyframes rvPop{0%{opacity:0;transform:scale(.4)}35%{opacity:1;transform:scale(1.15)}100%{opacity:.9;transform:scale(1)}}" +
  "@keyframes rvReveal{0%{opacity:0;transform:scale(.3) rotate(-8deg);filter:blur(18px) brightness(2)}60%{opacity:1;transform:scale(1.06) rotate(1deg);filter:blur(0) brightness(1.2)}100%{opacity:1;transform:none;filter:none}}" +
  "@keyframes rvFlash{0%{opacity:.95}100%{opacity:0}}" +
  "@keyframes rvSlide{from{opacity:0;transform:translateY(40px) scale(.92)}to{opacity:1;transform:none}}" +
  "@keyframes rvBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var parts = [], raf = 0;
  function burst(cv, n) {
    var W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext("2d");
    var cols = ["#d63a2f", "#f4b942", "#fff8ec", "#1d7a57", "#2b6fd6", "#ff8fb1"];
    for (var i = 0; i < n; i++) {
      parts.push({ x: W / 2 + (Math.random() - .5) * W * .5, y: H * .35, vx: (Math.random() - .5) * 14, vy: -6 - Math.random() * 11,
        r: Math.random() * 6, s: 6 + Math.random() * 8, c: cols[i % cols.length], life: 0 });
    }
    if (raf) return;
    (function f() {
      g.clearRect(0, 0, W, H);
      parts = parts.filter(function (p) { return p.life < 260 && p.y < H + 30; });
      parts.forEach(function (p) {
        p.life++; p.vy += .22; p.x += p.vx; p.y += p.vy; p.vx *= .995; p.r += .15;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
      });
      if (parts.length) raf = requestAnimationFrame(f); else { raf = 0; g.clearRect(0, 0, W, H); }
    })();
  }

  var timers = [], curHide = null;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function show(o) {
    if (document.getElementById("rv")) return;
    if (!document.getElementById("rv-css")) {
      var st = el("style"); st.id = "rv-css"; st.textContent = CSS; document.head.appendChild(st);
    }
    curHide = function () { hide(); };
    var pre = new Image(); if (o.image) pre.src = o.image;

    var ov = el("div"); ov.id = "rv"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-live", "polite");
    var main = el("div", "stage"), cv = el("canvas"), flash = el("div", "flash");
    ov.append(main, cv, flash);
    document.body.appendChild(ov);

    // 1) anuncio
    main.append(el("div", "t1", "¡Alguien armó el rompecabezas!"), el("div", "t2", "Y mi amigo secreto es…"));

    // 2) cuenta regresiva
    later(function () {
      var n = 3;
      (function tick() {
        main.textContent = "";
        if (n === 0) return reveal();
        main.appendChild(el("div", "cd", String(n)));
        n--; later(tick, 900);
      })();
    }, 2300);

    // 3) revelación
    function reveal() {
      main.textContent = "";
      flash.classList.add("go");
      burst(cv, 160);
      var frame = el("div", "frame"), im = el("img"); im.alt = "Mi amigo secreto"; im.src = o.image || "";
      frame.appendChild(im);
      var nm = el("div", "nm", "");
      main.append(frame, nm);
      var txt = o.name || "", i = 0;
      (function type() { if (i <= txt.length) { nm.textContent = txt.slice(0, i++); later(type, 90); } })();
      later(function () { burst(cv, 90); }, 1800);
      later(finalStep, 6200);
    }

    // 4) quién lo armó primero
    function finalStep() {
      var f = (typeof o.final === "function" ? o.final() : o.final) || {};
      ov.classList.add("compact");
      var w = el("div", "win");
      w.appendChild(el("div", "wt", f.title || ""));
      if (f.sub) w.appendChild(el("div", "ws", f.sub));
      w.appendChild(el("div", "wg", "🎁"));
      if (f.small) w.appendChild(el("div", "wm", f.small));
      main.appendChild(w);
      burst(cv, 140);
      later(function () { burst(cv, 80); }, 1600);
      var x = el("button", "x", o.closeLabel || "Cerrar"); x.type = "button";
      x.addEventListener("click", hide);
      ov.appendChild(x);
    }

    function hide() {
      timers.forEach(clearTimeout); timers = []; curHide = null;
      ov.remove();
      if (typeof o.onClose === "function") o.onClose();
    }
  }

  window.Reveal = { show: show, hide: function () { if (curHide) curHide(); } };
})();
