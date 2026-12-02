/* Pondok Kata: kode tampilan. Edit konten melalui Pages CMS, bukan file ini. */
'use strict';
const navItems=[['beranda','Beranda'],['kabar','Kabar Kita'],['obrolan','Cerita di Bawah Angin'],['tutur','Kata Orang Tua'],['jejak','Sudut Kata']];
const files={kabar:'berita',obrolan:'podcast',tutur:'tutur',jejak:'jejak'};
const reserved=new Set([...navItems.map(n=>n[0]),'sahabat','redaksi','__proto__','constructor','prototype']);
let stories=[], homeData={}, redaksi={}, mitra={};
const main=document.querySelector('main');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=value=>esc(value);
const paragraphs=value=>String(value??'').split(/\r?\n/).filter(t=>t.trim()).map(t=>'<p>'+text(t)+'</p>').join('');
const nameOf=k=>navItems.find(n=>n[0]===k)?.[1]||'Pondok Kata';
const byId=id=>stories.find(s=>s.id===id);
const route=id=>'#'+encodeURIComponent(id);
const validId=id=>typeof id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)&&!reserved.has(id);
// Paths from CMS are root-relative. Resolve local images relative to this website, also on local preview.
function imagePath(value){
  const v=String(value??'').replace(/^\//,'');
  if(!/^img\/[\w .%()/+\-\p{L}]+\.(?:jpe?g|png|webp|gif|avif)$/iu.test(v)||v.split('/').some(p=>p==='..'||p==='.')||/%(?:2e|2f|5c)/i.test(v))return 'img/logo.webp';
  return v;
}
function httpsUrl(value){try{const u=new URL(String(value));return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
const audioPath=value=>value==='suasana.mp3'?'suasana.mp3':httpsUrl(value);
const pic=(s,cls='')=>'<img class="'+cls+'" loading="lazy" src="'+esc(imagePath(s.img))+'" alt="">';
const card=s=>'<article class="card"><a href="'+route(s.id)+'">'+pic(s)+'<span class="eyebrow">'+text(nameOf(s.cat))+'</span><h3>'+text(s.title)+'</h3></a><p>'+text(s.desc)+'</p></article>';
const wave=Array.from({length:46},(_,i)=>'<i style="height:'+(12+Math.abs(Math.sin(i*1.7)*Math.cos(i*.21))*86)+'%"></i>').join('');
const dateLabel=s=>/^\d{4}-\d{2}-\d{2}$/.test(s.date||'')?s.date:'';
const sorted=items=>items.slice().sort((a,b)=>(dateLabel(b)||'').localeCompare(dateLabel(a)||''));
const section=(title,items)=>'<section class="section"><div class="secHead"><h2>'+text(title)+'</h2></div>'+(items.length?'<div class="cards">'+items.map(card).join('')+'</div>':'<p class="note">Belum ada konten dalam rubrik ini.</p>')+'</section>';
const durationLabel=seconds=>{const n=Math.max(0,Math.ceil(Number(seconds)||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
function podcastPanel(s){
  if(!s)return '<aside class="pod"><span class="eyebrow">'+text(homeData.podcastLabel||'Podcast · Cerita di Bawah Angin')+'</span><h2>Cerita di Bawah Angin</h2><small>Belum ada episode.</small></aside>';
  const audio=audioPath(s.audio),link=httpsUrl(s.link);
  return '<aside class="pod"><span class="eyebrow">'+text(homeData.podcastLabel||'Podcast · Cerita di Bawah Angin')+'</span>'+pic(s)+'<h2><a href="'+route(s.id)+'">'+text(s.title)+'</a></h2><small>'+text(s.episode||s.desc)+'</small>'+(audio?'<div class="player"><button id="play" aria-label="Putar audio">▶</button><div class="wave" aria-hidden="true">'+wave+'</div><time>'+durationLabel(s.duration)+'</time></div><audio id="sound" data-duration="'+esc(Number(s.duration)||0)+'" preload="none" src="'+esc(audio)+'"></audio>':link?'<a class="action" target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">Buka episode ↗</a>':'')+'</aside>';
}
function home(){
  const feature=byId(homeData.featuredId)||sorted(stories.filter(s=>s.cat==='kabar'))[0]||sorted(stories)[0];
  const requestedPodcast=byId(homeData.podcastId);
  const podcast=requestedPodcast?.cat==='obrolan'?requestedPodcast:sorted(stories.filter(s=>s.cat==='obrolan'))[0];
  const ids=Array.isArray(homeData.editorialIds)?homeData.editorialIds:[];
  const editorial=[...new Set(ids)].map(byId).filter(Boolean);
  const shown=new Set([feature?.id,podcast?.id,...editorial.map(s=>s.id)]);
  const latest=sorted(stories.filter(s=>!shown.has(s.id)));
  const lead=feature?'<a class="feature" href="'+route(feature.id)+'"><img src="'+esc(imagePath(feature.img))+'" alt=""><div class="ftext"><span class="tag">'+text(homeData.featureLabel||'Sorotan utama')+'</span><h1>'+text(feature.title)+'</h1><p>'+text(feature.desc)+'</p><span class="read">'+text(homeData.readLabel||'Baca pengantar')+' &nbsp; →</span></div></a>':'<div class="feature"><div class="ftext"><h1>Pondok Kata</h1><p>Belum ada konten.</p></div></div>';
  return '<div class="lead">'+lead+podcastPanel(podcast)+'</div>'+(editorial.length?section(homeData.editorialTitle||'Pilihan Redaksi',editorial):'')+(latest.length?section(homeData.latestTitle||'Konten Terbaru',latest):'')+'<section class="invite"><div><h2>'+text(homeData.inviteTitle)+'</h2><p>'+text(homeData.inviteText)+'</p></div><a class="action" href="#sahabat">'+text(homeData.inviteButton)+'</a></section>';
}
function article(s){
  const info=[s.meta||nameOf(s.cat),s.author||'Pondok Kata',dateLabel(s)].filter(Boolean).map(text).join(' · ');
  const audio=audioPath(s.audio), link=httpsUrl(s.link);
  const extra=s.cat==='tutur'? (s.quote?'<blockquote>'+text(s.quote)+'</blockquote>':'')+(s.poster?'<img class="poster" src="'+esc(imagePath(s.poster))+'" alt="Poster petuah">':'')+(s.note?'<p class="note">'+text(s.note)+'</p>':''):s.cat==='obrolan'?(audio?'<audio controls preload="none" src="'+esc(audio)+'" aria-label="Audio episode"></audio>':'')+(link?'<p><a class="action" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Buka episode ↗</a></p>':''):'';
  const share=s.cat==='tutur'&&s.quote?(s.meta==='Materi percontohan'?'Contoh petuah Pondok Kata: ':'Petuah Pondok Kata: ')+s.quote:s.title;
  return '<article class="page"><a class="back" href="'+route(s.cat)+'">← '+text(nameOf(s.cat))+'</a><h1>'+text(s.title)+'</h1><span class="eyebrow">'+info+'</span><p>'+text(s.desc)+'</p>'+pic(s,'cover')+(s.caption?'<small>'+text(s.caption)+'</small>':'')+paragraphs(s.body)+extra+'<p><a class="action" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text='+encodeURIComponent(share+' '+location.href)+'">Bagikan ke WhatsApp ↗</a></p></article>';
}
function contacts(){
  const email=String(redaksi.email||''),wa=String(redaksi.whatsapp||'');
  return (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email)?'<a class="action" href="mailto:'+esc(email)+'">Email redaksi ↗</a>':'')+(/^\d{8,15}$/.test(wa)?'<a class="action" href="https://wa.me/'+wa+'">WhatsApp redaksi ↗</a>':'');
}
function about(partners){
  const d=partners?mitra:redaksi;
  const items=partners?d.packages:d.sections;
  return '<section class="page"><a class="back" href="#beranda">← Beranda</a><h1>'+text(d.title)+'</h1>'+paragraphs(d.intro)+(Array.isArray(items)?items.map(x=>'<h2>'+text(x.title)+'</h2>'+(partners&&x.price?'<b>'+text(x.price)+'</b>':'')+paragraphs(x.text)).join(''):'')+'<h2>'+text(d.contactTitle)+'</h2>'+contacts()+'</section>';
}
function siteSettings(){
  const footer=document.querySelector('footer');
  footer.querySelector('p').textContent=redaksi.location||'';
  const email=footer.querySelector('a[href^="mailto:"]');
  if(/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(redaksi.email||''))email.href='mailto:'+redaksi.email;else email.removeAttribute('href');
  document.querySelector('meta[name="description"]').content=redaksi.description||'';
}
function render(){
  let k;try{k=decodeURIComponent(location.hash.slice(1))||'beranda'}catch{k='beranda'}
  const s=byId(k);
  document.querySelector('nav').innerHTML=navItems.map(([id,t])=>'<a href="'+route(id)+'" '+((s?.cat||k)===id?'class="on" aria-current="page"':'')+'>'+text(t)+'</a>').join('');
  const body=s?article(s):k==='sahabat'||k==='redaksi'?about(k==='sahabat'):Object.hasOwn(files,k)?section(nameOf(k),sorted(stories.filter(s=>s.cat===k))):k==='beranda'?home():'<section class="page"><h1>Konten tidak ditemukan</h1><p>Artikel mungkin telah dipindahkan atau dihapus.</p><a class="action" href="#beranda">Kembali ke beranda</a></section>';
  main.innerHTML='<div class="dateline"><span><b class="dot">●</b> &nbsp; '+text(redaksi.dateline)+'</span><span>'+text(redaksi.tagline)+'</span></div>'+body;
  document.title=(s?.title||(k==='sahabat'?mitra.title:k==='redaksi'?redaksi.title:nameOf(k)))+' — Pondok Kata';
  window.scrollTo(0,0);
  const audio=document.querySelector('#sound'),button=document.querySelector('#play');
  if(audio&&button){
    const time=button.parentElement.querySelector('time');
    const fallback=Number(audio.dataset.duration)||0;
    button.onclick=async()=>{if(audio.paused){try{await audio.play()}catch{time.textContent='Audio gagal dimuat'}}else audio.pause()};
    const update=()=>{button.textContent=audio.paused?'▶':'Ⅱ';button.setAttribute('aria-label',audio.paused?'Putar audio':'Jeda audio');const d=Number.isFinite(audio.duration)?audio.duration:fallback;time.textContent=durationLabel(audio.ended?d:d-audio.currentTime)};
    ['play','pause','ended','timeupdate','loadedmetadata'].forEach(e=>audio.addEventListener(e,update));
    audio.addEventListener('error',()=>{time.textContent='Audio gagal dimuat'});
  }
}
async function getData(name){
  const response=await fetch('./content/'+name+'.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Gagal memuat '+name+'.json ('+response.status+')');
  return response.json();
}
async function init(){
  try{
    const results=await Promise.all([...Object.values(files),'beranda','redaksi','mitra'].map(getData));
    const seen=new Set();
    stories=Object.keys(files).flatMap((cat,i)=>{
      if(!Array.isArray(results[i]))throw new Error('Data '+files[cat]+' bukan daftar');
      return results[i].filter(s=>{if(!s||!validId(s.id)||seen.has(s.id)){console.warn('ID kosong, duplikat atau tidak valid:',s?.id);return false}seen.add(s.id);return true}).map(s=>({...s,cat}));
    });
    [homeData,redaksi,mitra]=results.slice(4);
    siteSettings();window.addEventListener('hashchange',render);render();
  }catch(error){console.error(error);main.innerHTML='<section class="page"><h1>Konten belum dapat dimuat</h1><p>Silakan muat ulang halaman. Untuk uji di laptop, buka melalui Live Server, bukan klik dua kali index.html.</p></section>'}
}
init();
