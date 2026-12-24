// Template of runtime-image-url.mjs: edit here, then `node build-runtime-webp.mjs --packs`.
export const WEBP_REVISION=__REVISION__;
const png=new RegExp('^(?:\\./)?(('+__FOLDERS__+')/[^?#]+)\\.png(?:[?#].*)?$');
// Gói ảnh (đại tu Đợt 6, 24/12/2026): small pictures that load together come in one script, as base64 WebP (the frame's CSP
// blocks fetch(); a script loads, and data: pictures never taint the canvas). Rows: kind, which source files, the pack.
// A pack that fails or takes longer than PACK_WAIT_MS leaves its pictures to their own files, as before.
export const IMAGE_PACKS=__PACKS__;
const PACK_WAIT_MS=10000,packed=new Map(),started=new Map();
const rows=IMAGE_PACKS.map(([kind,rule,file])=>({kind,rule:new RegExp(rule),file}));
const keyOf=value=>value.replace(/^\.\//,'').replace(/\?[^#]*/,'');
function start(file){
 const job={done:false};started.set(file,job);
 const arrived=import(new URL(file,import.meta.url).href).then(({default:images})=>{for(const key in images)packed.set(key,'data:image/webp;base64,'+images[key]);}).catch(()=>{});
 let timer;job.settled=Promise.race([arrived,new Promise(resolve=>{timer=setTimeout(resolve,PACK_WAIT_MS);})]).then(()=>{clearTimeout(timer);job.done=true;});
 return job;
}
/** What to wait for before asking runtimeImageUrl for `source`: its pack (asked for on the first call), or null when it has
 * none or the pack is already in or lost. `kind`: 'scene' the garden's sprites, 'hd' their 2× files, 'tray1' and 'tray2'
 * the trays' icons for a 1× and a sharper screen. Never rejects. Without a page (tests, audits) there are no packs. */
export function imagePack(source,kind='scene'){
 if(typeof source!=='string'||source.startsWith('data:')||typeof document==='undefined')return null;
 const key=keyOf(source),row=rows.find(r=>r.kind===kind&&r.rule.test(key));if(!row)return null;
 const job=started.get(row.file)??start(row.file);
 return job.done?null:job.settled;
}
export function runtimeImageUrl(value){
 if(typeof value!=='string'||value.startsWith('data:'))return value;
 const match=png.exec(value);
 return packed.get(keyOf(value))??(match?'runtime-webp/'+match[1]+'.webp?v='+WEBP_REVISION:value);
}
