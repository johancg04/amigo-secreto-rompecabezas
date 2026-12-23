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

  /* mensaje final: el amigo secreto y quien ganó, juntos */
  window.Fiesta.duo = function (secret, winner) {
    secret = secret || ""; winner = winner || "Alguien";
    var same = !secret || secret.trim().toLowerCase() === winner.trim().toLowerCase();
    return same ? { title: winner, sub: "¡Acércate por tu regalito!" } : { title: secret + " y " + winner, sub: "¡Acérquense por su regalito!" };
  };

  /* ---------- música sintetizada (melodías tradicionales, de dominio público) ----------
     Fondo: "Jingle Bells" en bucle. Al ganar: fanfarria y "We Wish You a Merry Christmas". */
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null, fx = null, bg = null, wantBg = false, nextT = 0, poll = 0, back = 0;
  function make() { if (!ctx && AC) try { ctx = new AC(); } catch (e) {} return ctx; }
  function unlock() { if (!make()) return; if (ctx.state !== "running") { try { ctx.resume(); } catch (e) {} } }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (t) { document.addEventListener(t, unlock, { capture: true, passive: true }); });
  function newBus(v) { var c = ctx.createDynamicsCompressor(), g = ctx.createGain(); g.gain.value = v; g.connect(c); c.connect(ctx.destination); return g; }
  function fade(b, s) { if (!b) return; try { b.gain.setTargetAtTime(0, ctx.currentTime, s); setTimeout(function () { b.disconnect(); }, s * 6000); } catch (e) {} }
  function tone(out, type, f, t, len, vol, att) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  function bell(out, f, t, len, vol) { [[1, 1], [2, .5], [3.01, .22], [5.4, .1]].forEach(function (p) { tone(out, "sine", f * p[0], t, len / Math.sqrt(p[0]), vol * p[1], .006); }); }
  function soft(out, f, t, len, vol) { tone(out, "triangle", f, t, len, vol, .02); }
  function brass(out, f, t, len, vol) {
    var lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = "lowpass"; lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 5, t + .05); lp.frequency.linearRampToValueAtTime(f * 2.6, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .025); g.gain.setValueAtTime(vol, t + Math.max(.03, len * .7)); g.gain.linearRampToValueAtTime(0, t + len);
    lp.connect(g); g.connect(out);
    [-5, 5].forEach(function (d) { var o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + len + .02); });
  }
  var noise = null;
  function hiss(out, t, vol, freq, q, len) {
    if (!noise) { noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .3), ctx.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len + .02);
  }
  function kick(out, t) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(g); g.connect(out); o.start(t); o.stop(t + .22); }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  // [nota, tiempos] seguidos en una sola lista
  function pairs(a) { var r = []; for (var i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; }

  var VERSE = pairs([74,1,83,1,81,1,79,1, 74,3,74,.5,74,.5, 74,1,83,1,81,1,79,1, 76,4, 76,1,84,1,83,1,81,1, 78,4, 86,1,86,1,84,1,81,1, 83,4,
    74,1,83,1,81,1,79,1, 74,4, 74,1,83,1,81,1,79,1, 76,3,76,1, 76,1,84,1,83,1,81,1, 86,1,86,1,86,1,86,1, 88,1,86,1,84,1,81,1, 79,2,86,2]);
  var CH = pairs([83,1,83,1,83,2, 83,1,83,1,83,2, 83,1,86,1,79,1.5,81,.5, 83,4, 84,1,84,1,84,1.5,84,.5, 84,1,83,1,83,1,83,.5,83,.5]);
  var CHORUS = CH.concat(pairs([83,1,81,1,81,1,83,1, 81,2,86,2]), CH, pairs([86,1,86,1,84,1,81,1, 79,4]));
  var JB = VERSE.concat(CHORUS), JBASS = [43,43,43,48,48,50,50,43,43,43,43,48,48,50,50,43, 43,43,43,43,48,43,45,50,43,43,43,43,48,43,50,43], BQ = 60 / 184;
  function jingle(out, t) {
    var x = t, q = BQ;
    JB.forEach(function (n) { bell(out, hz(n[0]), x, Math.max(.7, n[1] * q * 1.7), .2); soft(out, hz(n[0] - 12), x, n[1] * q, .07); x += n[1] * q; });
    JBASS.forEach(function (b, i) {
      var m = t + i * 4 * q;
      soft(out, hz(b), m, q * 1.8, .3); soft(out, hz(b + 7), m + 2 * q, q * 1.8, .22);
      [1, 3].forEach(function (k) { [12, b === 45 ? 15 : 16, 19].forEach(function (c) { soft(out, hz(b + c), m + k * q, q * .8, .06); }); });
      for (var k = 0; k < 4; k++) { hiss(out, m + k * q, .3, 8200, 3, .1); hiss(out, m + (k + .5) * q, .13, 8200, 3, .1); }
    });
    return x + 2 * q;
  }
  function pump() { if (bg && ctx.currentTime > nextT - 4) nextT = jingle(bg, Math.max(nextT, ctx.currentTime + .1)); }
  function startBg() { if (!wantBg || bg || !make()) return; bg = newBus(.34); nextT = 0; pump(); clearInterval(poll); poll = setInterval(pump, 1000); }
  function pauseBg() { clearInterval(poll); fade(bg, .25); bg = null; }
  function background(on) { wantBg = on; if (on) { if (!fx) startBg(); } else pauseBg(); }

  var WV = pairs([79,1,79,.5,81,.5,79,.5,78,.5, 76,1,76,1,76,1, 81,1,81,.5,83,.5,81,.5,79,.5, 78,1,74,1,74,1, 83,1,83,.5,84,.5,83,.5,81,.5, 79,1,76,1,74,.5,74,.5, 76,1,81,1,78,1, 79,2,74,1]);
  var WR = pairs([79,1,79,1,79,1, 78,2,78,1, 79,1,78,1,76,1, 74,2,81,1, 83,1,81,1,79,1, 86,1,74,1,74,.5,74,.5, 76,1,81,1,78,1, 79,2,74,1]);
  var WB = [[43,16],[48,16],[45,16],[50,16],[47,16],[52,15],[50,16],[43,16]], WC = [[43,16],[50,16],[52,15],[50,16],[43,16],[43,16],[50,16],[43,16]];
  function celebrate() {
    unlock(); if (!ctx) return false;
    pauseBg(); fade(fx, .03); fx = newBus(.85); crash(fx, ctx.currentTime + .03, .5);
    var out = fx, q = 60 / 188, t = ctx.currentTime + .06, x;
    // fanfarria y aplausos
    [[0, 74, .14], [.16, 74, .14], [.32, 74, .14], [.48, 79, .5], [1, 76, .2], [1.24, 81, .2], [1.48, 86, 1]].forEach(function (n) { [0, -5, -12].forEach(function (d) { brass(out, hz(n[1] + d), t + n[0], n[2], .1); }); });
    [0, .16, .32, .48, 1, 1.24, 1.48].forEach(function (d) { kick(out, t + d); });
    [79, 83, 86, 91, 95].forEach(function (n, i) { bell(out, hz(n), t + 1.48 + i * .06, 2, .1); });
    for (var i = 0; i < 170; i++) { var a = Math.random() * 5.5; hiss(out, t + 1.4 + a, .13 * (1 - a / 6.5), 1100 + Math.random() * 1400, 1.2, .05); }
    x = t + 2.75; brass(out, hz(74), x - q, q * .9, .11);
    WV.concat(WR, WV).forEach(function (n) { brass(out, hz(n[0]), x, n[1] * q * .93, .11); bell(out, hz(n[0] + 12), x, Math.max(.4, n[1] * q), .05); x += n[1] * q; });
    WB.concat(WC, WB).forEach(function (b, k) {
      var m = t + 2.75 + k * 3 * q; kick(out, m); soft(out, hz(b[0]), m, q * 1.3, .34);
      [1, 2].forEach(function (p) { hiss(out, m + p * q, .3, 1700, .9, .09); [12, b[1], 19].forEach(function (c) { brass(out, hz(b[0] + c), m + p * q, q * .5, .035); }); });
      for (var p = 0; p < 6; p++) hiss(out, m + p * q / 2, .14, 8200, 3, .08);
    });
    [79, 83, 86, 91].forEach(function (n, k) { bell(out, hz(n), x + k * .07, 2.4, .16); brass(out, hz(n - 12), x - q, q * 3, .07); });
    clearTimeout(back); back = setTimeout(function () { fx = null; startBg(); }, (x - t + 2.8) * 1000);
    return true;
  }
  // cuenta regresiva del inicio: un pitido por segundo y un golpe en el "¡YA!"
  function count(n) {
    if (!ctx || ctx.state !== "running") return;
    pauseBg(); if (!fx) fx = newBus(.85); var t = ctx.currentTime + .02;
    if (n > 0) { var f = n > 3 ? 660 : 880; tone(fx, "square", f, t, .16, .1, .004); tone(fx, "sine", f, t, .3, .35, .004); kick(fx, t); return; }
    [67, 74, 79, 83, 86].forEach(function (m) { brass(fx, hz(m), t, .8, .09); bell(fx, hz(m + 12), t, 1.6, .07); }); kick(fx, t); crash(fx, t, .3);
    clearTimeout(back); back = setTimeout(function () { fx = null; startBg(); }, 1500);
  }
  function crash(out, t, vol) { for (var i = 0; i < 9; i++) hiss(out, t + i * .11, vol * Math.pow(.72, i), 6500, .5, .3); }
  // redoble de tambor que crece durante "secs" segundos
  function roll(secs) {
    if (!ctx || ctx.state !== "running") return;
    pauseBg(); clearTimeout(back); fade(fx, .05); fx = newBus(.9);
    var t = ctx.currentTime + .03, n = Math.floor(secs * 23);
    for (var i = 0; i < n; i++) {
      var k = i / n, at = t + i / 23 + Math.random() * .006, v = (.1 + .5 * k * k) * (i % 2 ? .8 : 1);
      hiss(fx, at, v, 2300, .7, .085); tone(fx, "triangle", 185, at, .07, v * .45, .003);
    }
  }
  function tick(n) { if (!ctx || ctx.state !== "running") return; if (!fx) fx = newBus(.85); bell(fx, hz(67 + (3 - n) * 4), ctx.currentTime, 1, .3); }
  function stop() { clearTimeout(back); fade(fx, .08); fx = null; startBg(); }
  window.Musica = { play: celebrate, stop: stop, tick: tick, count: count, roll: roll, background: background, duck: pauseBg, isOn: function () { return wantBg && !!ctx && ctx.state === "running"; }, };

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
    if (music()) roll(5.45); // dura hasta que se abre el regalo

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
      main.textContent = ""; ov.classList.add("open"); flash.classList.add("go"); burst(cv, 180); if (music()) celebrate();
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
