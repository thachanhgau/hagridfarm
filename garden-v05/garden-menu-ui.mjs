import {el,button} from './ui-utils.mjs?v=27.0';
import {V24_ART,navIcon} from './v24-visuals.mjs?v=27.0';
import {pixelIcon} from './pixel-icons.mjs?v=27.0';

// Balanced panoramic garden header + centered 3-column pixel medallion grid (scales cleanly for 6–12 items).
export function renderGardenMenu(ctx,actions){
 const weather=ctx.getWeather?.()?.id||'clear';
 const root=el('nav',{class:'garden-menu','aria-label':'Menu khu vườn'});
 const art=el('div',{class:'garden-menu-art','aria-hidden':'true'},[
  el('img',{src:V24_ART[weather]||V24_ART.clear,alt:'',decoding:'async'}),
  el('span',{class:'garden-menu-seal'},[pixelIcon('seal',2)]),
 ]);
 const grid=el('div',{class:'garden-menu-grid'});
 root.append(art,grid);
 for(const [id,label,glyph] of [
  ['work','Việc bác Hagrid','work'],['elves','Gia tinh','elves'],['skills','Nhờ thú','skills'],
  ['tour','Thăm vườn','tour'],['trade','Thương hội','trade'],['events','Lễ hội','events'],
  ['profile','Hồ sơ','profile'],['endgame','Tận Sức 500+','endgame'],['guide','Sổ tay','guide'],
  ['settings','Cài đặt','settings'],['acp','ACP','acp'],
 ]){
  if(!actions[id])continue; // «Việc bác Hagrid» and «Thương hội» only with a wallet; «ACP» only for HPH
  const medal=el('span',{class:'garden-menu-medal','aria-hidden':'true'});
  medal.append(navIcon(glyph));
  const b=button('',actions[id],{class:'garden-menu-node','data-menu':id,
   'aria-label':label});
  b.append(medal,el('span',{class:'garden-menu-label',text:label}));grid.append(b);
 }
 return root;
}
