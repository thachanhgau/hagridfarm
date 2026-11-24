// HD_ART plus the Người cá / Nàng tiên 2× files (mer-fairy-art keeps its HD paths inline, build-hd-art does not list them).
import {HD_ART as BASE} from './hd-art.mjs?v=26.55';
import * as M from './mer-fairy-art.mjs?v=26.55';
const hd={};
for(const set of [M.MER_FAIRY_CREATURES,M.MER_FAIRY_SUBMERGED])for(const a of Object.values(set))for(const side of ['right','left'])
 a.frames[side].forEach((f,i)=>{const h=a.hd?.[side]?.[i];if(h)hd[f.file]={file:h.file,density:2,width:f.width,height:f.height};});
for(const set of [M.MER_FAIRY_SCENERY,M.MER_FAIRY_ITEMS,M.MER_FAIRY_SKILLS,M.MER_FAIRY_KEEPSAKES])for(const a of Object.values(set))
 if(a.hd)hd[a.file]={file:a.hd,density:2,width:a.width,height:a.height};
export const HD_ART=Object.freeze({...BASE,...hd});
