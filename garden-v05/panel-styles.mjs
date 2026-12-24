// Tải nhanh (đại tu Đợt 1, 24/12/2026): the page HPVN ships starts with the main screen's rules only (cut by HPVNN
// scripts/hagrid-css-split.mjs, which also keeps every panel and dialog invisible meanwhile, so none shows bare). This
// puts the whole stylesheet in its place. The source page links all its sheets itself: nothing to do there.
const RETRY_MS=3000,GIVE_UP=3;
let tries=0,asked=false;
export function loadPanelStyles(){
 const first=document.querySelector('link[data-full]');if(!first||asked)return;
 asked=true;
 const full=document.createElement('link');full.rel='stylesheet';full.href=first.dataset.full;
 full.media='print';full.fetchPriority='high'; // a sheet for another medium never holds up painting while it loads
 full.onload=()=>{full.media='all';first.remove();document.documentElement.classList.remove('panel-styles-lost');};
 // Lost three times: a bare panel is better than one that never shows. Keep asking.
 full.onerror=()=>{full.remove();asked=false;if(++tries>=GIVE_UP)document.documentElement.classList.add('panel-styles-lost');setTimeout(loadPanelStyles,RETRY_MS);};
 first.after(full);
}
