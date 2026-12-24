import {$} from './ui-utils.mjs?v=27.1.20';

// What wants a look inside «Thêm»: its button on the bar carries the red dot for all of them.
const NEWS='#missionButton.has-claimable:not([hidden]),#eventButton.has-claimable,#owlMailButton:not(.mail-read),'
 +'#pondTool:not([hidden]) #pondReady:not([hidden]),#orchardTool:not([hidden]) #orchardReady.is-ripe:not([hidden])';

/** The first of these buttons that is on screen, else the first one. */
export const firstShown=(...ids)=>ids.map($).find(n=>n?.getClientRects().length)||$(ids[0]);

/** The first line of a plot, from `from` on, with room for `count` seeds; -1 when there is none. */
export function openLine(plot,direction,lines,count,now,E,from=0){
 for(let k=0;k<lines;k+=1){
  const line=(from+k)%lines;
  if(E.lineCells(direction,line).filter(i=>!plot.slots[i]&&!(plot.cooldowns[i]>now)).length>=count)return line;
 }
 return -1;
}

/** One thing at the bottom of the screen at a time: the bar, a tray, or the «Thêm» sheet. */
export function setupMainScreen(){
 const parts={garden:$('mainBar'),tray:$('playDock'),more:$('moreSheet')},sheet=parts.more,menu=$('menuButton');
 function show(next){
  for(const [name,node]of Object.entries(parts))node.hidden=name!==next;
  document.body.dataset.slot=next;menu.setAttribute('aria-expanded',String(next==='more'));
 }
 function foldMore(){
  if(sheet.hidden)return false;
  show('garden');menu.focus({preventScroll:true}); // what a tile opens gives the focus back to «Thêm»
  return true;
 }
 menu.onclick=()=>{show('more');$('closeMore').focus({preventScroll:true});};
 $('closeMore').onclick=foldMore;
 sheet.querySelector('.more-grid').addEventListener('click',event=>{if(event.target.closest('button'))foldMore();},true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&foldMore())event.preventDefault();});
 const news=()=>menu.classList.toggle('has-news',Boolean(sheet.querySelector(NEWS)));
 new MutationObserver(news).observe(sheet,{subtree:true,attributes:true,attributeFilter:['class','hidden']});news();
 show('garden');
 return {show,foldMore,top:()=>Object.values(parts).map(n=>n.getBoundingClientRect()).find(r=>r.height)?.top??innerHeight};
}
