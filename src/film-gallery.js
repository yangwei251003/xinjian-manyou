import {escapeHTML as escape} from './core.js';
import {
  disposeLessonFilms, filmMarkup, fullscreenLessonFilm, showFilmTranscript, startLessonFilm,
} from './films.js';

const list = document.querySelector('#film-list');
const player = document.querySelector('#now-playing');
let collection = [];

function filmHash(id) {
  return '#watch-' + encodeURIComponent(id);
}

function tile(film, index) {
  const accent = /^#[a-f0-9]{6}$/i.test(film.color) ? film.color : '#325c51';
  return `<article class="film-tile" style="--film-accent:${accent}">
    <a class="film-tile-link" href="${filmHash(film.filmId)}">
      <img class="film-tile-poster" src="${escape(film.poster)}" alt=""
        width="1280" height="720" loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async">
      <div class="film-tile-body">
        <div class="film-tile-meta"><span>${escape(film.style)}</span><span>${Math.round(film.duration)} 秒</span></div>
        <h2 class="film-tile-title">${escape(film.title)}</h2>
      </div>
    </a>
  </article>`;
}

function selectFilm() {
  const selected = collection.find(film => filmHash(film.filmId) === location.hash);
  disposeLessonFilms(player);
  player.hidden = !selected;
  player.innerHTML = selected ? filmMarkup({...selected, collection:false}) : '';
  for (const link of list.querySelectorAll('a')) {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  if (selected) {
    const lesson=player.querySelector('.lesson-film')
    if(lesson) addStudy(lesson,selected)

    for (const link of player.querySelectorAll('a[href^="#/story/"]')) {
      link.href = 'index.html' + link.getAttribute('href');
    }
    requestAnimationFrame(() => player.scrollIntoView({block:'start'}));
  }
}

player.addEventListener('click', event => {
  const start = event.target.closest('[data-film-start]');
  if (start) startLessonFilm(start);
  const fullscreen = event.target.closest('[data-film-fullscreen]');
  if (fullscreen) fullscreenLessonFilm(fullscreen);
});
player.addEventListener('toggle', event => {
  if (event.target.matches('[data-film-transcript]')) showFilmTranscript(event.target);
}, true);
window.addEventListener('hashchange', selectFilm);

try {
  const response = await fetch('assets/film-collection.json');
  if (!response.ok) throw Error('短片目录暂时无法加载');
  collection = await response.json();
  list.innerHTML = collection.map(tile).join('');
  selectFilm();
} catch {
  list.textContent = '短片目录暂时无法加载，请刷新页面。';
} finally {
  list.removeAttribute('aria-busy');
}

async function addStudy(lesson,film){
 const nav=document.createElement('div')
 nav.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:14px 0'
 const info=document.createElement('p')
 info.setAttribute('role','status')
 const box=document.createElement('div')
 box.style.cssText='padding:16px;background:#eef6ec;color:#193e35;border-radius:12px;margin:12px 0'
 box.append(nav,info)
 lesson.querySelector('.film-frame').after(box)
 const control=(where,label,fn)=>{
  const b=document.createElement('button')
  b.style.cssText='padding:10px 13px;min-height:44px;border:1px solid #365f52;border-radius:8px;background:white;color:#193e35;cursor:pointer;font:inherit'
  b.textContent=label;b.onclick=fn;where.append(b)
 }
 try{
  const {cues}=await (await fetch(film.meta)).json()
  const offsets={
   'attention-limits':[0,4,6,8],'clear-boundaries':[0,4,3,7],'communication-gap':[0,5,7,9],
   'comparison-personality':[0,2,4,7],'emotion-context':[0,4,3,10],'evidence-agreement':[0,2,5,9],
   'framing-choice':[0,4,5,8],'future-cost':[0,1,5,7],'gratitude-both':[0,5,6,9],
   'learning-loop':[0,2,4,11],'measurement-inference':[0,4,6,9],'memory-calibration':[0,5,2,9],
   'research-chain':[0,6,5,9],'support-exploration':[0,1,3,7]
  }
  const memory=film.filmId==='memory-calibration'
  let voted=!memory,stopped=false
  if(memory){
   const poll=document.createElement('div')
   poll.innerHTML='<p>同一段画面，哪种提问会让人估计车速更高？播放到提示时会暂停。只记录本次选择。</p>'
   box.prepend(poll)
   for(const name of ['碰到','猛撞'])control(poll,'两车“'+name+'”时有多快？',()=>{
    voted=true
    info.textContent=''
    poll.textContent='你选择了“'+name+'”。研究中“猛撞”组的估计更高。请继续播放，区分实验现象与个体判断。'
   })
   lesson.addEventListener('timeupdate',e=>{
    const v=e.target
    if(v.tagName==='VIDEO'&&!voted&&v.currentTime>=cues[2].start-.45){
     v.pause()
     if(!stopped||v.currentTime>=cues[2].start){stopped=true;v.currentTime=cues[2].start-.5}
     info.textContent='请先选择一种措辞，再继续。'
    }
   },true)
  }
  offsets[film.filmId].forEach((n,i)=>control(nav,['例子','机制','证据与边界','应用'][i]+' · '+cues[n].start.toFixed(1)+'s',()=>{
    if(!voted&&n>=2){info.textContent='先预测再跳到解释段。';return}
    info.textContent=cues[n].zh
    const start=lesson.querySelector('[data-film-start]')
    if(!lesson.querySelector('video')&&start)startLessonFilm(start)
    const video=lesson.querySelector('video')
    if(video){
      video.preload='metadata'
      video.pause()
      const seek=()=>{video.currentTime=cues[n].start}
      if(video.readyState)seek()
      else {video.addEventListener('loadedmetadata',seek,{once:true});video.load()}
    }
  }))
 }catch{info.textContent='分段暂不可用，可使用播放器或文字稿。'}
}
