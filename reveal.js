/* Piezas compartidas: foquitos, música y animación de la revelación */
(function () {
  "use strict";
  var COLORS = ["#ff4458", "#ffc531", "#2fd48b", "#4aa8ff", "#ff8a3c", "#e86bff"];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function colorOf(id) { var h = 0; id = String(id); for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return COLORS[h % COLORS.length]; }
  function bulb(color, on) { var b = el("span", "bulb" + (on ? " on" : "")); b.style.setProperty("--c", color); return b; }
  function strand(box, n, on) { box.textContent = ""; for (var i = 0; i < n; i++) { var s = el("span"); s.appendChild(bulb(COLORS[i % COLORS.length], on)); box.appendChild(s); } }
  function snow(box, n) { for (var i = 0; i < n; i++) { var f = el("i"); f.style.cssText = "left:" + Math.random() * 100 + "%;--s:" + (3 + Math.random() * 5) + "px;--d:" + (9 + Math.random() * 10) + "s;--dl:-" + Math.random() * 14 + "s;--x:" + (Math.random() - .5) * 120 + "px"; box.appendChild(f); } }
  window.Fiesta = { colorOf: colorOf, bulb: bulb, strand: strand, snow: snow };

  /* ---------- música: "Jingle Bells" (1857, dominio público) con campanas sintetizadas ---------- */
  var ctx = null, bus = null, AC = window.AudioContext || window.webkitAudioContext;
  function unlock() {
    if (!AC) return;
    try { if (!ctx) ctx = new AC(); if (ctx.state !== "running") ctx.resume(); } catch (e) {}
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (t) { document.addEventListener(t, unlock, { capture: true, passive: true }); });
  function openBus() {
    stop();
    var comp = ctx.createDynamicsCompressor(); bus = ctx.createGain(); bus.gain.value = .9; bus.connect(comp); comp.connect(ctx.destination); return bus;
  }
  function bell(out, f, t, len, vol) {
    [[1, 1], [2, .5], [3.01, .22], [5.4, .1]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain(), d = len / Math.sqrt(p[0]);
      o.frequency.value = f * p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * p[1], t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02);
    });
  }
  function soft(out, f, t, len, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  var noise = null;
  function sleigh(out, t, vol) {
    if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate * .12, ctx.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = "bandpass"; f.frequency.value = 8200; f.Q.value = 3;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .11); s.connect(f); f.connect(g); g.connect(out); s.start(t);
  }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  var A = [[83, 1], [83, 1], [83, 2], [83, 1], [83, 1], [83, 2], [83, 1], [86, 1], [79, 1.5], [81, .5], [83, 4], [84, 1], [84, 1], [84, 1.5], [84, .5], [84, 1], [83, 1], [83, 1], [83, .5], [83, .5]];
  var TUNE = A.concat([[83, 1], [81, 1], [81, 1], [83, 1], [81, 2], [86, 2]], A, [[86, 1], [86, 1], [84, 1], [81, 1], [79, 4]]);
  var BASS = [43, 43, 43, 43, 48, 43, 45, 50, 43, 43, 43, 43, 48, 43, 50, 43];
  function play() {
    unlock(); if (!ctx) return false;
    var out = openBus(), q = 60 / 208, t = ctx.currentTime + .08, x = t;
    TUNE.forEach(function (n) { bell(out, hz(n[0]), x, Math.max(.7, n[1] * q * 1.7), .2); soft(out, hz(n[0] - 12), x, n[1] * q, .07); x += n[1] * q; });
    BASS.forEach(function (b, i) {
      var m = t + i * 4 * q, minor = b === 45;
      soft(out, hz(b), m, q * 1.8, .3); soft(out, hz(b + 7), m + 2 * q, q * 1.8, .22);
      [1, 3].forEach(function (k) { [12, minor ? 15 : 16, 19].forEach(function (c) { soft(out, hz(b + c), m + k * q, q * .8, .06); }); });
      for (var k = 0; k < 4; k++) { sleigh(out, m + k * q, .34); sleigh(out, m + (k + .5) * q, .16); }
    });
    [79, 83, 86, 91].forEach(function (n, i) { bell(out, hz(n), x + i * .07, 2.4, .16); });
    return true;
  }
  function tick(n) { if (!ctx || ctx.state !== "running") return; if (!bus) openBus(); bell(bus, hz(67 + (3 - n) * 4), ctx.currentTime, 1, .3); }
  function stop() { if (!bus) return; var b = bus; bus = null; try { b.gain.setTargetAtTime(0, ctx.currentTime, .08); setTimeout(function () { b.disconnect(); }, 500); } catch (e) {} }
  window.Musica = { play: play, stop: stop, tick: tick, unlock: unlock, ready: function () { return !!ctx && ctx.state === "running"; } };

  /* ---------- revelación ---------- */
  var CSS =
  "#rv{position:fixed;inset:0;z-index:2000;display:flex;align-items:safe center;justify-content:center;padding:28px 18px;text-align:center;color:#fff9ee;overflow:hidden auto;font-family:var(--texto);background:radial-gradient(70% 60% at 50% 45%,#a3203c 0,#5d0f21 48%,#2a040d 100%)}" +
  "#rv .rays{position:fixed;left:50%;top:50%;width:220vmax;height:220vmax;margin:-110vmax;background:repeating-conic-gradient(#ffc94d1c 0 9deg,transparent 9deg 18deg);animation:rvSpin 60s linear infinite;opacity:0;transition:opacity 1s;pointer-events:none}" +
  "#rv.open .rays{opacity:1}" +
  "#rv .stage{position:relative;display:flex;flex-direction:column;align-items:center;gap:22px;width:100%}" +
  "#rv .t1{font-family:var(--display);font-size:clamp(32px,5.6vw,84px);line-height:1.1;text-wrap:balance;max-width:16ch}" +
  "#rv .t2{font-size:clamp(18px,2.4vw,34px);font-weight:600}" +
  "#rv .gift{--g:min(52vw,38vh);position:relative;width:var(--g);height:var(--g);margin-top:calc(var(--g)*.3);animation:rvShake 1.1s ease-in-out infinite}" +
  "#rv .gift.fast{animation-duration:.45s}" +
  "#rv .gb{position:absolute;left:5%;right:5%;top:26%;bottom:0;border-radius:0 0 10px 10px;background:linear-gradient(90deg,transparent 41%,#ffc94d 41% 59%,transparent 59%),linear-gradient(90deg,#0a5b43,#128a65 45%,#0a5b43);box-shadow:0 30px 60px #0008}" +
  "#rv .gl{position:absolute;left:0;right:0;top:8%;height:21%;border-radius:8px;background:linear-gradient(90deg,transparent 42%,#ffd876 42% 58%,transparent 58%),linear-gradient(90deg,#0e6b4f,#18a478 45%,#0e6b4f);box-shadow:0 6px 0 #0004;transition:transform .7s cubic-bezier(.3,0,.6,1),opacity .7s}" +
  "#rv .gl::before,#rv .gl::after{content:'';position:absolute;bottom:92%;width:27%;height:105%;border:calc(var(--g)*.055) solid #ffc94d;border-radius:60% 60% 12% 60%}" +
  "#rv .gl::before{right:50%;transform:rotate(-12deg);border-radius:60% 60% 8% 60%}#rv .gl::after{left:50%;transform:rotate(12deg);border-radius:60% 60% 60% 8%}" +
  "#rv .cd{position:absolute;inset:26% 0 0;display:grid;place-items:center;font-family:var(--display);font-size:calc(var(--g)*.62);line-height:1;color:#fff9ee;-webkit-text-stroke:calc(var(--g)*.022) #3a0713;paint-order:stroke fill;animation:rvPop .8s cubic-bezier(.2,1.5,.4,1) both}" +
  "#rv .gift.bye{animation:none}#rv .gift.bye .gl{transform:translateY(-120%) rotate(-24deg);opacity:0}" +
  "#rv .who{display:flex;flex-direction:column;align-items:center;gap:16px}" +
  "#rv .frame{position:relative;padding:clamp(16px,1.7vw,26px);border-radius:14px;background:#0a4a37;box-shadow:0 0 0 3px #ffc94d,0 0 90px #ffc94d88,0 30px 70px #000a;animation:rvOut 1.3s cubic-bezier(.2,1.15,.3,1) both}" +
  "#rv .frame img{display:block;max-width:min(76vw,560px);max-height:58vh;border-radius:5px}" +
  "#rv .frame i{position:absolute;width:10px;height:10px;margin:-5px;border-radius:50%;background:var(--c);box-shadow:0 0 10px 2px var(--c);animation:rvBlink 1s steps(1) infinite}#rv .frame i:nth-of-type(even){animation-delay:-.5s}" +
  "#rv .nm{position:relative;z-index:1;font-family:var(--display);font-size:clamp(54px,10vw,150px);line-height:1;color:#ffc94d;min-height:1em;text-shadow:0 .05em 0 #3a0713}" +
  "#rv .win{position:relative;max-width:min(92vw,720px);animation:rvIn .7s cubic-bezier(.2,1.2,.3,1) both}" +
  "#rv .win .wt{font-family:var(--display);font-size:clamp(38px,6vw,104px);line-height:1.05;overflow-wrap:anywhere;text-wrap:balance}" +
  "#rv .win .ws{margin-top:14px;display:inline-block;padding:12px 24px;border-radius:999px;background:#ffc94d;color:#3a0713;font-size:clamp(20px,2.5vw,40px);font-weight:800;line-height:1.2}" +
  "#rv .win .ws.long{border-radius:18px;font-size:clamp(17px,1.9vw,28px)}" +
  "#rv .win .wm{margin-top:16px;font-size:clamp(16px,1.6vw,26px);font-weight:600;text-wrap:balance}" +
  "#rv.compact .frame img{max-height:36vh}#rv.compact .nm{font-size:clamp(44px,7vw,96px)}#rv.compact .who{gap:10px}" +
  "@media (min-width:900px){#rv.compact .stage{flex-direction:row;justify-content:center;gap:5vw;text-align:left}#rv.compact .frame img{max-height:56vh}#rv.compact .win{flex:0 1 46vw;max-width:46vw}}" +
  "#rv .flash{position:fixed;inset:0;background:#fff6da;opacity:0;pointer-events:none;z-index:2002}#rv .flash.go{animation:rvFlash 1s ease-out both}" +
  "#rv canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2001}" +
  "#rv .x{position:fixed;right:16px;top:16px;z-index:2003;min-height:44px;padding:8px 18px;border:2px solid #fff9ee88;border-radius:999px;background:#3a0713aa;color:#fff9ee;font:700 16px var(--texto);cursor:pointer}" +
  "@keyframes rvSpin{to{transform:rotate(360deg)}}@keyframes rvShake{0%,60%,100%{transform:none}10%,30%,50%{transform:rotate(-3deg) translateY(-3px)}20%,40%{transform:rotate(3deg) translateY(-3px)}}" +
  "@keyframes rvPop{from{opacity:0;transform:scale(1.9)}to{opacity:1;transform:none}}@keyframes rvOut{0%{opacity:0;transform:translateY(24vh) scale(.12) rotate(-14deg)}30%{opacity:1}100%{opacity:1;transform:none}}" +
  "@keyframes rvIn{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}@keyframes rvFlash{0%{opacity:.9}100%{opacity:0}}@keyframes rvBlink{0%{opacity:1}50%{opacity:.25}}";

  var parts = [], raf = 0;
  function burst(cv, n) {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    var W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext("2d"), k = Math.max(1, W / 900);
    for (var i = 0; i < n; i++) parts.push({ x: W / 2 + (Math.random() - .5) * W * .4, y: H * .5, vx: (Math.random() - .5) * 18 * k, vy: (-7 - Math.random() * 13) * Math.max(1, H / 850), r: Math.random() * 6, s: (6 + Math.random() * 8) * k, c: COLORS[i % 6], life: 0 });
    if (raf) return;
    (function f() {
      g.clearRect(0, 0, W, H);
      parts = parts.filter(function (p) { return p.life < 300 && p.y < H + 30; });
      parts.forEach(function (p) { p.life++; p.vy += .22; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += .15; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
      if (parts.length) raf = requestAnimationFrame(f); else { raf = 0; g.clearRect(0, 0, W, H); }
    })();
  }

  var timers = [], curHide = null;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function show(o) {
    if (document.getElementById("rv")) return;
    if (!document.getElementById("rv-css")) { var st = el("style"); st.id = "rv-css"; st.textContent = CSS; document.head.appendChild(st); }
    curHide = hide;
    var pre = new Image(); if (o.image) pre.src = o.image;
    var ov = el("div"); ov.id = "rv"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-live", "polite");
    var main = el("div", "stage"), cv = el("canvas"), flash = el("div", "flash");
    ov.append(el("div", "rays"), main, cv, flash); document.body.appendChild(ov);
    var music = function () { return typeof o.music === "function" ? o.music() : !!o.music; };

    // 1) anuncio con el regalo cerrado
    var gift = el("div", "gift"), t1 = el("div", "t1", "¡Alguien armó el rompecabezas!");
    gift.append(el("div", "gb"), el("div", "gl"));
    main.append(t1, gift);

    // 2) cuenta regresiva sobre el regalo
    later(function () {
      var n = 3; t1.textContent = "Mi amigo secreto es…"; gift.classList.add("fast");
      (function step() {
        var old = gift.querySelector(".cd"); if (old) old.remove();
        if (n === 0) { gift.classList.add("bye"); return later(reveal, 380); }
        gift.appendChild(el("div", "cd", String(n))); if (music()) tick(n);
        n--; later(step, 900);
      })();
    }, 2300);

    // 3) se abre el regalo y sale la foto
    function reveal() {
      main.textContent = ""; ov.classList.add("open"); flash.classList.add("go"); burst(cv, 180); if (music()) play();
      var who = el("div", "who"), frame = el("div", "frame"), im = el("img"); im.alt = "Mi amigo secreto"; im.src = o.image || ""; frame.appendChild(im);
      [[8, 0], [10, 1], [8, 2], [10, 3]].forEach(function (s) {
        for (var i = 0; i < s[0]; i++) {
          var b = el("i"), p = (i + .5) / s[0] * 100, e = "clamp(8px,.85vw,13px)";
          b.style.setProperty("--c", COLORS[(i + s[1]) % 6]);
          b.style.cssText += s[1] % 2 ? ";top:" + p + "%;" + (s[1] === 1 ? "left:calc(100% - " + e + ")" : "left:" + e) : ";left:" + p + "%;" + (s[1] === 0 ? "top:" + e : "top:calc(100% - " + e + ")");
          frame.appendChild(b);
        }
      });
      var nm = el("div", "nm", ""); who.append(frame, nm); main.append(who);
      var txt = o.name || "", i = 0;
      later(function type() { if (i <= txt.length) { nm.textContent = txt.slice(0, i++); later(type, 110); } }, 900);
      later(function () { burst(cv, 100); }, 1800);
      later(finalStep, 6200);
    }

    // 4) quién lo armó primero
    function finalStep() {
      var f = (typeof o.final === "function" ? o.final() : o.final) || {};
      ov.classList.add("compact");
      var w = el("div", "win"); w.appendChild(el("div", "wt", f.title || ""));
      if (f.sub) w.appendChild(el("div", "ws" + (f.sub.length > 40 ? " long" : ""), f.sub));
      if (f.small) w.appendChild(el("div", "wm", f.small));
      main.appendChild(w); burst(cv, 160); later(function () { burst(cv, 90); }, 1600);
      var x = el("button", "x", o.closeLabel || "Cerrar"); x.type = "button"; x.addEventListener("click", hide); ov.appendChild(x);
    }
    function hide() { timers.forEach(clearTimeout); timers = []; curHide = null; stop(); ov.remove(); if (typeof o.onClose === "function") o.onClose(); }
  }
  window.Reveal = { show: show, hide: function () { if (curHide) curHide(); } };
})();
