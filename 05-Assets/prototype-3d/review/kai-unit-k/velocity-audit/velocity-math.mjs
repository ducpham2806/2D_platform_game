/** Pure finite diagnostic math; raw inputs are never mutated. No Three or sampler imports. */
const finite=(v,n)=>{if(!Array.isArray(v)||v.length!==n||!v.every(Number.isFinite))throw Error('Expected finite vector');return v;};
export const magnitude=v=>Math.hypot(...finite(v,3));
export const difference=(a,b)=>finite(a,3).map((v,i)=>v-finite(b,3)[i]);
export function oneSided(anchor,near,far,h,side){
 finite(anchor,3);finite(near,3);finite(far,3);if(!Number.isFinite(h)||h<=0||!['left','right'].includes(side))throw Error('Expected positive h and branch side');
 return anchor.map((v,i)=>(side==='left'?(3*v-4*near[i]+far[i]):(-3*v+4*near[i]-far[i]))/(2*h));
}
export function normalizedQuaternion(q){finite(q,4);const length=Math.hypot(...q);if(length<1e-12)throw Error('Degenerate quaternion');return q.map(v=>v/length);}
export function multiplyQuaternion(a,b){finite(a,4);finite(b,4);const[x,y,z,w]=a,[X,Y,Z,W]=b;return[w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z];}
/** Rotation vector of q(t)*inverse(q0); spatial angular displacement in the joint parent frame. */
export function spatialRotationVector(q,q0){const a=normalizedQuaternion(q),b=normalizedQuaternion(q0);let r=normalizedQuaternion(multiplyQuaternion(a,[-b[0],-b[1],-b[2],b[3]]));if(r[3]<0)r=r.map(v=>-v);const n=Math.hypot(...r.slice(0,3));if(n<1e-15)return r.slice(0,3).map(v=>2*v);const scale=2*Math.atan2(n,r[3])/n;return r.slice(0,3).map(v=>v*scale);}
export function angularOneSided(anchor,near,far,h,side){return oneSided([0,0,0],spatialRotationVector(near,anchor),spatialRotationVector(far,anchor),h,side);}
export function branchMetric(oldAnchor,newAnchor,minus1,minus2,plus1,plus2,h,kind){
 if(!['marker','angular'].includes(kind))throw Error('Expected metric kind');const fn=kind==='marker'?oneSided:angularOneSided;
 const left=fn(oldAnchor,minus1,minus2,h,'left'),right=fn(newAnchor,plus1,plus2,h,'right'),delta=difference(right,left),jump=kind==='marker'?difference(newAnchor,oldAnchor):spatialRotationVector(newAnchor,oldAnchor);
 return {left,right,delta,jump,leftSpeed:magnitude(left),rightSpeed:magnitude(right),gap:magnitude(delta),jumpMagnitude:magnitude(jump)};
}
