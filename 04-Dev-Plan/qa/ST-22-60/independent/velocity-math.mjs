/** Independent diagnostic equations; no Worker/helper imports. Local angular units are rad/s. */
import assert from 'node:assert/strict';
export const subtract=(a,b)=>a.map((x,i)=>x-b[i]);
export const magnitude=a=>Math.hypot(...a);
export const distance=(a,b)=>magnitude(subtract(a,b));
const valid=a=>Array.isArray(a)&&a.length>0&&a.every(Number.isFinite);
export function derivative(anchor,one,two,h,side){
 assert(valid(anchor)&&valid(one)&&valid(two)&&anchor.length===one.length&&anchor.length===two.length&&Number.isFinite(h)&&h>0&&['left','right'].includes(side));
 return anchor.map((a,i)=>side==='left'?(3*a-4*one[i]+two[i])/(2*h):(-3*a+4*one[i]-two[i])/(2*h));
}
export function unit(q){assert(valid(q)&&q.length===4);const n=Math.hypot(...q);assert(n>1e-20);return q.map(v=>v/n);}
export function multiply(a,b){const[x,y,z,w]=a,[X,Y,Z,W]=b;return[w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z];}
export function rotationVector(q,anchor){
 const a=unit(anchor),b=unit(q);let relative=unit(multiply(b,[-a[0],-a[1],-a[2],a[3]]));
 if(relative[3]<0)relative=relative.map(v=>-v);
 const n=Math.hypot(...relative.slice(0,3));if(n<1e-15)return relative.slice(0,3).map(v=>2*v);
 const scale=2*Math.atan2(n,Math.max(0,relative[3]))/n;return relative.slice(0,3).map(v=>v*scale);
}
export function angularDerivative(anchor,one,two,h,side){return derivative([0,0,0],rotationVector(one,anchor),rotationVector(two,anchor),h,side);}
export function evaluateFixtureMath(){
 const checks=[];const close=(a,b,t=1e-9)=>assert(distance(a,b)<t,`${a} versus ${b}`);
 for(const h of[1/240,1/960,1/15360]){
  const at=t=>[1+2*t+3*t*t,-2+4*t-5*t*t,8-.3*t+.2*t*t],s=.43,expected=[2+6*s,4-10*s,-.3+.4*s];
  for(const side of['left','right']){const sign=side==='left'?-1:1;close(derivative(at(s),at(s+sign*h),at(s+sign*2*h),h,side),expected,1e-9);close(derivative([1,2,3],[1,2,3],[1,2,3],h,side),[0,0,0]);}
 }
 checks.push({name:'Constant/linear/quadratic vector one-sided second-order fixtures',ok:true});
 const axis=unit([.2,.4,-.3,0]).slice(0,3),rate=2.3,base=unit([.3,-.2,.4,.8]),q=t=>multiply([...axis.map(v=>v*Math.sin(rate*t/2)),Math.cos(rate*t/2)],base),omega=axis.map(v=>v*rate),s=.31;
 for(const h of[1/240,1/960,1/15360])for(const side of['left','right']){const sign=side==='left'?-1:1;close(angularDerivative(q(s),q(s+sign*h),q(s+sign*2*h),h,side),omega,1e-9);close(angularDerivative(q(s).map(v=>-v),q(s+sign*h),q(s+sign*2*h).map(v=>-v),h,side),omega,1e-9);}
 checks.push({name:'Constant spatial-parent angular velocity with nonidentity quaternion / hemisphere signs',ok:true});
 const h=.001,old=[0,0,0],fresh=[10,0,0];close(derivative(old,[-.002,0,0],[-.004,0,0],h,'left'),[2,0,0]);close(derivative(fresh,[10.002,0,0],[10.004,0,0],h,'right'),[2,0,0]);assert.equal(distance(old,fresh),10);
 checks.push({name:'Discontinuous anchor position remains separate from finite branch velocity',ok:true});
 const raw=q(s).map(v=>v*1.000001),copy=[...raw];close(rotationVector(raw,q(s)),[0,0,0]);assert.deepEqual(raw,copy);
 checks.push({name:'Metric quaternion normalization does not mutate raw pose',ok:true});
 for(const fn of[()=>unit([0,0,0,0]),()=>derivative([1],[2],[3],0,'left'),()=>derivative([1],[2,3],[4],1,'left')])assert.throws(fn);
 checks.push({name:'Invalid diagnostic inputs rejected',ok:true});return checks;
}
