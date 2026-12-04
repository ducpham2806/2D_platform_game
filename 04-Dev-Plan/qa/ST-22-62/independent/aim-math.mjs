/** ST62 independent scalar Muzzle direction/diagnostic ray math. No Worker imports. */
import assert from 'node:assert/strict';
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const scale=(a,k)=>a.map(v=>v*k);
export const norm=a=>Math.hypot(...a);
export const distance=(a,b)=>norm(sub(a,b));
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function normalize(a){assert(a.length===3&&a.every(Number.isFinite));const n=norm(a);assert(n>0);return scale(a,1/n);}
export function frame(matrix){const e=matrix.elements??matrix;assert(e.length===16&&e.every(Number.isFinite));return{origin:[e[12],e[13],e[14]],forward:normalize([e[4],e[5],e[6]])};}
export function aim(actualMatrix,nativeMatrix,length=2){
 assert(Number.isFinite(length)&&length>0);const actual=frame(actualMatrix),native=frame(nativeMatrix),actualTip=add(actual.origin,scale(actual.forward,length)),nativeTip=add(native.origin,scale(native.forward,length));
 return{actualMuzzleM:actual.origin,nativeMuzzleM:native.origin,actualForward:actual.forward,nativeForward:native.forward,actualTipM:actualTip,nativeTipM:nativeTip,socketSeparationM:distance(actual.origin,native.origin),angleRadians:Math.atan2(norm(cross(actual.forward,native.forward)),dot(actual.forward,native.forward)),tipSeparationM:distance(actualTip,nativeTip),guideLengthM:length};
}
export function fixtureChecks(){
 const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],M=(dir,pos=[0,0,0])=>{const x=[...I];for(let k=0;k<3;k++){x[4+k]=dir[k];x[12+k]=pos[k];}return x;},near=(a,b,tol=1e-14)=>assert(Math.abs(a-b)<=tol,`${a} vs ${b}`);
 near(aim(I,I).angleRadians,0,0);near(aim(I,I).tipSeparationM,0,0);
 near(aim(I,M([0,-3,0])).angleRadians,Math.PI,0);near(aim(I,M([0,-3,0])).tipSeparationM,4,0);
 near(aim(I,M([4,0,0])).angleRadians,Math.PI/2,0);near(aim(I,M([4,0,0])).tipSeparationM,Math.sqrt(8));
 near(aim(M([1,2,3]),M([10,20,30])).angleRadians,0,1e-15);
 const x=aim(M([1,2,3],[5,-4,9]),M([2,-1,4],[-2,8,3]));const y=aim(M([1,2,3],[105,-54,79]),M([2,-1,4],[98,-42,73]));near(x.angleRadians,y.angleRadians,0);near(x.socketSeparationM,y.socketSeparationM);near(x.tipSeparationM,y.tipSeparationM,4e-14);
 near(norm(x.actualForward),1,1e-15);near(distance(x.actualTipM,x.actualMuzzleM),2,1e-15);
 const snapshot=JSON.stringify([I,M([1,2,3])]);aim(I,M([1,2,3]));assert.equal(JSON.stringify([I,M([1,2,3])]),snapshot);
 assert.throws(()=>frame(M([0,0,0])));assert.throws(()=>aim(I,I,0));assert.throws(()=>aim(I,I,Infinity));
 return[{ok:true,name:'Independent parallel/antiparallel/right-angle and nonunit-direction fixtures'},{ok:true,name:'Independent translation-invariance, unit-length, positive guide length and immutable-input fixtures'}];
}
