"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
$("#year").textContent=new Date().getFullYear();
setInterval(()=>{$("#clock").textContent=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});},1000);
$("#btnMenu").addEventListener("click",e=>{const m=$("#menu"),a=m.classList.toggle("aberto");e.currentTarget.setAttribute("aria-expanded",a);});
$$("#menu a").forEach(a=>a.addEventListener("click",()=>$("#menu").classList.remove("aberto")));
const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visivel");obs.unobserve(e.target);}}),{threshold:.12});
$$(".revelar").forEach(el=>obs.observe(el));
// especular do vidro segue o mouse
document.addEventListener("pointermove",e=>{const el=e.target.closest&&e.target.closest(".vidro");if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");el.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");},{passive:true});
// contador de luas + som cristalino + lua grande
let luas=parseInt(localStorage.getItem("dovale-luas")||"0",10)||0;
function mostrarLuas(){$("#luaCounterText").innerHTML="Nyx já coletou <strong>"+luas+"</strong> luas neste site";}
function somLua(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=somLua.ctx||(somLua.ctx=new C());[880,1174,1568].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=f;const t=ctx.currentTime+i*.09;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.13,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.75);});}catch(e){}}
function luaGrande(){const l=$("#luaGrande");l.classList.add("ativa");clearTimeout(l._t);l._t=setTimeout(()=>l.classList.remove("ativa"),6500);}
function coletar(n,msg){luas+=n;localStorage.setItem("dovale-luas",String(luas));mostrarLuas();somLua();luaGrande();if(msg)$("#luaMsg").textContent=msg;}
$("#luaBtn").addEventListener("click",()=>coletar(1,"Lua coletada. A Nyx agradece. 🌙"));
$("#btnLuaRodape").addEventListener("click",()=>coletar(1));
mostrarLuas();
// easter egg: digitar nyx / 5 toques na marca
let seq="";addEventListener("keydown",e=>{if(e.target.matches("input,textarea"))return;seq=(seq+e.key.toLowerCase()).slice(-3);if(seq==="nyx")coletar(3,"Lua encontrada. Nyx Manager na área. 🌙 +3");});
let toques=0,t0=0;$(".marca").addEventListener("click",()=>{const a=Date.now();toques=a-t0<1600?toques+1:1;t0=a;if(toques>=5){toques=0;coletar(3,"Lua encontrada. Nyx Manager na área. 🌙 +3");}});
// jogo pegue a lua
(function(){const arena=$("#jogoArena"),lua=$("#jogoLua"),ov=$("#jogoOverlay");
let pontos=0,tempo=30,timer=null,recorde=parseInt(localStorage.getItem("dovale-lua-recorde")||"0",10)||0;
$("#jogoRecorde").textContent=recorde;
function mover(){const w=arena.clientWidth,h=arena.clientHeight,s=84;lua.style.left=(s/2+Math.random()*(w-s))+"px";lua.style.top=(s/2+Math.random()*(h-s))+"px";}
lua.addEventListener("click",()=>{if(!timer)return;pontos++;$("#jogoPontos").textContent=pontos;coletarSilencioso();mover();});
function coletarSilencioso(){luas++;localStorage.setItem("dovale-luas",String(luas));mostrarLuas();}
$("#jogoStart").addEventListener("click",()=>{pontos=0;tempo=30;$("#jogoPontos").textContent=0;$("#jogoTempo").textContent=30;ov.classList.add("oculto");mover();
 timer=setInterval(()=>{tempo--;$("#jogoTempo").textContent=tempo;if(tempo<=0){clearInterval(timer);timer=null;
  if(pontos>recorde){recorde=pontos;localStorage.setItem("dovale-lua-recorde",String(recorde));$("#jogoRecorde").textContent=recorde;}
  $("#jogoMsg").textContent="Fim! Você pegou "+pontos+" luas. 🌙";ov.classList.remove("oculto");}},1000);});
})();
// mural (Supabase quando configurado, senão local)
(function(){const form=$("#muralForm"),grid=$("#muralGrid"),aviso=$("#muralAviso");
const cfg=window.HUB_CONFIG||{};let sb=null;
if(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase)sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(lista){grid.innerHTML=lista.length?lista.map(r=>'<article class="mural-card vidro"><strong>'+esc(r.nome)+'</strong><p>'+esc(r.msg)+'</p><small>'+esc(r.data||"")+'</small></article>').join("")
 :'<article class="mural-card vidro"><strong>Mural novinho 🌙</strong><p>Seja a primeira pessoa a deixar um recado.</p></article>';}
let locais=[];try{locais=JSON.parse(localStorage.getItem("dovale-mural")||"[]");}catch(e){}
render(locais);
if(sb)sb.from("mural").select("nome,recado,created_at").order("created_at",{ascending:false}).limit(60)
 .then(({data,error})=>{if(!error&&data)render(data.map(r=>({nome:r.nome,msg:r.recado,data:new Date(r.created_at).toLocaleDateString("pt-BR")})));});
const proibido=t=>/(https?:|www\.|\.com|\.br)/i.test(t)||/(porra|caralho|merda|puta|foda|viado|fdp)/i.test(t.normalize("NFD").replace(/[\u0300-\u036f]/g,""));
form.addEventListener("submit",async e=>{e.preventDefault();
 const nome=$("#muralNome").value.trim(),msg=$("#muralMsg").value.trim();
 if(proibido(nome+" "+msg)){aviso.textContent="Ôpa! A Nyx barrou: nada de palavreado nem link no mural. 🌙";return;}
 const rec={nome,msg,data:new Date().toLocaleDateString("pt-BR")};
 locais.unshift(rec);localStorage.setItem("dovale-mural",JSON.stringify(locais.slice(0,60)));render(locais);
 $("#muralMsg").value="";aviso.textContent="Recado marcado no mural! Valeu pela visita. 💜";
 if(sb)await sb.from("mural").insert({nome,recado:msg});});
})();
