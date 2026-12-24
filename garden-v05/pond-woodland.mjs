import {fixedGround} from './fixed-grounds.mjs?v=27.1.18';
import {WOODLAND_ART} from './pond-woodland-art.mjs?v=27.1.18';

// Fixed scenery outside the lake, its one-cell bank and the paddies (24/12/2026: moved out, four stood on the bank); the south bank's col-20.5 approach stays open.
export const SHORE_THICKETS=Object.freeze([[12.5,-11.5],[17.5,-13.5],[21.5,-13.5],[25.5,-13.5],[29.5,-9.5],[29.5,-5.5]].map(Object.freeze));
export const WOODLAND_FILES=Object.freeze([WOODLAND_ART.thicket.file]);
export function pondWoodlandObjects(iso){
 return SHORE_THICKETS.map(([col,row],i)=>({kind:'asset',type:'prop',id:`pond-thicket-${i}`,species:'pond-thicket',asset:{...WOODLAND_ART.thicket,noSnowCap:true},xy:iso(col,row),ground:fixedGround('pond-thicket',col,row)}));
}
