import test from 'node:test';
import assert from 'node:assert/strict';
import {pondMeadowOutline, pondMeadowTrees, pondMeadowMap} from './pond-meadow.mjs';
import {EDGE_STAGE,stageBoundary,inPondLand,POND_LAND} from './garden-growth.mjs';
const stage={...EDGE_STAGE,pond:true};
test('scenic shoreline is deterministic and irregular without moving fenced land',()=>{
 const outline=pondMeadowOutline(stage);
 assert.deepEqual(outline,pondMeadowOutline(stage));
 assert.deepEqual(pondMeadowOutline(EDGE_STAGE),stageBoundary(EDGE_STAGE));
 for(const point of stageBoundary(stage).filter(([,r])=>r>=-.5))assert.ok(outline.some(p=>p[0]===point[0]&&p[1]===point[1]));
 const north=outline.filter(([,r])=>r<POND_LAND.rowTop);
 assert.ok(north.length>15);
 assert.ok(new Set(north.map(([,r])=>r.toFixed(2))).size>10);
 assert.ok(outline.every(([c,r])=>c>=-11.5&&c<=45.5&&r>=-16&&r<=33.5));
 assert.ok(outline.some(([c,r])=>c===-11.5&&r===3.5)&&outline.some(([c,r])=>c===-11.5&&r===9.5),'keeps Vườn Bí Rợ bay');
});
// Owner 02/01/2027: where no edge trees stand (spring scenes) bare lawn past the land looked placeable and was not.
test('bare lawn stops within a cell of the land that takes decorations',()=>{
 const inside=(c,r,out)=>{let hit=false;for(let i=0,j=out.length-1;i<out.length;j=i++){const [x,y]=out[i],[u,v]=out[j];if((y>r)!==(v>r)&&c<(u-x)*(r-y)/(v-y)+x)hit=!hit;}return hit;};
 const bare=pondMeadowOutline(stage,true);
 const over=(c,r)=>inside(c,r,bare)&&inPondLand(c,r);
 for(let c=POND_LAND.col+2;c<=POND_LAND.right-2;c++){
  assert.ok(inside(c,Math.ceil(POND_LAND.rowTop),bare),`land cell ${c} is drawn`);
  assert.ok(!inside(c,POND_LAND.rowTop-.5,bare)||over(c,POND_LAND.rowTop),`no whole bare cell past row ${POND_LAND.rowTop} at ${c}`);
 }
 const reach=out=>POND_LAND.rowTop-Math.min(...out.map(p=>p[1]));
 assert.ok(reach(bare)<.5&&reach(bare)<reach(pondMeadowOutline(stage)));
});
test('pond ground texture reaches the whole scenic skirt instead of stopping at the old rectangular extension',()=>{
 const map={terrainExtensions:[{col:-3,row:-3,width:39,height:40}]};
 const result=pondMeadowMap(map,stage),region=result.terrainExtensions.at(-1);
 assert.equal(map.terrainExtensions.length,1);
 for(const [c,r] of pondMeadowOutline(stage).filter(([c,r])=>c>=POND_LAND.col-2&&r<-.5)){
  assert.ok(c>=region.col-.5&&c<=region.col-.5+region.width&&r>=region.row-.5&&r<=region.row-.5+region.height);
 }
 assert.equal(pondMeadowMap(map,EDGE_STAGE),map);
});
test('lake trees retain distinct uniform scales and staggered roots in stable clusters',()=>{
 const trees=pondMeadowTrees();
 assert.deepEqual(trees,pondMeadowTrees());
 assert.ok(trees.length>=30&&trees.length<65);
 assert.ok(Math.max(...trees.map(t=>t.scale))/Math.min(...trees.map(t=>t.scale))>2);
 for(const id of ['oak','grove','pine'])assert.ok(new Set(trees.filter(t=>t.id===id).map(t=>t.scale)).size>=3,id);
 assert.ok(trees.every(t=>t.col<POND_LAND.col||t.col>POND_LAND.right||t.row<POND_LAND.rowTop));
 const north=trees.filter(t=>t.row<POND_LAND.rowTop);
 assert.ok(new Set(north.map(t=>t.row.toFixed(2))).size>10);
});
