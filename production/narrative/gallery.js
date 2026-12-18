import {filmMarkup,startLessonFilm,showFilmTranscript,fullscreenLessonFilm,disposeLessonFilms} from './films.js';
import {escapeHTML as e} from './core.js';
const collection=document.querySelector('#collection');
try{
 const response=await fetch('assets/film-collection.json');if(!response.ok)throw Error('目录暂时未能加载');const films=await response.json();
 collection.innerHTML=films.map((film,i)=>`<article id="watch-${e(film.filmId)}">${filmMarkup(film).replace('id="film"','id="film-'+i+'"').replaceAll('film-title','film-title-'+i)}</article>`).join('');
 for(const [i,section] of [...collection.querySelectorAll('.lesson-film')].entries()){
  const map=document.createElement('details')
  map.innerHTML='<summary>教学跳读 · 例子 / 机制 / 证据与边界 / 应用</summary>'
  section.append(map)
  map.addEventListener('toggle',async()=>{
   if(!map.open||map.dataset.loaded)return
   map.dataset.loaded='1'
   try{
    const {cues}=await (await fetch(films[i].meta)).json()
    const sections={
     'attention-limits':[1,4,8,19],'memory-calibration':[1,4,8,18],
     'learning-loop':[1,4,7,19],'emotion-context':[2,4,9,19],
     'comparison-personality':[1,4,10,18],'support-exploration':[2,1,4,10],
     'communication-gap':[1,4,9,18],'evidence-agreement':[1,4,13,19],
     'framing-choice':[1,4,7,18],'future-cost':[1,4,8,16],
     'measurement-inference':[1,8,12,18],'research-chain':[1,11,8,22],
     'clear-boundaries':[1,4,10,13],'gratitude-both':[1,4,8,13]
    }
    for(const [j,n] of sections[films[i].filmId].entries()){
     const cue=cues[n],btn=document.createElement('button')
     btn.textContent=['例子','机制','证据与边界','应用'][j]+' · '+cue.start.toFixed(1)+'s · '+cue.zh
     btn.style.cssText='display:block;width:100%;text-align:left;padding:12px'
     btn.onclick=()=>{
      if(!section.querySelector('video'))section.querySelector('[data-film-start]')?.click()
      const video=section.querySelector('video')
      if(video){
       video.preload='metadata'
       video.pause()
       const seek=()=>{video.currentTime=cue.start}
       if(video.readyState)seek()
       else {video.addEventListener('loadedmetadata',seek,{once:true});video.load()}
      }
     }
     map.append(btn)
    }
   }catch{map.append('无法读取本片字幕，请检查制作包。')}
  })
 }
 document.querySelector('#index').innerHTML=films.map((f,i)=>`<a href="#watch-${e(f.filmId)}">${String(i+1).padStart(2,'0')} ${e(f.relatedLessons.map(l=>l.title).join(' / '))}</a>`).join('');
 collection.querySelectorAll('a[href^="#/story/"]').forEach(a=>a.href='index.html'+a.getAttribute('href'));
 collection.querySelectorAll('a[href="films.html"]').forEach(a=>a.parentElement.remove());
 if(location.hash)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
}catch(error){collection.textContent=error.message+'，请刷新后重试。';}
document.addEventListener('click',event=>{
 const start=event.target.closest('[data-film-start]');if(start){const active=start.closest('.lesson-film');collection.querySelectorAll('.lesson-film').forEach(section=>{if(section!==active)section.querySelectorAll("video").forEach(v=>v.pause());});startLessonFilm(start);}
 const full=event.target.closest('[data-film-fullscreen]');if(full)fullscreenLessonFilm(full);
});
collection.addEventListener('toggle',event=>{if(event.target.matches('[data-film-transcript]'))showFilmTranscript(event.target);},true);
