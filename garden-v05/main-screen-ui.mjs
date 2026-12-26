import {$} from './ui-utils.mjs?v=27.1.31';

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

/** One thing at the bottom of the screen at a time: the bar (with the round buttons beside it), a tray, or «Thêm». */
export function setupMainScreen(){
 const parts={garden:$('mainBar'),tray:$('playDock'),more:$('moreSheet')},sheet=parts.more,menu=$('menuButton');
 function show(next){
  for(const [name,node]of Object.entries(parts))node.hidden=name!==next;
  $('sideBar').hidden=$('placeBar').hidden=next!=='garden';
  document.body.dataset.slot=next;menu.setAttribute('aria-expanded',String(next==='more'));
 }
 function foldMore(){
  if(sheet.hidden)return false;
  show('garden');menu.focus({preventScroll:true}); // what a tile opens gives the focus back to «Thêm»
  return true;
 }
 function group(name){
  for(const tab of sheet.querySelectorAll('[data-tab]'))tab.setAttribute('aria-pressed',String(tab.dataset.tab===name));
  for(const grid of sheet.querySelectorAll('[data-group]'))grid.classList.toggle('is-off',grid.dataset.group!==name); // still laid out: the sheet keeps its height
 }
 menu.onclick=()=>{group('garden');show('more');$('closeMore').focus({preventScroll:true});};
 $('closeMore').onclick=foldMore;
 sheet.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button?.dataset.tab)group(button.dataset.tab);
  else if(button?.closest('.more-grid')&&!('stay'in button.dataset))foldMore();
 },true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&foldMore())event.preventDefault();});
 show('garden');
 return {show,foldMore,top:()=>Object.values(parts).map(n=>n.getBoundingClientRect()).find(r=>r.height)?.top??innerHeight};
}

// «Gieo cả vườn»: what its button needs; the window itself loads on the first tap (garden-sow-all-ui.mjs).
export const SOW_ALL_LEVEL = 250;
const PLOT_ROWS = Object.freeze([[0, 1, 2], [3, 4, 5], [6, 7, 8]]);

export function freeCellsByRow(plot, now) {
 const cooldowns = plot?.cooldowns || [];
 const rows = [];
 for (const row of PLOT_ROWS) {
  const open = row.filter(i => !plot.slots?.[i] && !(cooldowns[i] > now));
  if (open.length) rows.push(open);
 }
 return rows;
}

export function countOpenGardenPlots(state, storedBuildings = [], now = 0) {
 const stored = new Set(Array.isArray(storedBuildings) ? storedBuildings : []);
 let openPlots = 0;
 let freeCells = 0;
 const plots = state?.plots || [];
 for (let p = 0; p < plots.length; p += 1) {
  if (stored.has(`plot_${p + 1}`)) continue;
  const rows = freeCellsByRow(plots[p], now);
  if (rows.length > 0) {
   openPlots += 1;
   for (const r of rows) freeCells += r.length;
  }
 }
 return { openPlots, freeCells };
}

/**
 * Deterministic mirror of server planPlantAll (garden-plant-all-core.js) plus per-species
 * ideal vs supply-bounded breakdown so the modal can highlight seed/water shortages live.
 */
