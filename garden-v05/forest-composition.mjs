import {forestRectOutsideBoundary} from './forest-clearance.mjs?v=27.1.37';
import {nativePixelScale} from './garden-grid.mjs?v=27.1.37';
import {FARM_SIGN_ART} from './farm-sign-art.mjs?v=27.1.37';
import {densityOf,fillAt} from './device-pixels.mjs?v=27.1.37';
export {FARM_SIGN_ART};
// Scenic-only composition: deterministic groves and a walkable-looking exit.
// Never changes authored slots, collision data, or game state.
const iso=(map,c,r)=>[map.origin.x+(c-r)*map.tileWidth/2,map.origin.y+(c+r)*map.tileHeight/2];
function randomSource(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function canopyClusters(map,sizes){
 const random=randomSource(190319),trees=[];
 const add=(x,y,scale)=>{
  const n=random(),id=n<.43?'oak':n<.81?'pine':n<.96?'grove':'log';
  if(id==='log')scale=.65+random()*.4;
  else if(id==='grove')scale*=.8;
  scale=nativePixelScale(scale);
  const size=sizes[id],w=Math.round(size.width*scale),h=Math.round(size.height*scale);
  trees.push({id,x:Math.round((x+map.width)%map.width),y:Math.round((y+map.height)%map.height),w,h,flip:random()<.4});
 };
 for(let group=0;group<27;group++){
  const x=random()*map.width,y=random()*map.height;
  const rx=130+random()*210,ry=65+random()*100,count=16+Math.floor(random()*11);
  add(x,y,1.7+random()*.55);
  for(let n=0;n<count;n++){
   const angle=random()*Math.PI*2,distance=Math.sqrt(random());
   add(x+Math.cos(angle)*rx*distance,y+Math.sin(angle)*ry*distance,.7+random()*1.0);
  }
 }
 // Sparse saplings bridge groves without turning the clearings into rows.
 for(let n=0;n<42;n++)add(random()*map.width,random()*map.height,.5+random()*.65);
 return trees.sort((a,b)=>a.y-b.y||a.x-b.x);
}
// Dense periodic forest outside the world; only the world canvas owns the farm clearing.
export function canopyWallpaper(map,sizes,boundary,trails=[]){
 const result=[];
 for(const tree of canopyClusters(map,sizes)){
  const {w,h}=tree,px=tree.x-w/2,py=tree.y-h,copies=[];
  for(const dx of [-map.width,0,map.width])for(const dy of [-map.height,0,map.height]){
   if(px+dx+w<=0||px+dx>=map.width||py+dy+h<=0||py+dy>=map.height)continue;
   copies.push({...tree,rect:{left:Math.round(px+dx),top:Math.round(py+dy),right:Math.round(px+dx+w),bottom:Math.round(py+dy+h)}});
  }
  // Reject the entire wrapped family if its world-edge half would be hidden by the farm.
  if(copies.length>1&&copies.some(t=>!forestRectOutsideBoundary(t.rect,map,boundary)||trails.some(trail=>overlapsTrail(t.rect,trail))))continue;
  result.push(...copies);
 }
 return result.sort((a,b)=>a.rect.bottom-b.rect.bottom||a.rect.left-b.rect.left);
}
export const canopyInsideWorld=(rect,map)=>rect.left>=0&&rect.top>=0&&rect.right<=map.width&&rect.bottom<=map.height;
export function forestExitTrail(map,bottom=28){
 const gate=iso(map,16,bottom),step=iso(map,16,bottom+2.4);
 const edgeY=map.height* .82;
 const controls=[gate,step,[Math.max(210,step[0]-140),Math.min(edgeY-75,step[1]+100)],[180,edgeY-35],[80,edgeY],[0,edgeY]];
 return smoothTrail(controls);
}
export function backdropExitTrail(map){
 const y=map.height*.82;
 return smoothTrail([[map.width,y],[map.width-90,y],[map.width*.88,y+26],[map.width*.77,y-18],[map.width*.66,y+34],[map.width*.56,y+18]]);
}
function smoothTrail(controls){
 const result=[];
 for(let i=0;i<controls.length-1;i++){
  const a=controls[Math.max(0,i-1)],b=controls[i],c=controls[i+1],d=controls[Math.min(controls.length-1,i+2)];
  const steps=Math.max(2,Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(c[0]-b[0],c[1]-b[1]),Math.hypot(d[0]-c[0],d[1]-c[1]))/4));
  for(let k=0;k<steps;k++){
   const t=k/steps,t2=t*t,t3=t2*t;
   result.push([0,1].map(j=>.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(-a[j]+3*b[j]-3*c[j]+d[j])*t3)));
  }
 }
 result.push(controls.at(-1));return result;
}
export function exitSignFrame(trail){
 if(trail.length<=42)return null;
 const [x,y]=trail[0],left=Math.round(x-320),top=Math.round(y+20);
 return {left,top,right:left+FARM_SIGN_ART.width,bottom:top+FARM_SIGN_ART.height};
}
export function overlapsTrail(rect,trail,margin=22){
 const sign=exitSignFrame(trail);
 if(sign&&rect.right>=sign.left-8&&rect.left<=sign.right+8&&rect.bottom>=sign.top-8&&rect.top<=sign.bottom+8)return true;
 return trail.some(([x,y])=>x>=rect.left-margin&&x<=rect.right+margin&&y>=rect.top-margin&&y<=rect.bottom+margin);
}
function stamp(ctx,x,y,r,color){
 const d=densityOf(ctx);
 // Density > 1: the same ellipse in device-pixel rows.
 if(d>1){for(let k=0,dy=-r*.45;dy<=r*.45+1.5;k++,dy=-r*.45+k/d){const half=Math.sqrt(Math.max(0,1-(dy/(r*.5))**2))*r;fillAt(ctx,x-half,y+dy,half*2,1/d,color,d);}return;}
 ctx.fillStyle=color;
 for(let dy=-r*.45;dy<=r*.45;dy+=2){const half=Math.sqrt(Math.max(0,1-(dy/(r*.5))**2))*r;ctx.fillRect(Math.round(x-half),Math.round(y+dy),Math.ceil(half*2),2);}
}
export function drawExitTrail(ctx,trail,{sign=false,signImage=null,taperEnd=false,edge='#24483f',bank='#5d6046',dirt='#777044',pebbles=['#b49a66','#5d6046']}={}){
 ctx.save();ctx.globalAlpha=1;
 const weight=i=>taperEnd&&i>trail.length*.6?Math.max(.32,1-(i-trail.length*.6)/(trail.length*.4)*.68):1;
 for(let i=0;i<trail.length;i++){const [x,y]=trail[i];stamp(ctx,x,y,31*weight(i),edge);}
 for(let i=0;i<trail.length;i++){const [x,y]=trail[i];stamp(ctx,x,y,24*weight(i),bank);}
 for(let i=0;i<trail.length;i++){
  const [x,y]=trail[i],w=weight(i);stamp(ctx,x,y,(16+Math.sin(i*.23)*2)*w,dirt);
  if(i%4===0&&densityOf(ctx)>1){const d=densityOf(ctx),sx=x+Math.sin(i*3)*12*w,sy=y+Math.cos(i)*5*w,p=1/d,c=pebbles[i%8?0:1];fillAt(ctx,sx+p,sy,4-2*p,2,c,d);fillAt(ctx,sx,sy+p,4,2-2*p,c,d);fillAt(ctx,sx+p,sy+2-p,4-2*p,p,'#4a3c2c',d);}
  else if(i%4===0){ctx.fillStyle=pebbles[i%8?0:1];ctx.fillRect(Math.round(x+Math.sin(i*3)*12*w),Math.round(y+Math.cos(i)*5*w),4,2);}
 }
 if(sign&&trail.length>42){
  if(!signImage)throw Error('Farm sign sprite is required');
  const {left,top}=exitSignFrame(trail),art=FARM_SIGN_ART;
  ctx.drawImage(signImage,left,top,art.width,art.height);
  const t=art.text;
  ctx.save();ctx.transform(1,t.slope,0,1,left+t.x,top+t.y);
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.font='bold 12px sans-serif';ctx.fillStyle='#231f2e';
  ctx.fillText('Trang trại của Hagrid',t.maxWidth/2+1,1,t.maxWidth);
  ctx.fillStyle='#f5d69a';ctx.fillText('Trang trại của Hagrid',t.maxWidth/2,0,t.maxWidth);
  ctx.font='8px sans-serif';ctx.fillStyle='#231f2e';
  ctx.fillText('Người giữ khoá trường Hogwarts',t.maxWidth/2+1,t.lineGap+1,t.maxWidth);
  ctx.fillStyle='#d6d8bf';ctx.fillText('Người giữ khoá trường Hogwarts',t.maxWidth/2,t.lineGap,t.maxWidth);
  ctx.restore();
 }
 ctx.restore();
}
