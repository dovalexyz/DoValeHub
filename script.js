// Hub DoVale — base da reforma estrutural (menu, revelar, parallax, contagens)
(function () {
  "use strict";
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- menu mobile ----------
  var btnMenu = document.getElementById("btnMenu");
  var menu = document.getElementById("menu");
  if (btnMenu && menu) {
    btnMenu.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      btnMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
      btnMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        menu.classList.remove("aberto");
        btnMenu.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ---------- revelar ao rolar ----------
  var revelaveis = document.querySelectorAll(".revelar");
  // atraso escalonado entre irmãos pra entrada vir em cascata
  var contagemPai = new Map();
  revelaveis.forEach(function (el) {
    var pai = el.parentElement;
    var n = contagemPai.get(pai) || 0;
    contagemPai.set(pai, n + 1);
    el.style.setProperty("--atraso", Math.min(n, 6) * 0.09 + "s");
  });
  if (reduzMovimento || !("IntersectionObserver" in window)) {
    revelaveis.forEach(function (el) { el.classList.add("visivel", "pronta"); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          observador.unobserve(entrada.target);
          setTimeout(function () { entrada.target.classList.add("pronta"); }, 1700);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px 10% 0px" });
    revelaveis.forEach(function (el) { observador.observe(el); });
  }

  // ---------- parallax leve no hero ----------
  var arteHero = document.querySelector(".hero-arte");
  var rodaHero = document.querySelector(".roda-hero");
  if (!reduzMovimento && arteHero && window.matchMedia("(pointer: fine)").matches) {
    var hero = document.querySelector(".hero");
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      arteHero.style.translate = (x * 16) + "px " + (y * 12) + "px";
      if (rodaHero) rodaHero.style.translate = (x * -26) + "px " + (y * -18) + "px";
    });
    hero.addEventListener("pointerleave", function () {
      arteHero.style.translate = "";
      if (rodaHero) rodaHero.style.translate = "";
    });
  }

  // ---------- contagens ----------
  function preencher(caixa, alvo) {
    if (!caixa) return;
    var resto = Math.max(0, alvo.getTime() - Date.now());
    var seg = Math.floor(resto / 1000);
    var valores = {
      dias: Math.floor(seg / 86400),
      horas: Math.floor(seg % 86400 / 3600),
      min: Math.floor(seg % 3600 / 60),
      seg: seg % 60
    };
    Object.keys(valores).forEach(function (u) {
      var el = caixa.querySelector('[data-u="' + u + '"]');
      if (!el) return;
      var novo = u === "dias" ? String(valores[u]) : String(valores[u]).padStart(2, "0");
      if (el.textContent !== novo) {
        el.textContent = novo;
        var caixaSpan = el.closest("span");
        if (caixaSpan && u === "seg") {
          caixaSpan.classList.remove("tick");
          void caixaSpan.offsetWidth;
          caixaSpan.classList.add("tick");
        }
      }
    });
  }
  function proximoDia24() {
    var agora = new Date();
    var alvo = new Date(agora.getFullYear(), agora.getMonth(), 24, 0, 0, 0);
    if (alvo.getTime() <= agora.getTime()) {
      alvo = new Date(agora.getFullYear(), agora.getMonth() + 1, 24, 0, 0, 0);
    }
    return alvo;
  }
  var caixaJjk = document.getElementById("contagemJjk");
  var caixaDia24 = document.getElementById("contagemDia24");
  var alvoJjk = new Date(2027, 9, 1, 0, 0, 0); // 1º de outubro de 2027
  function tick() {
    preencher(caixaJjk, alvoJjk);
    preencher(caixaDia24, proximoDia24());
  }
  tick();
  setInterval(tick, 1000);
})();


// Relógio + data ao vivo no topo, no fuso e idioma do visitante
// (sem timeZone fixo: quem tá no Brasil vê o Brasil, quem tá fora vê o seu)
(function relogio() {
  var el = document.getElementById("clock");
  var elData = document.getElementById("clockDate");
  var locale = navigator.language || "pt-BR";
  var fmtHora = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  var fmtData = new Intl.DateTimeFormat(locale, { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
  function tick() {
    var agora = new Date();
    if (el) el.textContent = fmtHora.format(agora);
    if (elData) elData.textContent = fmtData.format(agora);
  }
  tick(); setInterval(tick, 1000);
  var ano = document.getElementById("year");
  if (ano) ano.textContent = new Date().getFullYear();
})();

// Botão de tema: roxo, azul, verde, laser pink, laranja
const temas = ["", "theme-azul", "theme-verde", "theme-laser", "theme-laranja"];
let ti = 0;
document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.remove(...temas.filter(Boolean),"theme-natal","theme-ano-novo");
  ti = (ti + 1) % temas.length;
  if (temas[ti]) document.body.classList.add(temas[ti]);
});

// Beat roxo gerado no navegador — hard techno com pegada de rock, arranjo longo
let audioCtx = null, beatTimer = null, step = 0;
let masterGain = null, analyserNode = null;
function destinoAudio() {
  if (!masterGain) {
    masterGain = audioCtx.createGain();
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 256;
    analyserNode.smoothingTimeConstant = 0.78;
    masterGain.connect(analyserNode);
    analyserNode.connect(audioCtx.destination);
  }
  return masterGain;
}
// Progressão de 8 compassos (128 passos): Fm, Fm, Db, Eb, Fm, Fm, Ab, Eb
const roots = [43.65, 43.65, 34.65, 38.89, 43.65, 43.65, 51.91, 38.89];
const acidPat = [2,0,2,0,3,0,2,0,1,0,1,0,4,0,3,0]; // graus sobre a raiz
function distCurve(amount) {
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(amount * x); }
  return curve;
}
function tone(freq, type, vol, dur, slideTo, drive) {
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  if (drive) {
    const shaper = audioCtx.createWaveShaper();
    shaper.curve = distCurve(drive);
    osc.connect(shaper).connect(gain);
  } else osc.connect(gain);
  gain.connect(destinoAudio());
  osc.start(t); osc.stop(t + dur + 0.02);
}
function kick(big) {
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const shaper = audioCtx.createWaveShaper();
  shaper.curve = distCurve(big ? 5 : 3.4);
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(big ? 190 : 165, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.17);
  gain.gain.setValueAtTime(big ? 1.05 : 0.95, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
  osc.connect(shaper).connect(gain).connect(destinoAudio());
  osc.start(t); osc.stop(t + 0.38);
}
function noise(vol, dur, freq, type) {
  const t = audioCtx.currentTime;
  const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * dur, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource(); src.buffer = buf;
  const filter = audioCtx.createBiquadFilter();
  filter.type = type; filter.frequency.value = freq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter).connect(gain).connect(destinoAudio());
  src.start(t);
}
function guitar(root, accent) {
  // Power chord distorcido estilo rock: raiz, quinta e oitava
  [4, 6, 8].forEach((mult, i) => {
    tone(root * mult, "sawtooth", accent ? 0.16 : 0.11, 0.24, null, 6);
  });
  noise(0.05, 0.06, 3200, "bandpass"); // palhetada
}
// ===== Player de músicas: 5 estilos gerados no navegador =====
const tracks = {
  hard: { nome: "o hard techno", desc: "Hard techno com pegada de rock: arranjo longo, guitarra distorcida, viradas e pancada sem dó.", intervalo: 98.7 },
  modao: { nome: "o modão", desc: "Modão anos 90/2000: viola dedilhada, sanfona chorando e aquela sofrência brasileira.", intervalo: 163 },
  funk: { nome: "o funk", desc: "Funk carioca: tamborzão pesado, grave que bate no peito e o passinho no automático.", intervalo: 115.4 },
  rock: { nome: "o rock", desc: "Rock direto: guitarra distorcida, bateria reta e riff que gruda na cabeça.", intervalo: 107.1 },
  cine: { nome: "o cinemático", desc: "Cinemático tenebroso: cordas graves, tambor de guerra e clima de entrada de vilão.", intervalo: 250 },
};
let faixaAtual = "hard";
const playBtn = document.getElementById("playBtn");
const trackDesc = document.getElementById("trackDesc");

function pararBeat() {
  if (beatTimer) { clearInterval(beatTimer); beatTimer = null; }
  document.getElementById("eq").classList.remove("playing");
  playBtn.textContent = "▶ Tocar " + tracks[faixaAtual].nome;
}

document.querySelectorAll(".track-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".track-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const tocando = !!beatTimer;
    faixaAtual = btn.dataset.track;
    trackDesc.textContent = tracks[faixaAtual].desc;
    pararBeat();
    if (tocando) playBtn.click(); // troca de faixa sem parar a festa
  });
});

// --- 2) Modão anos 90/2000: G - C - D - Em, viola + sanfona ---
const modaoChords = [
  { root: 98.0, notas: [1, 1.25, 1.5, 2] },    // G
  { root: 130.81, notas: [1, 1.25, 1.5, 2] },  // C
  { root: 146.83, notas: [1, 1.25, 1.5, 2] },  // D
  { root: 82.41, notas: [1, 1.19, 1.5, 2] },   // Em
];
const modaoMelodia = [4,0,3,0, 2,0,3,0, 4,0,5,0, 4,3,2,0];
function passoModao() {
  const bar = Math.floor(step / 16) % 4, s16 = step % 16;
  const acorde = modaoChords[bar];
  if (s16 === 0 || s16 === 8) kick(false);                       // bumbo macio
  if (s16 === 4 || s16 === 12) noise(0.1, 0.12, 1400, "bandpass"); // caixa escovada
  if (step % 2 === 0) noise(0.025, 0.04, 8000, "highpass");      // chocalho
  if (s16 % 4 === 0) tone(acorde.root / 2, "triangle", 0.22, 0.4); // baixo raiz
  if (s16 % 8 === 4) tone(acorde.root * 0.75, "triangle", 0.18, 0.35); // quinta
  const dedo = [0,1,2,3,2,1,2,3,0,1,2,3,2,1,2,3][s16];            // dedilhado da viola
  tone(acorde.root * 2 * acorde.notas[dedo], "triangle", 0.09, 0.22);
  tone(acorde.root * 4 * acorde.notas[dedo], "sine", 0.03, 0.18);
  const mel = modaoMelodia[s16];                                  // sanfona chorando
  if (mel) {
    const f = acorde.root * 2 * [0,1,1.125,1.25,1.5,1.68][mel];
    tone(f, "sawtooth", 0.045, 0.3, null, 1.2);
    tone(f * 1.004, "sawtooth", 0.04, 0.3, null, 1.2);            // desafino de sanfona
  }
}

// --- 3) Funk carioca: tamborzão ---
const funkRoots = [55, 55, 49, 61.74]; // A, A, G, B
function passoFunk() {
  const bar = Math.floor(step / 16) % 4, s16 = step % 16;
  const root = funkRoots[bar];
  if ([0,3,6,8,11,14].includes(s16)) kick(s16 === 0);             // tamborzão
  if (s16 === 4 || s16 === 12) { noise(0.22, 0.14, 1800, "bandpass"); noise(0.12, 0.08, 3200, "bandpass"); } // palma
  if (step % 2 === 0) noise(0.06, 0.03, 9000, "highpass");        // chimbal
  if (s16 === 7 || s16 === 15) noise(0.09, 0.05, 9000, "highpass");
  tone(root, "sine", 0.5, 0.16, root * 0.98);                      // grave 808
  if ([0,6,10].includes(s16)) tone(root * 4, "square", 0.07, 0.1, null, 2); // stab
  if (bar === 3 && s16 >= 12) noise(0.14, 0.06, 1600, "bandpass"); // virada
}

// --- 4) Rock: E - G - A - B ---
const rockRoots = [41.2, 49.0, 55.0, 61.74];
function passoRock() {
  const bar = Math.floor(step / 16) % 4, s16 = step % 16;
  const root = rockRoots[bar];
  if (s16 === 0 || s16 === 8 || (bar === 3 && s16 === 10)) kick(true);
  if (s16 === 4 || s16 === 12) noise(0.26, 0.16, 1700, "bandpass"); // caixa
  if (step % 2 === 0) noise(s16 % 4 === 2 ? 0.12 : 0.07, 0.05, 8500, "highpass"); // chimbal
  if (s16 % 2 === 0) guitar(root, s16 === 0);                       // riff power chord
  tone(root * 2, "sawtooth", 0.14, 0.12, null, 2);                  // baixo
  if (bar === 3 && s16 >= 12) noise(0.18, 0.07, 1500, "bandpass");  // virada
}

// --- 5) Cinemático tenebroso: Dm - Bb - F - A ---
const cineChords = [
  { root: 36.71, notas: [1, 1.19, 1.5] },   // Dm
  { root: 29.14, notas: [1, 1.26, 1.5] },   // Bb
  { root: 43.65, notas: [1, 1.26, 1.5] },   // F
  { root: 27.5, notas: [1, 1.26, 1.5] },    // A
];
function passoCine() {
  const bar = Math.floor(step / 16) % 4, s16 = step % 16;
  const acorde = cineChords[bar];
  if (s16 === 0) { kick(true); tone(acorde.root * 2, "sine", 0.4, 2.2); } // tambor de guerra + drone
  if (s16 === 8 && bar % 2 === 1) kick(true);
  if (s16 === 0 || s16 === 8) {
    acorde.notas.forEach(n => {                                     // cordas graves
      tone(acorde.root * 4 * n, "sawtooth", 0.05, 1.9, null, 1.4);
      tone(acorde.root * 4 * n * 1.003, "sawtooth", 0.045, 1.9, null, 1.4);
      tone(acorde.root * 2 * n, "triangle", 0.09, 1.9);
    });
  }
  if (s16 === 12) tone(acorde.root * 8, "sine", 0.12, 1.4);         // sino distante
  if (bar === 3 && s16 >= 8) noise(0.03 + (s16 - 8) * 0.012, 0.3, 900, "lowpass"); // vento subindo
  if (s16 % 4 === 2) tone(acorde.root * 6, "triangle", 0.035, 0.5); // pulso sombrio
}

// --- 1) Hard techno (original) ---
function passoHard() {
    const bar = Math.floor(step / 16) % 8;
    const s16 = step % 16;
    const root = roots[bar];
    const drop = bar >= 2 && bar !== 6;
    const build = bar === 1 || bar === 5;
    const breath = bar === 6;
    if (!breath && step % 4 === 0) kick(drop);
    if (breath && s16 % 8 === 0) kick(false);
    if (step % 4 === 2) noise(drop ? 0.17 : 0.12, 0.09, 7500, "highpass");
    if (step % 2 === 1) noise(0.05, 0.03, 9200, "highpass");
    if (drop && step % 8 === 4) noise(0.24, 0.15, 1800, "bandpass");
    tone(root, "sawtooth", breath ? 0.08 : 0.17, 0.09, null, 2.5);
    if (build) {
      const g = acidPat[s16];
      if (g) tone(root * 4 * Math.pow(2, [0,0,3,5,7][g] / 12), "sawtooth", 0.13, 0.13, null, 3);
      if (s16 >= 12) noise(0.06 + (s16 - 12) * 0.035, 0.08, 5000, "highpass");
    }
    if (drop && (s16 === 0 || s16 === 3 || s16 === 6 || s16 === 8 || s16 === 11 || s16 === 14)) {
      guitar(root, s16 === 0 || s16 === 8);
    }
    if (bar === 7 && s16 >= 12) {
      noise(0.2, 0.07, 1600, "bandpass");
      tone(root * 8, "square", 0.1, 0.09, root * 12, 4);
    }
    if (breath && s16 === 0) tone(root * 8, "triangle", 0.14, 0.7);
}

const passos = { hard: passoHard, modao: passoModao, funk: passoFunk, rock: passoRock, cine: passoCine };

playBtn.addEventListener("click", function () {
  if (beatTimer) { pararBeat(); return; }
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  document.getElementById("eq").classList.add("playing");
  this.textContent = "⏸ Parar " + tracks[faixaAtual].nome;
  step = 0;
  beatTimer = setInterval(() => { passos[faixaAtual](); step++; }, tracks[faixaAtual].intervalo);
});

// Tema natalino: botão da arvorezinha liga e desliga
const lightsEl = document.getElementById("lights");
const coresLuz = ["#ef4444", "#22c55e", "#ef4444", "#ff4dd6", "#f000bb"];
for (let i = 0; i < 42; i++) {
  const luz = document.createElement("i");
  const cor = coresLuz[i % coresLuz.length];
  luz.style.background = cor;
  luz.style.boxShadow = `0 0 14px ${cor}`;
  luz.style.animationDelay = (i % 7) * 0.16 + "s";
  lightsEl.appendChild(luz);
}
const snowCanvas = document.getElementById("snow");
const snowCtx = snowCanvas.getContext("2d");
let flocos = [], nevando = false;
function montarNeve() {
  snowCanvas.width = innerWidth; snowCanvas.height = innerHeight;
  flocos = Array.from({ length: 170 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 3 + 1, v: Math.random() * 1.4 + 0.5,
    balanco: Math.random() * Math.PI * 2,
  }));
}
function desenharNeve() {
  if (!nevando) return;
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  snowCtx.fillStyle = "rgba(255,255,255,.92)";
  for (const f of flocos) {
    f.balanco += 0.012;
    f.y += f.v; f.x += Math.sin(f.balanco) * 0.7;
    if (f.y > innerHeight + 6) { f.y = -6; f.x = Math.random() * innerWidth; }
    snowCtx.beginPath(); snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2); snowCtx.fill();
  }
  requestAnimationFrame(desenharNeve);
}
document.getElementById("natalBtn").addEventListener("click", () => {
  document.body.classList.remove("theme-ano-novo","theme-azul","theme-verde","theme-laser","theme-laranja");
  const ligado = document.body.classList.toggle("theme-natal");
  nevando = ligado;
  if (ligado) { montarNeve(); desenharNeve(); }
});
addEventListener("resize", () => { if (nevando) montarNeve(); });

// Roda do Dharma do Mahoraga, desenhada em SVG detalhado
(function buildWheel() {
  const wrap = document.getElementById("wheelWrap");
  const cx = 300, cy = 300;
  let spokes = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x1 = cx + Math.cos(a) * 62, y1 = cy + Math.sin(a) * 62;
    const x2 = cx + Math.cos(a) * 252, y2 = cy + Math.sin(a) * 252;
    const hx = cx + Math.cos(a) * 278, hy = cy + Math.sin(a) * 278;
    spokes += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--wheel-spoke)" stroke-width="17" stroke-linecap="round"/>`;
    spokes += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--wheel-spoke2)" stroke-width="7" stroke-linecap="round"/>`;
    spokes += `<circle cx="${hx}" cy="${hy}" r="21" fill="var(--wheel-hub)" stroke="var(--wheel-accent)" stroke-width="6"/>`;
    spokes += `<circle cx="${hx}" cy="${hy}" r="8" fill="var(--wheel-accent)"/>`;
  }
  let rivets = "";
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    rivets += `<circle cx="${cx + Math.cos(a) * 222}" cy="${cy + Math.sin(a) * 222}" r="5" fill="var(--wheel-rivet)"/>`;
  }
  const rodaSVG = `<svg viewBox="0 0 600 600">
    <circle cx="300" cy="300" r="222" fill="none" stroke="var(--wheel-ring)" stroke-width="30"/>
    <circle cx="300" cy="300" r="222" fill="none" stroke="var(--wheel-accent)" stroke-width="5" stroke-dasharray="14 18"/>
    <circle cx="300" cy="300" r="196" fill="none" stroke="var(--wheel-spoke2)" stroke-width="8"/>
    <circle cx="300" cy="300" r="248" fill="none" stroke="var(--wheel-spoke2)" stroke-width="6" stroke-dasharray="4 14"/>
    ${spokes}${rivets}
    <circle cx="300" cy="300" r="66" fill="var(--wheel-hub)" stroke="var(--wheel-accent)" stroke-width="8"/>
    <circle cx="300" cy="300" r="40" fill="none" stroke="var(--wheel-ring)" stroke-width="6" stroke-dasharray="10 8"/>
    <circle cx="300" cy="300" r="16" fill="var(--wheel-accent)"/>
  </svg>`;
  wrap.innerHTML = rodaSVG;
  const jjk = document.getElementById("jjkWheel");
  if (jjk) jjk.innerHTML = rodaSVG;
  // mesmo estilo detalhado nas rodinhas flutuantes e na roda grande
  document.querySelectorAll("[data-roda]").forEach((el) => { el.innerHTML = rodaSVG; });
})();
const wheelWrap = document.getElementById("wheelWrap");
// Roda permanente: ao ativar, gira RÁPIDO no começo, desacelera e
// fica girando bem devagar pra sempre no fundo (até atualizar a
// página). Quem some depois de um tempo é só Matrix + Mahoraga.
let rodaGiro = null, rodaImpulso = null, rodaAnim = null;
let rodaAngulo = 0, rodaVisivel = false;
function anguloAtualDaRoda(svg, anim) {
  // congela o ângulo atual antes de cancelar, pra não dar salto
  try {
    if (anim && anim.commitStyles) anim.commitStyles();
    const m = /rotate\((-?[\d.]+)deg\)/.exec(svg.style.transform || "");
    if (m) rodaAngulo = parseFloat(m[1]) % 360;
  } catch (e) {}
}
function giroLentoPermanente(svg) {
  if (rodaGiro) return;
  const inicio = rodaAngulo;
  rodaGiro = svg.animate(
    [{ transform: `rotate(${inicio}deg)` }, { transform: `rotate(${inicio + 360}deg)` }],
    { duration: 70000, iterations: Infinity, easing: "linear" });
}
function girarRoda() {
  const svg = wheelWrap.querySelector("svg");
  wheelWrap.classList.add("on", "burst");
  if (!rodaVisivel) {
    rodaVisivel = true;
    // entrada: fade + escala (WAAPI, não depende de transição CSS)
    if (rodaAnim) rodaAnim.cancel();
    rodaAnim = wheelWrap.animate([
      { opacity: 0, transform: "translate(-50%,-50%) scale(.68) rotate(-24deg)" },
      { opacity: .5, transform: "translate(-50%,-50%) scale(1.04) rotate(4deg)", offset: .7 },
      { opacity: .42, transform: "translate(-50%,-50%) scale(1) rotate(0deg)" }
    ], { duration: 1500, easing: "cubic-bezier(.16,.84,.3,1)", fill: "forwards" });
    rodaAnim.onfinish = () => { if (rodaAnim) { rodaAnim.cancel(); rodaAnim = null; } };
  }
  if (!svg) return;
  // impulso: rápido no começo, desacelerando até o giro lento eterno.
  // Reativar repete o impulso sem duplicar a Roda (é sempre a mesma).
  if (rodaImpulso) { anguloAtualDaRoda(svg, rodaImpulso); rodaImpulso.cancel(); rodaImpulso = null; }
  if (rodaGiro) { anguloAtualDaRoda(svg, rodaGiro); rodaGiro.cancel(); rodaGiro = null; }
  const inicio = rodaAngulo, alvo = inicio + 1080; // três voltas
  rodaImpulso = svg.animate(
    [{ transform: `rotate(${inicio}deg)` }, { transform: `rotate(${alvo}deg)` }],
    { duration: 3600, easing: "cubic-bezier(.08,.82,.18,1)", fill: "forwards" });
  rodaAngulo = alvo % 360;
  rodaImpulso.onfinish = () => {
    rodaImpulso = null;
    wheelWrap.classList.remove("burst"); // assenta na opacidade de fundo
    giroLentoPermanente(svg);
  };
}
document.getElementById("adaptBtn").addEventListener("click", girarRoda);

// Chuva Matrix
const matrixCanvas = document.getElementById("matrix");
const mCtx = matrixCanvas.getContext("2d");
let matrixOn = false, drops = [];
const glyphs = "アイウエオカキクケコサシスセソ0123456789MAHORAGA";
function matrixLoop() {
  if (!matrixOn) return;
  mCtx.globalCompositeOperation = "destination-out";
  mCtx.fillStyle = "rgba(0,0,0,.14)";
  mCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
  mCtx.globalCompositeOperation = "source-over";
  mCtx.font = "17px monospace";
  drops.forEach((y, i) => {
    const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
    mCtx.fillStyle = document.body.classList.contains("theme-natal")
      ? ["#ff3b30", "#00e676", "#ef4444", "#ffffff"][Math.floor(Math.random() * 4)]
      : (Math.random() > .9 ? "#ff7ae2" : (Math.random() > .5 ? "#b366ff" : "#9d4dff"));
    mCtx.fillText(ch, i * 19, y);
    drops[i] = y > matrixCanvas.height && Math.random() > .976 ? 0 : y + 19;
  });
  setTimeout(() => requestAnimationFrame(matrixLoop), 50);
}
let matrixAnim = null, matrixTimer = null;
function setMatrix(on) {
  clearTimeout(matrixTimer);
  if (matrixAnim) { matrixAnim.cancel(); matrixAnim = null; }
  if (on) {
    matrixOn = true;
    document.body.classList.add("matrix-on");
    document.body.classList.remove("matrix-fading");
    matrixCanvas.width = innerWidth; matrixCanvas.height = innerHeight;
    drops = Array.from({ length: Math.floor(innerWidth / 19) }, () => Math.random() * innerHeight);
    mCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    matrixLoop();
    // entrada animada: a chuva surge em fade, não aparece seca
    matrixAnim = matrixCanvas.animate(
      [{ opacity: 0 }, { opacity: .55 }],
      { duration: 1100, easing: "ease-out", fill: "forwards" });
  } else if (matrixOn) {
    document.body.classList.remove("matrix-on");
    document.body.classList.add("matrix-fading");
    // saída animada: dissolve devagar antes de parar a chuva
    matrixAnim = matrixCanvas.animate(
      [{ opacity: .55 }, { opacity: 0 }],
      { duration: 1900, easing: "ease-in", fill: "forwards" });
    matrixTimer = setTimeout(() => {
      matrixOn = false;
      document.body.classList.remove("matrix-fading");
      mCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    }, 1950);
  }
}

// Fogos de artifício em ondas: 3 na esquerda + 3 na direita, em cima, no meio e embaixo
// Fogos desenhados num canvas fixo cobrindo a tela inteira do navegador:
// ficam presos na tela da pessoa, não rolam junto com o site.
const fireCanvas = document.createElement("canvas");
fireCanvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none";
document.body.appendChild(fireCanvas);
const fCtx = fireCanvas.getContext("2d");
function tamanhoFogos() { fireCanvas.width = innerWidth; fireCanvas.height = innerHeight; }
tamanhoFogos();
addEventListener("resize", tamanhoFogos);
let fireParticles = [];
let fireRunning = false;
function explosao(xFrac, yFrac, cor) {
  const x = innerWidth * xFrac;
  const y = innerHeight * yFrac;
  for (let i = 0; i < 70; i++) {
    const ang = (Math.PI * 2 * i) / 70 + Math.random() * 0.08;
    const vel = 2.2 + Math.random() * 4.6;
    fireParticles.push({
      x, y,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel,
      vida: 1,
      decaimento: 0.008 + Math.random() * 0.01,
      cor,
      tamanho: 2 + Math.random() * 2.6,
    });
  }
  if (!fireRunning) { fireRunning = true; requestAnimationFrame(desenharFogos); }
}
function desenharFogos() {
  fCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);
  fireParticles = fireParticles.filter((pt) => pt.vida > 0);
  for (const pt of fireParticles) {
    pt.x += pt.vx; pt.y += pt.vy;
    pt.vy += 0.035;
    pt.vx *= 0.985; pt.vy *= 0.985;
    pt.vida -= pt.decaimento;
    fCtx.globalAlpha = Math.max(pt.vida, 0);
    fCtx.fillStyle = pt.cor;
    fCtx.shadowColor = pt.cor;
    fCtx.shadowBlur = 14;
    fCtx.beginPath();
    fCtx.arc(pt.x, pt.y, pt.tamanho, 0, Math.PI * 2);
    fCtx.fill();
  }
  fCtx.globalAlpha = 1;
  if (fireParticles.length) requestAnimationFrame(desenharFogos);
  else { fireRunning = false; fCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height); }
}
document.getElementById("fireBtn").addEventListener("click", () => {
  const cores = ["#9d4dff", "#ff4dd6", "#7322ff", "#f000bb", "#ff4dd6", "#ff00c8"];
  const esquerda = [0.10, 0.20, 0.30];
  const direita = [0.70, 0.80, 0.90];
  // Onda 1: seis no topo da tela | Onda 2: seis no meio | Onda 3: seis embaixo
  [0.18, 0.48, 0.78].forEach((altura, onda) => {
    setTimeout(() => {
      [...esquerda, ...direita].forEach((x, i) => {
        setTimeout(() => explosao(x, altura, cores[(onda * 2 + i) % cores.length]), i * 90);
      });
    }, onda * 1500);
  });
});

// Rastro brilhante do cursor
let lastTrail = 0;
addEventListener("pointermove", (e) => {
  const now = performance.now();
  if (now - lastTrail < 34) return;
  lastTrail = now;
  const t = document.createElement("div");
  t.className = "trail";
  const size = 16 + Math.random() * 22;
  t.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${size}px;height:${size}px`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 720);
});

// Easter egg: digitar "mahoraga" (ou 5 toques na logo no celular)
// chama Matrix + Roda girando + Mahoraga encostado, tudo animado.
let typed = "", eggAtivo = false, eggTimers = [];
function ativarEasterEgg() {
  if (eggAtivo) return;
  eggAtivo = true;
  contarAdaptacao(3); // easter egg vale +3
  girarRoda(); // Roda fica permanente; Matrix/Mahoraga saem no timer
  if (typeof somDaRoda === "function") somDaRoda(); // mesmo som do botão Adaptar
  setMatrix(true);
  mostrarMahoragaParede(9500);
  document.getElementById("adaptMsg").textContent = "Fenômeno compreendido. Adaptação completa.";
  eggTimers.push(setTimeout(() => setMatrix(false), 9000));
  eggTimers.push(setTimeout(() => { eggAtivo = false; }, 11500));
}
addEventListener("keydown", (e) => {
  if (e.key.length !== 1) return;
  typed = (typed + e.key.toLowerCase()).slice(-8);
  if (typed === "mahoraga") ativarEasterEgg();
});

// Barra de progresso de rolagem + botão voltar ao topo
const progressEl = document.getElementById("scrollProgress");
const toTopBtn = document.getElementById("toTop");
let progressoAlvo = 0, progressoAtual = 0, progressoRaf = null;
function animarProgresso() {
  progressoAtual += (progressoAlvo - progressoAtual) * 0.16;
  if (Math.abs(progressoAlvo - progressoAtual) < 0.05) progressoAtual = progressoAlvo;
  progressEl.style.width = progressoAtual + "%";
  progressoRaf = progressoAtual !== progressoAlvo ? requestAnimationFrame(animarProgresso) : null;
}
function atualizarProgresso() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressoAlvo = max > 0 ? Math.min(100, (scrollY / max) * 100) : 0;
  toTopBtn.classList.toggle("show", scrollY > 600);
  if (!progressoRaf) progressoRaf = requestAnimationFrame(animarProgresso);
}
addEventListener("scroll", atualizarProgresso, { passive: true });
addEventListener("resize", atualizarProgresso);
atualizarProgresso();
toTopBtn.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

// Saudação conforme a hora + data completa no selo
(function saudacao() {
  const agora = new Date();
  const h = agora.getHours();
  const texto = h < 5 ? "boa madrugada" : h < 12 ? "bom dia" : h < 18 ? "boa tarde" : "boa noite";
  const data = agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("heroBadge").textContent = `● online agora · ${texto} · ${data}`;
})();

// Efeito de digitação no subtítulo
(function digitar() {
  const frases = [
    "Tecnologia, código e setup roxo.",
    "Projetos, máquina e o que vem por aí.",
    "Tudo num lugar só, sem frescura.",
    "Quem pode, pode.",
  ];
  const el = document.getElementById("typed");
  let f = 0, i = 0, apagando = false;
  (function passo() {
    const frase = frases[f];
    el.textContent = frase.slice(0, i);
    let espera = apagando ? 34 : 68;
    if (!apagando && i === frase.length) { espera = 1900; apagando = true; }
    else if (apagando && i === 0) { apagando = false; f = (f + 1) % frases.length; espera = 420; }
    else i += apagando ? -1 : 1;
    setTimeout(passo, espera);
  })();
})();

// Holofote nos cards seguindo o mouse
document.querySelectorAll(".peca,.projeto,.mural-card,.arte").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  });
});

// Som de clique estilo jogo nos botões
let clickCtx = null;
document.querySelectorAll("button,.botao,.links-grade a").forEach((el) => {
  el.addEventListener("click", () => {
    try {
      clickCtx = clickCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t = clickCtx.currentTime;
      const osc = clickCtx.createOscillator();
      const gain = clickCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(1320, t + 0.07);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain).connect(clickCtx.destination);
      osc.start(t); osc.stop(t + 0.1);
    } catch (e) {}
  });
});

// Som da Roda do Dharma girando ao adaptar
let wheelCtx = null;
function somDaRoda() {
  try {
    wheelCtx = wheelCtx || new (window.AudioContext || window.webkitAudioContext)();
    wheelCtx.resume();
    const t0 = wheelCtx.currentTime;
    // Catraca metálica acelerando, igual roda pesada pegando giro
    let t = t0, intervalo = 0.16;
    for (let i = 0; i < 26; i++) {
      const osc = wheelCtx.createOscillator();
      const gain = wheelCtx.createGain();
      const filtro = wheelCtx.createBiquadFilter();
      filtro.type = "bandpass"; filtro.frequency.value = 2400 + i * 60; filtro.Q.value = 9;
      osc.type = "square"; osc.frequency.value = 1900 + i * 45;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(filtro).connect(gain).connect(wheelCtx.destination);
      osc.start(t); osc.stop(t + 0.06);
      t += intervalo;
      intervalo = Math.max(0.045, intervalo * 0.9);
    }
    // Gong grave de adaptação no final do giro
    [98, 147, 196, 294].forEach((freq, i) => {
      const osc = wheelCtx.createOscillator();
      const gain = wheelCtx.createGain();
      osc.type = "sine"; osc.frequency.value = freq;
      const inicio = t0 + 1.55;
      gain.gain.setValueAtTime(0.0001, inicio);
      gain.gain.exponentialRampToValueAtTime(0.22 / (i + 1), inicio + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, inicio + 2.4);
      osc.connect(gain).connect(wheelCtx.destination);
      osc.start(inicio); osc.stop(inicio + 2.5);
    });
    // Vento subindo junto com o giro
    const buf = wheelCtx.createBuffer(1, wheelCtx.sampleRate * 1.7, wheelCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = wheelCtx.createBufferSource(); src.buffer = buf;
    const filtro = wheelCtx.createBiquadFilter();
    filtro.type = "bandpass"; filtro.Q.value = 1.4;
    filtro.frequency.setValueAtTime(320, t0);
    filtro.frequency.exponentialRampToValueAtTime(3400, t0 + 1.55);
    const gain = wheelCtx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.14, t0 + 1.4);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.75);
    src.connect(filtro).connect(gain).connect(wheelCtx.destination);
    src.start(t0);
  } catch (e) {}
}
document.getElementById("adaptBtn").addEventListener("click", somDaRoda);

// Som de fogos: lançamento, explosão e estalos, sincronizado com as ondas
let fireCtx = null;
function somExplosao(atraso, forca) {
  const t0 = fireCtx.currentTime + atraso;
  // Lançamento subindo
  const osc = fireCtx.createOscillator();
  const g1 = fireCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(420, t0);
  osc.frequency.exponentialRampToValueAtTime(1500, t0 + 0.32);
  g1.gain.setValueAtTime(0.035, t0);
  g1.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
  osc.connect(g1).connect(fireCtx.destination);
  osc.start(t0); osc.stop(t0 + 0.36);
  // Explosão grave
  const buf = fireCtx.createBuffer(1, fireCtx.sampleRate * 0.8, fireCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.6);
  const src = fireCtx.createBufferSource(); src.buffer = buf;
  const filtro = fireCtx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(2600, t0 + 0.34);
  filtro.frequency.exponentialRampToValueAtTime(140, t0 + 1.05);
  const g2 = fireCtx.createGain();
  g2.gain.setValueAtTime(forca, t0 + 0.34);
  g2.gain.exponentialRampToValueAtTime(0.001, t0 + 1.15);
  src.connect(filtro).connect(g2).connect(fireCtx.destination);
  src.start(t0 + 0.34);
  // Estalinhos depois da explosão
  for (let i = 0; i < 14; i++) {
    const t = t0 + 0.55 + Math.random() * 0.8;
    const o = fireCtx.createOscillator();
    const g = fireCtx.createGain();
    o.type = "square"; o.frequency.value = 2200 + Math.random() * 2600;
    g.gain.setValueAtTime(0.028, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    o.connect(g).connect(fireCtx.destination);
    o.start(t); o.stop(t + 0.05);
  }
}
document.getElementById("fireBtn").addEventListener("click", () => {
  try {
    fireCtx = fireCtx || new (window.AudioContext || window.webkitAudioContext)();
    fireCtx.resume();
    [0, 1.5, 3.0].forEach((onda) => {
      for (let i = 0; i < 6; i++) somExplosao(onda + i * 0.09, 0.34);
    });
  } catch (e) {}
});

// Clique estilo jogo em qualquer lugar da página
addEventListener("pointerdown", (e) => {
  if (e.target.closest("button,.botao,.links-grade a")) return; // botões já têm o som deles
  try {
    clickCtx = clickCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = clickCtx.currentTime;
    const osc = clickCtx.createOscillator();
    const gain = clickCtx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(990, t + 0.06);
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain).connect(clickCtx.destination);
    osc.start(t); osc.stop(t + 0.09);
  } catch (err) {}
});

// Mahoraga encostado na lateral (easter egg)
// Causa antiga do "aparece seco": a imagem era criada na hora do
// gatilho e a transição rodava antes de ela carregar/decodificar.
// Agora ela nasce com a página, pré-carregada, e entra/sai via WAAPI.
const mahoragaParede = document.createElement("img");
mahoragaParede.id = "mahoraga-parede";
mahoragaParede.src = "mahoraga-parede.png";
mahoragaParede.alt = "";
mahoragaParede.setAttribute("aria-hidden", "true");
document.body.appendChild(mahoragaParede);
if (mahoragaParede.decode) mahoragaParede.decode().catch(() => {});
let paredeRespira = null, paredeAnim = null, paredeTimer = null;
function mostrarMahoragaParede(duracaoMs) {
  clearTimeout(paredeTimer);
  if (paredeRespira) { paredeRespira.cancel(); paredeRespira = null; }
  if (paredeAnim) paredeAnim.cancel();
  mahoragaParede.style.visibility = "visible";
  // entrada: desliza da direita pra dentro, com fade e leve overshoot
  paredeAnim = mahoragaParede.animate([
    { transform: "translateX(115%)", opacity: 0, filter: "blur(10px) drop-shadow(-14px 0 26px rgba(122,51,255,.45))" },
    { transform: "translateX(-2.5%)", opacity: 1, filter: "blur(0) drop-shadow(-14px 0 26px rgba(122,51,255,.45))", offset: .78 },
    { transform: "translateX(0)", opacity: 1, filter: "blur(0) drop-shadow(-14px 0 26px rgba(122,51,255,.45))" }
  ], { duration: 1250, easing: "cubic-bezier(.2,.9,.25,1)", fill: "forwards" });
  paredeAnim.onfinish = () => {
    // respirando/levitando de leve enquanto fica encostado
    paredeRespira = mahoragaParede.animate([
      { transform: "translateX(0) translateY(0)" },
      { transform: "translateX(0) translateY(-7px)" },
      { transform: "translateX(0) translateY(0)" }
    ], { duration: 3400, iterations: Infinity, easing: "ease-in-out" });
  };
  paredeTimer = setTimeout(esconderMahoragaParede, duracaoMs || 9500);
}
function esconderMahoragaParede() {
  clearTimeout(paredeTimer);
  if (paredeRespira) { paredeRespira.cancel(); paredeRespira = null; }
  if (paredeAnim) paredeAnim.cancel();
  // saída: dissolve com blur deslizando de volta pra parede
  paredeAnim = mahoragaParede.animate([
    { transform: "translateX(0)", opacity: 1, filter: "blur(0) drop-shadow(-14px 0 26px rgba(122,51,255,.45))" },
    { transform: "translateX(38%)", opacity: 0, filter: "blur(16px) drop-shadow(-14px 0 26px rgba(122,51,255,.6))" }
  ], { duration: 1550, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" });
  paredeAnim.onfinish = () => { mahoragaParede.style.visibility = "hidden"; };
}


// Logo: clique não volta ao topo; 5 toques rápidos no toque chamam o easter egg
(function logoToques() {
  var logo = document.querySelector(".marca");
  if (!logo) return;
  var toques = 0, ultimo = 0;
  logo.addEventListener("click", function (e) {
    e.preventDefault();
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    var agora = Date.now();
    toques = (agora - ultimo < 900) ? toques + 1 : 1;
    ultimo = agora;
    if (toques >= 5) {
      toques = 0;
      "mahoraga".split("").forEach(function (k) { dispatchEvent(new KeyboardEvent("keydown", { key: k })); });
    }
  });
  var rodapeBtn = document.getElementById("btnAdaptarRodape");
  if (rodapeBtn) rodapeBtn.addEventListener("click", function () {
    if (typeof contarAdaptacao === "function") contarAdaptacao(1);
    if (typeof girarRoda === "function") girarRoda();
    if (typeof somDaRoda === "function") somDaRoda();
  });
})();

// ===== Recursos novos (2026-12-20): contador, visualizador, JJK, Konami, Ano Novo =====

// 1) Contador de adaptações (salvo no navegador)
function mostrarAdaptacoes(n) {
  const el = document.getElementById("adaptCounterText");
  if (el) el.innerHTML = "Mahoraga já se adaptou <strong>" + n + "</strong> " + (n === 1 ? "vez" : "vezes") + " neste site";
}
function contarAdaptacao(qtd) {
  qtd = (typeof qtd === "number" && qtd > 0) ? qtd : 1;
  let n = 0;
  try {
    n = parseInt(localStorage.getItem("dovale-adaptacoes") || "0", 10) || 0;
    n += qtd;
    localStorage.setItem("dovale-adaptacoes", String(n));
  } catch (e) { n += qtd; }
  mostrarAdaptacoes(n);
  const box = document.querySelector(".adapt-counter");
  if (box) { box.classList.remove("pulse"); void box.offsetWidth; box.classList.add("pulse"); }
}
try { mostrarAdaptacoes(parseInt(localStorage.getItem("dovale-adaptacoes") || "0", 10) || 0); } catch (e) {}
// Botão Adaptar também conta como adaptação
document.getElementById("adaptBtn").addEventListener("click", () => contarAdaptacao(1)); // botão vale +1

// 2) Visualizador de música: barrinhas reagindo ao áudio das 5 faixas
(function visualizador() {
  const canvas = document.getElementById("viz");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dados = new Uint8Array(128);
  function desenhar(t) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && (canvas.width !== w * dpr || canvas.height !== h * dpr)) {
      canvas.width = w * dpr; canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const barras = 36, bw = w / barras;
    const tocando = typeof analyserNode !== "undefined" && analyserNode && typeof beatTimer !== "undefined" && beatTimer;
    if (tocando) analyserNode.getByteFrequencyData(dados);
    for (let i = 0; i < barras; i++) {
      let v;
      if (tocando) v = dados[Math.floor(Math.pow(i / barras, 1.6) * 90)] / 255;
      else v = 0.06 + 0.03 * Math.sin(t / 700 + i * 0.55); // repouso discreto
      const bh = Math.max(3, v * (h - 6));
      const grad = ctx.createLinearGradient(0, h, 0, h - bh);
      grad.addColorStop(0, "#7322ff"); grad.addColorStop(0.6, "#9d4dff"); grad.addColorStop(1, "#ff4dd6");
      ctx.fillStyle = grad;
      ctx.shadowColor = "rgba(157,77,255,.7)"; ctx.shadowBlur = tocando ? 10 : 3;
      const x = i * bw + bw * 0.18, largura = bw * 0.64;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, h - bh, largura, bh, 4); else ctx.rect(x, h - bh, largura, bh);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(desenhar);
  }
  requestAnimationFrame(desenhar);
})();

// 4) Segundo easter egg: código Konami -> confete roxo + bonequinho dançando
(function konami() {
  const seq = ["arrowup","arrowup","arrowdown","arrowdown","arrowleft","arrowright","arrowleft","arrowright","b","a"];
  let pos = 0, festejando = false;
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === seq[pos] && k.startsWith("arrow")) e.preventDefault(); // não rola a página no meio do código
    pos = (k === seq[pos]) ? pos + 1 : (k === seq[0] ? 1 : 0);
    if (pos === seq.length) { pos = 0; festaKonami(); }
  });
  function festaKonami() {
    if (festejando) return;
    festejando = true;
    // bonequinho dançando
    const img = document.createElement("img");
    img.src = "bonequinho-musculo.png"; img.alt = ""; img.className = "bonequinho-danca";
    document.body.appendChild(img);
    // entrada pulando pra dentro da tela (WAAPI; a dança do CSS assume depois)
    const entradaKonami = img.animate([
      { transform: "translateY(90px) rotate(-10deg) scale(.7)", opacity: 0 },
      { transform: "translateY(-14px) rotate(4deg) scale(1.04)", opacity: 1, offset: .72 },
      { transform: "translateY(0) rotate(0) scale(1)", opacity: 1 }
    ], { duration: 750, easing: "cubic-bezier(.2,.9,.3,1.3)" });
    entradaKonami.onfinish = () => entradaKonami.cancel();
    const msg = document.getElementById("adaptMsg");
    if (msg) msg.textContent = "Código Konami! O bonequinho entrou na festa. 🎉";
    // som de festa: arpejo subindo reaproveitando o ctx de clique
    try {
      clickCtx = clickCtx || new (window.AudioContext || window.webkitAudioContext)();
      clickCtx.resume();
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => {
        const t = clickCtx.currentTime + i * 0.11;
        const osc = clickCtx.createOscillator(), g = clickCtx.createGain();
        osc.type = "square"; osc.frequency.value = f;
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(g).connect(clickCtx.destination);
        osc.start(t); osc.stop(t + 0.18);
      });
    } catch (e) {}
    // confete roxo em canvas
    const canvas = document.createElement("canvas");
    canvas.className = "confete-canvas";
    canvas.width = innerWidth; canvas.height = innerHeight;
    document.body.appendChild(canvas);
    requestAnimationFrame(() => { canvas.style.opacity = "1"; });
    const ctx = canvas.getContext("2d");
    const cores = ["#9d4dff", "#ff4dd6", "#7322ff", "#ff00c8", "#f000bb", "#ffffff"];
    const pecas = Array.from({ length: 220 }, () => ({
      x: Math.random() * innerWidth, y: -30 - Math.random() * innerHeight * 0.7,
      w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
      vy: 2 + Math.random() * 3.4, vx: -1.4 + Math.random() * 2.8,
      rot: Math.random() * Math.PI, vr: -0.14 + Math.random() * 0.28,
      cor: cores[Math.floor(Math.random() * cores.length)],
    }));
    const inicio = performance.now();
    const DUR = 6800;
    setTimeout(() => {
      canvas.classList.add("saindo");
      // saída animada: para a dança e dissolve descendo
      img.style.animation = "none";
      img.animate([
        { transform: "translateY(0) rotate(0)", opacity: 1 },
        { transform: "translateY(80px) rotate(-9deg) scale(.85)", opacity: 0 }
      ], { duration: 850, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" });
    }, DUR - 900);
    (function cair(agora) {
      const t = agora - inicio;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = t < 600 ? t / 600 : (t > DUR - 900 ? Math.max(0, (DUR - t) / 900) : 1);
      for (const p of pecas) {
        p.x += p.vx + Math.sin(agora / 320 + p.rot) * 0.9;
        p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.cor; ctx.shadowColor = p.cor; ctx.shadowBlur = 8;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (agora - inicio < DUR) requestAnimationFrame(cair);
      else { canvas.remove(); img.remove(); festejando = false; }
    })(inicio);
  }
})();

// 5) Modo Ano Novo: tema dourado/roxo + contagem pra virada + fogos à meia-noite
(function anoNovo() {
  const btn = document.getElementById("anoNovoBtn");
  let alvo = proximaVirada();
  let restanteAnterior = alvo - new Date();
  function proximaVirada() {
    const agora = new Date();
    return new Date(agora.getFullYear() + 1, 0, 1, 0, 0, 0);
  }
  if (btn) btn.addEventListener("click", () => {
    const ligar = !document.body.classList.contains("theme-ano-novo");
    document.body.classList.remove("theme-natal","theme-azul","theme-verde","theme-laser","theme-laranja");
    if (typeof nevando !== "undefined") nevando = false;
    document.body.classList.toggle("theme-ano-novo", ligar);
  });
  const el = (id) => document.getElementById(id);
  setInterval(() => {
    const agora = new Date();
    let restante = alvo - agora;
    if (restante <= 0 && restanteAnterior > 0) {
      // Virou o ano com a página aberta: fogos automáticos
      const fireBtn = document.getElementById("fireBtn");
      if (fireBtn) fireBtn.click();
      const msg = document.getElementById("adaptMsg");
      if (msg) msg.textContent = "Feliz Ano Novo! 🎆 Que a roda gire a seu favor.";
      alvo = proximaVirada();
      restante = alvo - agora;
    }
    restanteAnterior = restante;
    const d = Math.floor(restante / 86400000);
    const h = Math.floor(restante / 3600000) % 24;
    const m = Math.floor(restante / 60000) % 60;
    const s = Math.floor(restante / 1000) % 60;
    if (el("anD")) { el("anD").textContent = d; el("anH").textContent = h; el("anM").textContent = m; el("anS").textContent = s; }
  }, 1000);
})();


/* Canal do YouTube sem chave: feed publico (RSS) via proxy CORS.
   Atualiza o ultimo video e lista os anteriores sozinho. */
(function(){
  var CHANNEL_ID='UCctw1pwUJPPvg9vWauqsDHg';
  var feed='https://www.youtube.com/feeds/videos.xml?channel_id='+CHANNEL_ID;
  var proxies=[
    'https://api.allorigins.win/raw?url='+encodeURIComponent(feed),
    'https://api.codetabs.com/v1/proxy?quest='+encodeURIComponent(feed)
  ];
  function fmtViews(n){n=+n;if(!n&&n!==0)return'';return n.toLocaleString('pt-BR')+' visualizações';}
  function fmtDate(s){var d=new Date(s);if(isNaN(d))return'';
    var dias=Math.floor((Date.now()-d)/86400000);
    if(dias<=0)return'hoje';if(dias===1)return'ontem';
    if(dias<30)return'há '+dias+' dias';
    if(dias<365){var m=Math.floor(dias/30);return'há '+m+(m===1?' mês':' meses');}
    var a=Math.floor(dias/365);return'há '+a+(a===1?' ano':' anos');}
  function txt(el,tag){var e=el.getElementsByTagName(tag)[0];return e?e.textContent:'';}
  function apply(xml){
    var doc=new DOMParser().parseFromString(xml,'text/xml');
    var entries=doc.getElementsByTagName('entry');
    if(!entries.length)return false;
    var vids=[];
    for(var i=0;i<entries.length&&i<6;i++){
      var e=entries[i];
      var id=txt(e,'yt:videoId')||txt(e,'videoId');
      if(!id){var l=e.getElementsByTagName('link')[0];var m=l&&/v=([\w-]{11})/.exec(l.getAttribute('href')||'');id=m?m[1]:'';}
      if(!id)continue;
      var stats=e.getElementsByTagName('media:statistics')[0];
      vids.push({id:id,title:txt(e,'title'),published:txt(e,'published'),
        views:stats?stats.getAttribute('views'):''});
    }
    if(!vids.length)return false;
    var v=vids[0];
    var ifr=document.getElementById('canalLatestIframe');
    var tit=document.getElementById('canalLatestTitle');
    var meta=document.getElementById('canalLatestMeta');
    var link=document.getElementById('canalLatestLink');
    if(ifr)ifr.src='https://www.youtube-nocookie.com/embed/'+v.id;
    if(tit)tit.textContent=v.title;
    if(meta)meta.textContent=[fmtViews(v.views),fmtDate(v.published)].filter(Boolean).join(' · ');
    if(link)link.href='https://www.youtube.com/watch?v='+v.id;
    var breve=document.getElementById('videoBreve');
    if(breve&&(vids.length>=6||vids.some(function(x){return /madrugada|hub/i.test(x.title);})))breve.style.display='none';
    var extra=document.getElementById('canalExtra');
    if(extra&&vids.length>1){
      extra.innerHTML=vids.slice(1).map(function(x){
        return '<a class="card glass tilt canal-mini" href="https://www.youtube.com/watch?v='+x.id+'" target="_blank" rel="noopener">'
          +'<img src="https://i.ytimg.com/vi/'+x.id+'/hqdefault.jpg" alt="" loading="lazy">'
          +'<h3>'+x.title.replace(/</g,'&lt;')+'</h3>'
          +'<small>'+[fmtViews(x.views),fmtDate(x.published)].filter(Boolean).join(' · ')+'</small></a>';
      }).join('');
    }
    return true;
  }
  function tryProxy(i){
    if(i>=proxies.length)return;
    fetch(proxies[i]).then(function(r){return r.text();})
      .then(function(t){if(!apply(t))tryProxy(i+1);})
      .catch(function(){tryProxy(i+1);});
  }
  if(document.getElementById('canalLatestTitle'))tryProxy(0);
})();

// ===== Mini-jogo: Pegue a Adaptacao =====
(function jogoAdaptacao() {
  const arena = document.getElementById("jogoArena");
  const roda = document.getElementById("jogoRoda");
  const overlay = document.getElementById("jogoOverlay");
  const msg = document.getElementById("jogoMsg");
  const startBtn = document.getElementById("jogoStart");
  const elTempo = document.getElementById("jogoTempo");
  const elPontos = document.getElementById("jogoPontos");
  const elRecorde = document.getElementById("jogoRecorde");
  if (!arena || !roda) return;
  // desenha a rodinha em SVG (8 raios com bolinhas, igual a Roda do Dharma)
  let svg = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="15" fill="none" stroke="#ff4dd6" stroke-width="5"/><circle cx="50" cy="50" r="5" fill="#ff00c8"/>';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x1 = 50 + Math.cos(a) * 15, y1 = 50 + Math.sin(a) * 15;
    const x2 = 50 + Math.cos(a) * 38, y2 = 50 + Math.sin(a) * 38;
    const bx = 50 + Math.cos(a) * 44, by = 50 + Math.sin(a) * 44;
    svg += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#9d4dff" stroke-width="6" stroke-linecap="round"/>' +
           '<circle cx="' + bx + '" cy="' + by + '" r="6" fill="#ff4dd6"/>';
  }
  roda.innerHTML = svg + "</svg>";
  let recorde = 0;
  try { recorde = parseInt(localStorage.getItem("dovale-jogo-recorde") || "0", 10) || 0; } catch (e) {}
  elRecorde.textContent = recorde;
  let jogando = false, pontos = 0, tempo = 30, timer = null, fuga = null;
  function fugir() {
    const w = arena.clientWidth, h = arena.clientHeight, s = roda.offsetWidth;
    roda.style.left = (s / 2 + Math.random() * (w - s)) + "px";
    roda.style.top = (s / 2 + Math.random() * (h - s)) + "px";
  }
  function titulo(p) {
    if (p >= 45) return "MAHORAGA SUPREMO 👑";
    if (p >= 35) return "Adaptador Lendário 🔥";
    if (p >= 25) return "Adaptador Brabo 💪";
    if (p >= 15) return "Adaptador em evolução 🌀";
    return "Adaptador Iniciante 🌱";
  }
  function fim() {
    jogando = false;
    clearInterval(timer); clearInterval(fuga);
    const novoRecorde = pontos > recorde;
    if (novoRecorde) {
      recorde = pontos; elRecorde.textContent = recorde;
      try { localStorage.setItem("dovale-jogo-recorde", String(recorde)); } catch (e) {}
    }
    msg.innerHTML = "Tempo! Você pegou <strong>" + pontos + "</strong> adaptações.<br>" + titulo(pontos) + (novoRecorde && pontos > 0 ? "<br>🏆 Novo recorde!" : "");
    startBtn.textContent = "↻ Jogar de novo";
    overlay.classList.remove("oculto");
  }
  startBtn.addEventListener("click", () => {
    pontos = 0; tempo = 30; jogando = true;
    elPontos.textContent = "0"; elTempo.textContent = "30";
    overlay.classList.add("oculto");
    fugir();
    clearInterval(timer); clearInterval(fuga);
    timer = setInterval(() => { tempo--; elTempo.textContent = tempo; if (tempo <= 0) fim(); }, 1000);
    fuga = setInterval(() => { if (jogando) fugir(); }, 900); // foge sozinha tambem
    roda.style.width = roda.style.height = "";
  });
  roda.addEventListener("click", (e) => {
    if (!jogando) return;
    pontos++; elPontos.textContent = pontos;
    // dificuldade: a cada 10 pontos ela encolhe um pouco e foge mais rapido
    const nivel = Math.floor(pontos / 10);
    const tam = Math.max(52, 84 - nivel * 8);
    roda.style.width = roda.style.height = tam + "px";
    clearInterval(fuga);
    fuga = setInterval(() => { if (jogando) fugir(); }, Math.max(380, 900 - nivel * 130));
    if (typeof contarAdaptacao === "function") contarAdaptacao(1);
    const mais = document.createElement("span");
    mais.className = "jogo-mais"; mais.textContent = "+1";
    const r = arena.getBoundingClientRect();
    mais.style.left = (e.clientX - r.left - 8) + "px";
    mais.style.top = (e.clientY - r.top - 14) + "px";
    arena.appendChild(mais);
    setTimeout(() => mais.remove(), 720);
    fugir();
  });
})();

// ===== Supabase (banco do Hub) — só liga se o config.js tiver as chaves =====
window.HubSupabase = null;
try {
  const cfg = window.HUB_CONFIG || {};
  if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase && window.supabase.createClient) {
    window.HubSupabase = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }
} catch (e) { window.HubSupabase = null; }

// ===== Mural de recados (com filtro de palavreado) =====
(function mural() {
  const form = document.getElementById("muralForm");
  const grid = document.getElementById("muralGrid");
  const aviso = document.getElementById("muralAviso");
  if (!form || !grid) return;
  const CHAVE = "dovale-mural";
  const sementes = [
    { nome: "Mahoraga 🌀", msg: "Primeiro recado do mural: eu me adaptei a esse site inteiro. Quem pode, pode.", data: "20/12/2026" },
    { nome: "Luizão", msg: "Funciona não. Pode voltar a dormir.", data: "20/12/2026" },
  ];
  function carregar() {
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (bruto) return JSON.parse(bruto);
    } catch (e) {}
    return sementes.slice();
  }
  function salvar(lista) { try { localStorage.setItem(CHAVE, JSON.stringify(lista.slice(0, 60))); } catch (e) {} }
  function escapar(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  let listaRemota = null; // recados vindos do banco (quando o Supabase está ligado)
  function desenhar() {
    const lista = listaRemota || carregar();
    if (!lista.length) {
      grid.innerHTML = '<div class="mural-card"><strong>Mural novinho ✨</strong><p>Seja a primeira pessoa a deixar um recado aqui.</p></div>';
      return;
    }
    grid.innerHTML = lista.map((r) =>
      '<div class="mural-card"><strong>' + escapar(r.nome) + "</strong><p>" + escapar(r.msg) + "</p><small>" + escapar(r.data || "") + "</small></div>"
    ).join("");
  }
  async function carregarRemoto() {
    if (!window.HubSupabase) return false;
    try {
      const { data, error } = await window.HubSupabase
        .from("mural").select("id, nome, recado, created_at")
        .order("created_at", { ascending: false }).limit(60);
      if (error || !data) return false;
      listaRemota = data.map((r) => ({
        nome: r.nome, msg: r.recado,
        data: new Date(r.created_at).toLocaleDateString("pt-BR"),
      }));
      desenhar();
      return true;
    } catch (e) { return false; }
  }
  // filtro: normaliza acento, leetspeak e espacos pra ninguem disfarcar palavreado
  const proibidas = ["caralho","porra","puta","puto","merda","bosta","foda","foder","fodase","cuzao","buceta","pica","piroca","rola","xoxota","viado","bicha","corno","arrombado","desgracado","filhodaputa","fdp","vtnc","vsf","pqp","krl","cacete","bucet","pau no cu","tomar no cu","vai se foder","se fode","otario","idiota","imbecil","retardado","nazista","hitler","macaco preto","preto fedido","se mata","suicid","cu","bct","kct","prr","crl","fdc","arrombada","vadia","piranha","galinha","safada","safado","tesao","sexo","nudes","onlyfans","aposta","cassino","bet365","pix gratis","ganhe dinheiro"];
  function normalizar(t) {
    return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a")
      .replace(/5/g, "s").replace(/7/g, "t").replace(/@/g, "a").replace(/\$/g, "s");
  }
  function temPalavreado(t) {
    const norm = normalizar(t);
    const compacto = norm.replace(/[^a-z]/g, "").replace(/(.)\1{2,}/g, "$1$1");
    if (/(https?:|www\.|\.com|\.br|discord\.gg)/.test(norm)) return true; // sem link/spam
    return proibidas.some((p) => {
      const pc = p.replace(/[^a-z]/g, "");
      return compacto.includes(pc) || new RegExp("(^|[^a-z])" + p.replace(/ /g, "\\s+") + "([^a-z]|$)").test(norm);
    });
  }
  let ultimoEnvio = 0;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = document.getElementById("muralNome").value.trim();
    const texto = document.getElementById("muralMsg").value.trim();
    aviso.className = "mural-aviso";
    if (nome.length < 2 || texto.length < 2) { aviso.textContent = "Escreve seu nome e um recadinho de verdade, vai. 😅"; aviso.classList.add("erro"); return; }
    if (Date.now() - ultimoEnvio < 8000) { aviso.textContent = "Calma aí, um recado de cada vez. Espera uns segundinhos. ⏳"; aviso.classList.add("erro"); return; }
    if (temPalavreado(nome) || temPalavreado(texto)) {
      aviso.textContent = "Ôpa! O Mahoraga barrou esse recado: nada de palavreado nem link no mural. Reescreve bonitinho que passa. 🌀";
      aviso.classList.add("erro");
      form.classList.remove("treme"); void form.offsetWidth; form.classList.add("treme");
      return;
    }
    ultimoEnvio = Date.now();
    document.getElementById("muralMsg").value = "";
    aviso.textContent = "Recado marcado no mural! Valeu pela visita. 💜";
    aviso.classList.add("ok");
    if (window.HubSupabase) {
      // mostra na hora e confirma com o banco em seguida
      if (!listaRemota) listaRemota = [];
      listaRemota.unshift({ nome: nome, msg: texto, data: new Date().toLocaleDateString("pt-BR") });
      desenhar();
      window.HubSupabase.from("mural").insert({ nome: nome, recado: texto })
        .then(({ error }) => {
          if (error) {
            aviso.className = "mural-aviso erro";
            aviso.textContent = "Ih, o recado não chegou no banco. Tenta de novo daqui a pouco. 😅";
          }
          carregarRemoto();
        })
        .catch(() => carregarRemoto());
    } else {
      const lista = carregar();
      lista.unshift({ nome: nome, msg: texto, data: new Date().toLocaleDateString("pt-BR") });
      salvar(lista); desenhar();
    }
  });
  desenhar();
  carregarRemoto();
  window.__redesenharMural = () => { desenhar(); carregarRemoto(); };
})();

// ===== Modo Festa: rave roxa com lasers =====
(function modoFesta() {
  const btn = document.getElementById("festaBtn");
  if (!btn) return;
  let ligado = false, raf = null, intervalos = [], canvas = null, disco = null, flash = null, bonequinho = null, ligouMusica = false;
  function criarCanvas() {
    canvas = document.createElement("canvas");
    canvas.className = "lasers-canvas";
    canvas.width = innerWidth; canvas.height = innerHeight;
    document.body.appendChild(canvas);
    const _cv = canvas; requestAnimationFrame(() => { if (_cv.isConnected) _cv.classList.add("ativo"); });
    const ctx = canvas.getContext("2d");
    const cores = ["#ff4dd6", "#9d4dff", "#f000bb", "#f000bb", "#ff00c8", "#4ade80"];
    function desenhar(t) {
      if (!ligado) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";
      const origens = [
        { x: 0, y: 0 }, { x: canvas.width, y: 0 },
        { x: canvas.width / 2, y: -20 },
        { x: 0, y: canvas.height }, { x: canvas.width, y: canvas.height },
      ];
      origens.forEach((o, i) => {
        for (let j = 0; j < 3; j++) {
          const ang = Math.sin(t / (620 + i * 130 + j * 210) + i * 1.7 + j * 2.1) * 1.15 + (o.y > canvas.height / 2 ? -Math.PI / 2 : Math.PI / 2);
          const comp = Math.hypot(canvas.width, canvas.height);
          const x2 = o.x + Math.cos(ang) * comp, y2 = o.y + Math.sin(ang) * comp;
          const cor = cores[(i + j + Math.floor(t / 900)) % cores.length];
          ctx.strokeStyle = cor; ctx.shadowColor = cor; ctx.shadowBlur = 6;
          ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.globalAlpha = 0.9; ctx.lineWidth = 1.2; ctx.strokeStyle = "#ffffff";
          ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(x2, y2); ctx.stroke();
        }
        ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; ctx.shadowColor = "#ff4dd6"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(o.x, o.y, 5, 0, Math.PI * 2); ctx.fill();
      });
      // feixes de luz de palco varrendo
      for (let i = 0; i < 4; i++) {
        const cx = canvas.width * (0.15 + i * 0.23) + Math.sin(t / 800 + i * 2) * canvas.width * 0.16;
        const grad = ctx.createLinearGradient(cx, 0, cx, canvas.height);
        grad.addColorStop(0, "rgba(255,0,200,.20)"); grad.addColorStop(1, "rgba(255,0,200,0)");
        ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(cx - 14, 0); ctx.lineTo(cx + 14, 0);
        ctx.lineTo(cx + canvas.width * 0.09, canvas.height); ctx.lineTo(cx - canvas.width * 0.09, canvas.height);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      raf = requestAnimationFrame(desenhar);
    }
    raf = requestAnimationFrame(desenhar);
  }
  function confeteContinuo() {
    const c = document.createElement("canvas");
    c.className = "confete-canvas"; c.style.zIndex = "58";
    c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    requestAnimationFrame(() => { c.style.opacity = "1"; });
    const ctx = c.getContext("2d");
    const cores = ["#9d4dff", "#ff4dd6", "#f000bb", "#ff00c8", "#f000bb", "#4ade80", "#ffffff"];
    const pecas = Array.from({ length: 85 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
      vy: 2 + Math.random() * 3.2, vx: -1.2 + Math.random() * 2.4,
      rot: Math.random() * Math.PI, vr: -0.14 + Math.random() * 0.28,
      cor: cores[Math.floor(Math.random() * cores.length)],
    }));
    (function cair() {
      if (!ligado) { c.remove(); return; }
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of pecas) {
        p.x += p.vx + Math.sin(performance.now() / 320 + p.rot) * 0.9;
        p.y += p.vy; p.rot += p.vr;
        if (p.y > innerHeight + 30) { p.y = -30; p.x = Math.random() * innerWidth; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.cor;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      requestAnimationFrame(cair);
    })();
  }
  function ligar() {
    ligado = true;
    document.body.classList.add("modo-festa");
    btn.classList.add("ativo");
    criarCanvas();
    confeteContinuo();
    disco = document.createElement("div"); disco.className = "disco-ball";
    document.body.appendChild(disco);
    const _disco = disco; requestAnimationFrame(() => { if (_disco.isConnected) _disco.classList.add("ativo"); });
    flash = document.createElement("div"); flash.className = "festa-flash";
    document.body.appendChild(flash);
    intervalos.push(setInterval(() => { flash.classList.remove("pisca"); void flash.offsetWidth; flash.classList.add("pisca"); }, 1580));
    bonequinho = document.createElement("img");
    bonequinho.src = "bonequinho-musculo.png"; bonequinho.alt = ""; bonequinho.className = "bonequinho-danca";
    document.body.appendChild(bonequinho);
    // fogos de tempos em tempos
    const fireBtn = document.getElementById("fireBtn");
    if (fireBtn) { fireBtn.click(); intervalos.push(setInterval(() => fireBtn.click(), 9000)); }
    // hard techno tocando (se ja estiver tocando outra faixa, nao mexe)
    ligouMusica = false;
    if (typeof beatTimer === "undefined" || !beatTimer) {
      const hardBtn = document.querySelector('[data-track="hard"]');
      if (hardBtn) hardBtn.click();
      const playBtn = document.getElementById("playBtn");
      if (playBtn) { playBtn.click(); ligouMusica = true; }
    }
    const msg = document.getElementById("adaptMsg");
    if (msg) msg.textContent = "MODO FESTA LIGADO! Rave roxa no Hub inteiro. 🪩";
  }
  function desligar() {
    ligado = false;
    document.body.classList.remove("modo-festa");
    btn.classList.remove("ativo");
    intervalos.forEach(clearInterval); intervalos = [];
    if (raf) cancelAnimationFrame(raf);
    [canvas, disco, flash, bonequinho].forEach((el) => { if (el) el.remove(); });
    canvas = disco = flash = bonequinho = null;
    if (ligouMusica) { const playBtn = document.getElementById("playBtn"); if (playBtn && beatTimer) playBtn.click(); ligouMusica = false; }
    const msg = document.getElementById("adaptMsg");
    if (msg) msg.textContent = "Modo festa desligado. A rave acabou... por enquanto. 😌";
  }
  btn.addEventListener("click", () => { ligado ? desligar() : ligar(); });
  addEventListener("resize", () => { if (canvas) { canvas.width = innerWidth; canvas.height = innerHeight; } });
})();

// ===== Motor do editor visual (usado pelo painel admin separado) =====
// O painel em si mora no admin.html. Aqui ficam só as ferramentas de
// editar texto e mover elementos, que o admin aciona dentro do iframe,
// mais a aplicação dos textos/posições salvos (banco ou navegador).
(function hubEditor() {
  const CHAVE_TEXTOS = "dovale-textos-editados-v4";
  const CHAVE_TEXTOS_ANTIGA = "dovale-textos-editados-v2";
  const CHAVE_POS = "hub-posicoes-v2";
  // callbacks que o admin.html pode definir para salvar no banco;
  // sem callback, salva no navegador (modo local)
  const ganchos = { salvarTextos: null, salvarPosicoes: null };

  function caminhoEl(el) {
    const partes = [];
    let atual = el;
    while (atual && atual !== document.body) {
      const pai = atual.parentElement;
      if (!pai) break;
      const irmaos = Array.from(pai.children).filter((c) => c.tagName === atual.tagName);
      partes.unshift(atual.tagName.toLowerCase() + ":nth-of-type(" + (irmaos.indexOf(atual) + 1) + ")");
      atual = pai;
    }
    return partes.join(">");
  }
  function porCaminho(cam) {
    try { return document.body.querySelector(":scope > " + cam); } catch (e) { return null; }
  }

  // ---------- Textos editáveis ----------
  function editaveis() {
    const sel = "main h1, main h2, main h3, main h4, main p, main li, main small, main strong, main .tag, main .botao, main button, main a, main span, main .etiqueta, main .adesivo, footer p, header nav a, header .marca span";
    const todos = Array.from(document.querySelectorAll(sel)).filter((el) =>
      !el.closest(".admin-barra") && !el.closest("#muralGrid") && !el.closest("#canalExtra") && !el.closest(".jogo-arena") && !el.closest(".contagem") && el.id !== "trackDesc" && el.id !== "adaptCounterText" && el.id !== "adaptMsg" && el.id !== "heroBadge" &&
      el.id !== "typed" && el.textContent.trim().length > 0);
    // sem aninhar: se o pai já é editável, o filho não entra separado
    return todos.filter((el) => !todos.some((outro) => outro !== el && outro.contains(el)));
  }
  function coletarTextos() {
    const salvos = { __versao: "v2" };
    editaveis().forEach((el) => { salvos[caminhoEl(el)] = el.innerHTML; });
    return salvos;
  }
  function aplicarTextos(salvos) {
    if (!salvos || typeof salvos !== "object" || salvos.__versao !== "v2") return;
    Object.keys(salvos).forEach((cam) => {
      const el = porCaminho(cam);
      if (el && typeof salvos[cam] === "string") el.innerHTML = salvos[cam];
    });
  }
  function aplicarTextosLocais() {
    try {
      const bruto = localStorage.getItem(CHAVE_TEXTOS);
      if (bruto) { aplicarTextos(JSON.parse(bruto)); return; }
      // migração do formato antigo (por número de ordem)
      // formato antigo era do estilo anterior: não reaplica na estrutura nova
    } catch (e) {}
  }
  let fotoTextos = null;
  function barraEdicao(mostrar) {
    let barra = document.querySelector(".admin-barra-editar");
    if (!mostrar) { if (barra) barra.remove(); return; }
    if (barra) return;
    barra = document.createElement("div");
    barra.className = "admin-barra admin-barra-editar";
    barra.innerHTML = '<span>✏️ Editando textos</span>' +
      '<button id="barraSalvar">💾 Salvar</button>' +
      '<button id="barraCancelar">✕ Cancelar</button>';
    document.body.appendChild(barra);
    barra.querySelector("#barraSalvar").addEventListener("click", async () => {
      const salvos = coletarTextos();
      try { localStorage.setItem(CHAVE_TEXTOS, JSON.stringify(salvos)); } catch (e) {}
      fotoTextos = null;
      desligarEdicao();
      if (ganchos.salvarTextos) await ganchos.salvarTextos(salvos);
      else alert("Textos salvos neste navegador. 💾");
    });
    barra.querySelector("#barraCancelar").addEventListener("click", () => {
      if (fotoTextos) aplicarTextos(fotoTextos);
      fotoTextos = null;
      desligarEdicao();
    });
  }
  function ligarEdicao() {
    desligarMover(true);
    fotoTextos = coletarTextos();
    editaveis().forEach((el) => el.setAttribute("contenteditable", "true"));
    document.body.classList.add("editando");
    barraEdicao(true);
  }
  function desligarEdicao() {
    document.body.classList.remove("editando");
    editaveis().forEach((el) => el.removeAttribute("contenteditable"));
    barraEdicao(false);
  }
  // enquanto edita, clique em botão/link não dispara a ação, só posiciona o cursor
  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("editando")) return;
    if (e.target.closest(".admin-barra")) return;
    const alvo = e.target.closest("a, button");
    if (alvo) e.preventDefault();
  }, true);

  // ---------- Mover elementos ----------
  const SEL_MOVIVEL = "header, header .marca, header nav a, header .acao-btn, main section, main article, main figure, main .peca, main .projeto, main .arte, main .video-card, main .player, main .jogo-box, main .mural-card, main .links-grade a, main h1, main h2, main h3, main h4, main p, main li, main small, main strong, main .tag, main .botao, main button, main a, main img, main input, footer";
  let posicoes = {};
  try { posicoes = JSON.parse(localStorage.getItem(CHAVE_POS) || "{}") || {}; if (posicoes.__versao !== "v2") posicoes = {}; } catch (e) { posicoes = {}; }
  let fotoPosicoes = null, moverSujo = false, arrastando = null, alvoAtual = null;
  function aplicarPosicoes() {
    document.querySelectorAll("[data-movido]").forEach((el) => {
      el.style.translate = "";
      el.removeAttribute("data-movido");
    });
    Object.keys(posicoes).forEach((cam) => {
      if (cam === "__versao") return;
      const p = posicoes[cam];
      if (!p || (!p.x && !p.y)) return;
      const el = porCaminho(cam);
      if (el) { el.style.translate = p.x + "px " + p.y + "px"; el.setAttribute("data-movido", "1"); }
    });
  }
  function definirPosicoes(novas) {
    posicoes = (novas && typeof novas === "object" && novas.__versao === "v2") ? novas : {};
    aplicarPosicoes();
  }
  // conteúdo dinâmico (mural, vídeos do canal) entra depois: reaplica as posições
  let reaplicarTimer = null;
  new MutationObserver(() => {
    if (arrastando) return;
    clearTimeout(reaplicarTimer);
    reaplicarTimer = setTimeout(aplicarPosicoes, 250);
  }).observe(document.body, { childList: true, subtree: true });
  function elementoMovivel(alvo) {
    if (!alvo || !alvo.closest) return null;
    if (alvo.closest(".admin-barra, .wheel-wrap, #mahoraga-parede, .confete-canvas, .lasers-canvas, .bonequinho-danca, .scroll-progress, .to-top, .jogo-arena")) return null;
    return alvo.closest(SEL_MOVIVEL);
  }
  function barraMover(mostrar) {
    let barra = document.querySelector(".admin-barra-mover");
    if (!mostrar) { if (barra) barra.remove(); return; }
    if (barra) return;
    barra = document.createElement("div");
    barra.className = "admin-barra admin-barra-mover";
    barra.innerHTML = '<span>🧲 Movendo elementos</span>' +
      '<button id="moverSalvar">💾 Salvar posições</button>' +
      '<button id="moverCancelar">✕ Cancelar</button>' +
      '<button id="moverResetar">↩️ Resetar tudo</button>' +
      '<button id="moverSair">🚪 Sair</button>';
    document.body.appendChild(barra);
    barra.querySelector("#moverSalvar").addEventListener("click", async () => {
      const limpas = { __versao: "v2" };
      Object.keys(posicoes).forEach((k) => { if (posicoes[k].x || posicoes[k].y) limpas[k] = posicoes[k]; });
      posicoes = limpas;
      try { localStorage.setItem(CHAVE_POS, JSON.stringify(posicoes)); } catch (e) {}
      fotoPosicoes = JSON.parse(JSON.stringify(posicoes));
      moverSujo = false;
      if (ganchos.salvarPosicoes) await ganchos.salvarPosicoes(posicoes);
      else alert("Posições salvas neste navegador. Dá F5 pra ver elas voltando. 💾");
    });
    barra.querySelector("#moverCancelar").addEventListener("click", () => {
      posicoes = fotoPosicoes ? JSON.parse(JSON.stringify(fotoPosicoes)) : {};
      moverSujo = false;
      aplicarPosicoes();
      desligarMover();
    });
    barra.querySelector("#moverResetar").addEventListener("click", async () => {
      if (!confirm("Voltar TODOS os elementos pro lugar original?")) return;
      posicoes = {};
      try { localStorage.removeItem(CHAVE_POS); } catch (e) {}
      fotoPosicoes = {};
      moverSujo = false;
      aplicarPosicoes();
      if (ganchos.salvarPosicoes) await ganchos.salvarPosicoes({});
    });
    barra.querySelector("#moverSair").addEventListener("click", () => {
      if (moverSujo && !confirm("Você moveu coisas e não salvou. Sair e descartar essas mudanças?")) return;
      if (moverSujo) { posicoes = fotoPosicoes ? JSON.parse(JSON.stringify(fotoPosicoes)) : {}; aplicarPosicoes(); }
      moverSujo = false;
      desligarMover();
    });
  }
  function ligarMover() {
    desligarEdicao();
    fotoPosicoes = JSON.parse(JSON.stringify(posicoes));
    moverSujo = false;
    document.body.classList.add("movendo");
    barraMover(true);
  }
  function desligarMover(descartar) {
    if (descartar && moverSujo) {
      posicoes = fotoPosicoes ? JSON.parse(JSON.stringify(fotoPosicoes)) : {};
      aplicarPosicoes();
    }
    moverSujo = false;
    document.body.classList.remove("movendo");
    if (alvoAtual) { alvoAtual.classList.remove("mover-alvo"); alvoAtual = null; }
    arrastando = null;
    barraMover(false);
  }
  document.addEventListener("pointerover", (e) => {
    if (!document.body.classList.contains("movendo") || arrastando) return;
    const el = elementoMovivel(e.target);
    if (alvoAtual && alvoAtual !== el) alvoAtual.classList.remove("mover-alvo");
    alvoAtual = el;
    if (el) el.classList.add("mover-alvo");
  }, true);
  document.addEventListener("pointerdown", (e) => {
    if (!document.body.classList.contains("movendo")) return;
    const el = elementoMovivel(e.target);
    if (!el) return;
    e.preventDefault();
    const cam = caminhoEl(el);
    const atual = posicoes[cam] || { x: 0, y: 0 };
    arrastando = { el, cam, inicioX: e.clientX, inicioY: e.clientY, baseX: atual.x, baseY: atual.y, pointerId: e.pointerId };
    el.classList.add("mover-arrastando");
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
  }, true);
  document.addEventListener("pointermove", (e) => {
    if (!arrastando || e.pointerId !== arrastando.pointerId) return;
    let dx = arrastando.baseX + (e.clientX - arrastando.inicioX);
    let dy = arrastando.baseY + (e.clientY - arrastando.inicioY);
    if (e.shiftKey) { dx = Math.round(dx / 10) * 10; dy = Math.round(dy / 10) * 10; }
    posicoes[arrastando.cam] = { x: Math.round(dx), y: Math.round(dy) };
    arrastando.el.style.translate = Math.round(dx) + "px " + Math.round(dy) + "px";
    arrastando.el.setAttribute("data-movido", "1");
    moverSujo = true;
  }, true);
  function fimArrasto(e) {
    if (!arrastando || (e.pointerId !== undefined && e.pointerId !== arrastando.pointerId)) return;
    arrastando.el.classList.remove("mover-arrastando");
    arrastando = null;
  }
  document.addEventListener("pointerup", fimArrasto, true);
  document.addEventListener("pointercancel", fimArrasto, true);
  // clique não dispara ação enquanto move; duplo clique devolve o elemento ao lugar
  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("movendo")) return;
    if (e.target.closest(".admin-barra")) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  document.addEventListener("dblclick", (e) => {
    if (!document.body.classList.contains("movendo")) return;
    const el = elementoMovivel(e.target);
    if (!el) return;
    e.preventDefault();
    delete posicoes[caminhoEl(el)];
    el.style.translate = "";
    el.removeAttribute("data-movido");
    moverSujo = true;
  }, true);

  // ---------- Aplicação inicial + busca no banco ----------
  aplicarTextosLocais();
  aplicarPosicoes();
  if (window.HubSupabase) {
    window.HubSupabase.from("site_config").select("chave, valor")
      .then(({ data, error }) => {
        if (error || !data) return;
        data.forEach((linha) => {
          if (linha.chave === "textos" && linha.valor && linha.valor.__versao === "v2") {
            aplicarTextos(linha.valor);
            try { localStorage.setItem(CHAVE_TEXTOS, JSON.stringify(linha.valor)); } catch (e) {}
          }
          if (linha.chave === "posicoes" && linha.valor && linha.valor.__versao === "v2") {
            definirPosicoes(linha.valor);
            try { localStorage.setItem(CHAVE_POS, JSON.stringify(linha.valor)); } catch (e) {}
          }
        });
      })
      .catch(() => {});
  }

  // API que o admin.html usa dentro do iframe
  window.HubAdminEditor = {
    ligarEdicao, desligarEdicao, ligarMover,
    desligarMover: () => desligarMover(true),
    coletarTextos, aplicarTextos,
    coletarPosicoes: () => JSON.parse(JSON.stringify(posicoes)),
    definirPosicoes,
    definirGanchos: (g) => { Object.assign(ganchos, g || {}); },
    estado: () => ({
      editando: document.body.classList.contains("editando"),
      movendo: document.body.classList.contains("movendo"),
    }),
  };
})();

// ===== Hover animado de verdade (WAAPI) =====
// A transição CSS do hover era cortada no PC do Pedro (reduced-motion),
// então o card subia seco. Aqui quem anima é o WAAPI, igual ao easter
// egg: sobe deslizando com easing e volta deslizando ao sair o mouse.
// Usa translate/scale individuais, somando à inclinação torta de base.
(function hoverAnimado() {
  const SEL_GRANDE = ".peca,.projeto,.arte,.mural-card,.video-card,.canal-mini," +
    ".contas li,.links-grade a,.hero-numeros li,.canal-numeros li,.contagem span," +
    ".mahoraga-tags li,.historia-lista li,.upgrades li,.adaptar-caixa,.player," +
    ".jogo-box,.mahoraga-foto,.jjk";
  const SEL_PEQUENO = ".track-btn,.acao-btn,.menu a,.marca,.botao";
  const anims = new WeakMap();
  const mouseDeVerdade = () => matchMedia("(hover:hover) and (pointer:fine)").matches;

  function levantar(el, grande) {
    const atual = getComputedStyle(el);
    const deTranslate = atual.translate && atual.translate !== "none" ? atual.translate : "0px 0px";
    const deScale = atual.scale && atual.scale !== "none" ? atual.scale : "1";
    const anterior = anims.get(el);
    if (anterior) anterior.cancel();
    const anim = el.animate([
      { translate: deTranslate, scale: deScale },
      { translate: grande ? "0px -9px" : "0px -4px", scale: grande ? "1.022" : "1.05" }
    ], { duration: 340, easing: "cubic-bezier(.2,.9,.3,1.45)", fill: "forwards" });
    anims.set(el, anim);
  }
  function baixar(el) {
    const atual = getComputedStyle(el);
    const deTranslate = atual.translate && atual.translate !== "none" ? atual.translate : "0px 0px";
    const deScale = atual.scale && atual.scale !== "none" ? atual.scale : "1";
    const anterior = anims.get(el);
    if (anterior) anterior.cancel();
    const anim = el.animate([
      { translate: deTranslate, scale: deScale },
      { translate: "0px 0px", scale: "1" }
    ], { duration: 320, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" });
    anims.set(el, anim);
    anim.onfinish = () => { if (anims.get(el) === anim) { anim.cancel(); anims.delete(el); } };
  }
  function alvo(e) {
    if (!e.target.closest) return null;
    const grande = e.target.closest(SEL_GRANDE);
    if (grande) return { el: grande, grande: true };
    const pequeno = e.target.closest(SEL_PEQUENO);
    if (pequeno) return { el: pequeno, grande: false };
    return null;
  }
  document.addEventListener("mouseover", (e) => {
    if (!mouseDeVerdade()) return;
    const a = alvo(e);
    if (!a || a.el.contains(e.relatedTarget)) return;
    levantar(a.el, a.grande);
  });
  document.addEventListener("mouseout", (e) => {
    if (!mouseDeVerdade()) return;
    const a = alvo(e);
    if (!a || a.el.contains(e.relatedTarget)) return;
    baixar(a.el);
  });
  document.addEventListener("focusin", (e) => {
    const a = alvo(e);
    if (a) levantar(a.el, a.grande);
  });
  document.addEventListener("focusout", (e) => {
    const a = alvo(e);
    if (a && !a.el.contains(e.relatedTarget)) baixar(a.el);
  });
})();

// Links rápidos ainda não configurados: aviso no canto inferior esquerdo
(function(){
  var toast=null,timer=null;
  document.querySelectorAll('.links-grade a.link-breve').forEach(function(a){
    a.addEventListener('click',function(e){
      e.preventDefault();
      if(!toast){toast=document.createElement('div');toast.className='aviso-breve';toast.setAttribute('role','status');document.body.appendChild(toast);}
      toast.textContent=(a.dataset.nome||'Esse link')+' ainda não tá disponível. Em breve.';
      toast.classList.add('mostrar');
      clearTimeout(timer);
      timer=setTimeout(function(){toast.classList.remove('mostrar');},3200);
    });
  });
})();

// Mural: 3 linhas de recados; botão mostra +2 linhas por clique
(function(){
  var grid=document.getElementById('muralGrid');
  if(!grid)return;
  var linhas=3;
  var btn=document.createElement('button');
  btn.type='button';btn.className='botao botao-destaque mural-mais';btn.textContent='Mostrar mais recados ↓';
  grid.after(btn);
  function colunas(){
    var c=getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
    return Math.max(1,c||1);
  }
  function aplicar(){
    var cards=Array.prototype.slice.call(grid.children);
    var limite=linhas*colunas();
    cards.forEach(function(card,i){card.style.display=i<limite?'':'none';});
    btn.style.display=cards.length>limite?'':'none';
  }
  btn.addEventListener('click',function(){linhas+=2;aplicar();});
  new MutationObserver(aplicar).observe(grid,{childList:true});
  addEventListener('resize',aplicar);
  aplicar();
})();

// Navegação animada: clicar numa categoria desliza até ela com easing
(function(){
  var anim=null;
  function deslizar(destino){
    var inicio=scrollY, dist=destino-inicio;
    if(Math.abs(dist)<4)return;
    var dur=Math.min(1400,Math.max(550,Math.abs(dist)*0.45));
    var t0=performance.now();
    cancelAnimationFrame(anim);
    function passo(t){
      var p=Math.min(1,(t-t0)/dur);
      var e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
      scrollTo(0,inicio+dist*e);
      if(p<1)anim=requestAnimationFrame(passo);
    }
    anim=requestAnimationFrame(passo);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(document.body.classList.contains('editando')||document.body.classList.contains('movendo'))return;
      var id=a.getAttribute('href');
      if(id.length<2)return;
      var alvo=document.querySelector(id);
      if(!alvo)return;
      e.preventDefault();
      var topo=alvo.getBoundingClientRect().top+scrollY-84;
      deslizar(Math.max(0,topo));
      history.replaceState(null,'',id);
    });
  });
  var topoBtn=document.getElementById('toTop');
  if(topoBtn)topoBtn.addEventListener('click',function(){deslizar(0);});
})();
