import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.27';
import {$,el,icon,visualItemIcon} from './ui-utils.mjs?v=27.1.27';
import {V24_ART} from './v24-visuals.mjs?v=27.1.27';

export function setupGardenControls({items,getWeather}){
 const labels={sowTool:'Gieo hạt',harvestTool:'Gặt tất cả cây chín',creatureTool:'Nuôi sinh vật',craftTool:'Chế biến',buildTool:'Xây dựng & Trang trí'};
 for(const [id,label] of Object.entries(labels)){
  const control=$(id);control.title=label;control.setAttribute('aria-label',label);
 }
 $('creatureTool').querySelector('.bar-art').replaceChildren(icon(items,'puffskein',3,28));

 const portraits=['craft','build'].map(kind=>{
  const dock=kind==='build'?$('buildWorkPane')||$('buildDock'):$(`${kind}Dock`);
  if(!dock)return null;
  const portrait=el('div',{class:'dock-portrait','aria-hidden':'true',hidden:true});
  dock.prepend(portrait);
  return {kind,dock,portrait,lastId:null};
 }).filter(Boolean);

 let lastWeather='';
 function refresh(){
  const weather=getWeather?.()||'clear';
  if(weather!==lastWeather){$('playDock').style.setProperty('--dock-scene',`url("${runtimeImageUrl(V24_ART[weather]||V24_ART.clear)}")`);lastWeather=weather;}
  for(const entry of portraits){
   const selected=entry.dock.querySelector('.item-tray [aria-pressed="true"]');
   const id=selected?.getAttribute('data-id')||null;
   if(!id){
    if(entry.lastId!==null||entry.portrait.childNodes.length)entry.portrait.replaceChildren();
    entry.lastId=null;
    entry.portrait.hidden=true;
    entry.portrait.removeAttribute('data-kind');
    continue;
   }
   if(id===entry.lastId){
    entry.portrait.hidden=!entry.portrait.childNodes.length;
    continue;
   }
   const source=selected?.querySelector('.visual-slot, .sprite-icon, .tray-glyph');
   const preview=entry.kind==='build'?visualItemIcon(items,id,{size:56}):source?.cloneNode(true);
   if(!preview){
    entry.lastId=id;
    entry.portrait.replaceChildren();
    entry.portrait.hidden=true;
    entry.portrait.removeAttribute('data-kind');
    continue;
   }
   const previewKind=preview.classList.contains('tray-glyph')?'glyph':'sprite';
   entry.portrait.replaceChildren(preview);
   entry.portrait.dataset.kind=previewKind;
   entry.portrait.hidden=false;
   entry.lastId=id;
   // A tray image still held at boot (ui-utils holdImages) is copied without its address: copy it again once it has loaded.
   const held=entry.kind!=='build'&&source?.querySelector('img:not([src])');
   if(held){entry.lastId=null;held.addEventListener('load',refresh,{once:true});}
  }
 }

 return {refresh};
}
