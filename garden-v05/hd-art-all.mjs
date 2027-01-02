// HD_ART plus the Người cá / Nàng tiên 2× files (mer-fairy-art keeps its HD paths inline, build-hd-art does not list them).
import {HD_ART as BASE} from './hd-art.mjs?v=27.1.43';
import {SPRING_HD} from './spring-products.mjs?v=27.1.43';
import * as M from './mer-fairy-art.mjs?v=27.1.43';
const hd={};
for(const set of [M.MER_FAIRY_CREATURES,M.MER_FAIRY_SUBMERGED])for(const a of Object.values(set))for(const side of ['right','left'])
 a.frames[side].forEach((f,i)=>{const h=a.hd?.[side]?.[i];if(h)hd[f.file]={file:h.file,density:2,width:f.width,height:f.height};});
// Native atlas → the 2× atlas build-mer-fairy-hd-atlas lays out the same way (the scene draws atlas frames).
for(const [species,a] of Object.entries(M.MER_FAIRY_CREATURES))for(const side of ['right','left']){const f=a.atlases[side].frames,w=Math.max(...f.map(r=>r.atlasRect.x+r.atlasRect.w)),h=Math.max(...f.map(r=>r.atlasRect.y+r.atlasRect.h));
 hd[a.atlases[side].file]={file:`decor-assets/hd-mer-fairy/${species}/${side}-atlas.png`,density:2,width:w,height:h};}
for(const set of [M.MER_FAIRY_SCENERY,M.MER_FAIRY_ITEMS,M.MER_FAIRY_SKILLS,M.MER_FAIRY_KEEPSAKES])for(const a of Object.values(set))
 if(a.hd)hd[a.file]={file:a.hd,density:2,width:a.width,height:a.height};
// The hatchling of «Rồng thời Lý» (garden-dragon.mjs), every pose.
export const LY_BABY=Object.freeze(['idle','blink','walk-1','walk-2','walk-3','walk-4','back-1','back-2','back-3','back-4','sleep','sleep-2','play','play-2','puff','puff-2','happy','bay','bay-2']);
for(const name of LY_BABY)hd[`environment/spring/rong/con-${name}.png`]={file:`decor-assets/hd/ly-${name}.webp`,density:2,width:112,height:112};
export const HD_ART=Object.freeze({...BASE,...hd,...SPRING_HD});
