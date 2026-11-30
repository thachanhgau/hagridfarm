import {el,button} from './ui-utils.mjs?v=26.55';
import {V24_ART,navIcon} from './v24-visuals.mjs?v=26.55';
import {pixelIcon} from './pixel-icons.mjs?v=26.55';

// Four destinations; the garden illustration stays decorative so every target is explicit.
export function renderGardenMenu(ctx,actions){
 const weather=ctx.getWeather?.()?.id||'clear';
 const root=el('nav',{class:'garden-menu','aria-label':'Menu khu vườn'});
 const art=el('div',{class:'garden-menu-art','aria-hidden':'true'},[
  el('img',{src:V24_ART[weather]||V24_ART.clear,alt:'',decoding:'async'}),
  el('span',{class:'garden-menu-seal'},[pixelIcon('seal',2)]),
 ]);
 root.append(art);
 for(const [id,label,glyph] of [
  ['guide','Sổ tay','guide'],['tour','Thăm vườn','tour'],['trade','Thương hội','trade'],['profile','Hồ sơ','profile'],
  ['elves','Gia tinh','elves'],['skills','Nhờ thú','skills'],['endgame','Tận Sức 500+','endgame'],
  ['events','Lễ hội','events'],['work','Việc bác Hagrid','work'],['acp','ACP','acp'],['settings','Cài đặt','settings'],
 ]){
  if(!actions[id])continue; // «Việc bác Hagrid» and «Thương hội» only with a wallet; «ACP» only for HPH
  const medal=el('span',{class:'garden-menu-medal','aria-hidden':'true'});
  medal.append(navIcon(glyph));
  const b=button('',actions[id],{class:'garden-menu-node','data-menu':id,
   'aria-label':label});
  b.append(medal,el('span',{class:'garden-menu-label',text:label}));root.append(b);
 }
 root.style.setProperty('--menu-rows',Math.max(2,Math.ceil((root.children.length-1)/2)));
 return root;
}
