// Canal do DoVale: atualização automática sem chave exposta.
// Vídeo recente: RSS oficial do YouTube (via leitores públicos, pois o feed não libera CORS).
// Inscritos/visualizações: fonte pública SocialCounts. Fallback: último dado válido em cache + HTML.
(function(){
"use strict";
var CID="UCctw1pwUJPPvg9vWauqsDHg",KEY="hubCanalV1";
var $=function(id){return document.getElementById(id)};
function fmt(n){try{return new Intl.NumberFormat(document.documentElement.lang||"pt-BR").format(n)}catch(e){return String(n)}}
function aplicar(d){
 if(!d)return;
 if(d.nome&&$("canalNome"))$("canalNome").textContent=d.nome;
 if(d.inscritos!=null&&$("canalInscritos"))$("canalInscritos").textContent=fmt(d.inscritos);
 if(d.views!=null&&$("canalViews"))$("canalViews").textContent=fmt(d.views);
 if(d.videoId){
  var f=$("canalVideo"),src="https://www.youtube-nocookie.com/embed/"+d.videoId;
  if(f&&f.src.indexOf(d.videoId)<0)f.src=src;
  if($("canalVideoLink"))$("canalVideoLink").href="https://www.youtube.com/watch?v="+d.videoId;
 }
 if(d.videoTitulo&&$("canalVideoTitulo"))$("canalVideoTitulo").textContent=d.videoTitulo;
}
function salvar(d){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
function cache(){try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){return null}}
var atual=cache()||{};aplicar(atual);
function juntar(novo){Object.assign(atual,novo);aplicar(atual);salvar(atual)}
function getJSON(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function stats(){
 return getJSON("https://api.socialcounts.org/youtube-live-subscriber-count/"+CID).then(function(j){
  var c=(j.counters&&(j.counters.api||j.counters.estimation))||{};
  var d={};if(c.subscriberCount!=null)d.inscritos=c.subscriberCount;
  if(c.viewCount!=null)d.views=c.viewCount;if(Object.keys(d).length)juntar(d);
 }).catch(function(){});
}
function videoDe(id,titulo,nome){
 if(!/^[\w-]{11}$/.test(id||""))return;
 juntar({videoId:id,videoTitulo:titulo||atual.videoTitulo,nome:nome||atual.nome});
 // oEmbed oficial confirma título/autor do vídeo mais recente (sem chave)
 getJSON("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent("https://www.youtube.com/watch?v="+id))
  .then(function(o){juntar({videoId:id,videoTitulo:o.title,nome:o.author_name})}).catch(function(){});
}
function rss(){
 var feed="https://www.youtube.com/feeds/videos.xml?channel_id="+CID;
 function parseXML(x){
  var doc=new DOMParser().parseFromString(x,"text/xml"),e=doc.querySelector("entry");
  if(!e)throw 0;var id=e.getElementsByTagName("yt:videoId")[0];
  var t=e.querySelector("title"),n=doc.querySelector("feed > title");
  videoDe(id&&id.textContent,t&&t.textContent,n&&n.textContent);}
 var tentativas=[
  function(){return getJSON("https://api.allorigins.win/get?url="+encodeURIComponent(feed)).then(function(j){parseXML(j.contents)})},
  function(){return fetch("https://api.allorigins.win/raw?url="+encodeURIComponent(feed),{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(parseXML)},
  function(){return getJSON("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(feed)).then(function(j){
   var it=j.items&&j.items[0];if(!it)throw 0;
   var m=String(it.link||it.guid||"").match(/v=([\w-]{11})/);videoDe(m&&m[1],it.title,j.feed&&j.feed.title);})}
 ];
 return tentativas.reduce(function(p,f){return p.catch(f)},Promise.reject()).catch(function(){});
}
function atualizar(){stats();rss()}
atualizar();
setInterval(function(){if(!document.hidden)atualizar()},10*60*1000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)atualizar()});
})();
