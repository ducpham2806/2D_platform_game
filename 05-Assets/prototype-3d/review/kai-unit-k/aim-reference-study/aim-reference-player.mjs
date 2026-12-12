/** Diagnostic only: same-time native incoming pose, never a gameplay target. */
export function aimReferenceMetrics(actualMatrix,nativeMatrix,guideLengthM=2){
 if(!Number.isFinite(guideLengthM)||guideLengthM<=0)throw Error('Expected positive finite diagnostic guide length');
 function frame(matrix){
  const e=matrix?.elements??matrix;
  if(!e||e.length!==16||![...e].every(Number.isFinite))throw Error('Expected finite world matrix');
  const p=[e[12],e[13],e[14]],v=[e[4],e[5],e[6]],length=Math.hypot(...v);
  if(!(length>0))throw Error('Degenerate Muzzle +Y direction');
  const forward=v.map(x=>x/length),tip=p.map((x,i)=>x+guideLengthM*forward[i]);
  return {p,forward,tip};
 }
 const a=frame(actualMatrix),n=frame(nativeMatrix),distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 const cross=[a.forward[1]*n.forward[2]-a.forward[2]*n.forward[1],a.forward[2]*n.forward[0]-a.forward[0]*n.forward[2],a.forward[0]*n.forward[1]-a.forward[1]*n.forward[0]];
 const dot=a.forward.reduce((s,x,i)=>s+x*n.forward[i],0);
 return {actualMuzzleM:a.p,nativeMuzzleM:n.p,actualForward:a.forward,nativeForward:n.forward,actualTipM:a.tip,nativeTipM:n.tip,socketSeparationM:distance(a.p,n.p),angleRadians:Math.atan2(Math.hypot(...cross),dot),tipSeparationM:distance(a.tip,n.tip),guideLengthM};
}

/** Frozen motion plus a separate, non-rendered native coordinator for comparison. */
export function createAimReferenceReviewPlayer(T,gltf,scenario={},deps={}){
 const {createTaperedVelocityCarryReviewPlayer,createRetriggerReviewPlayer,createShootOverlayPlayer,clockAPI,cloneSkeleton}=deps;
 if(T.REVISION!=='170'||typeof createTaperedVelocityCarryReviewPlayer!=='function'||typeof createRetriggerReviewPlayer!=='function')throw Error('Missing pinned frozen candidate/native dependencies');
 const cfg={guideLengthM:2,...scenario};
 if(!Number.isFinite(cfg.guideLengthM)||cfg.guideLengthM<=0)throw Error('Expected finite positive guide length');
 const candidate=createTaperedVelocityCarryReviewPlayer(T,gltf,cfg,deps);
 let nativeReference;
 try{nativeReference=createRetriggerReviewPlayer(T,gltf,{...cfg,policy:'restart'},{createShootOverlayPlayer,clockAPI,cloneSkeleton});}
 catch(error){candidate.dispose();throw error;}
 nativeReference.rootGroup.visible=false;
 function finish(receipt){
  const t=receipt.elapsedFromFade,nativeReceipt=nativeReference.sample(t),actual=candidate.getActiveActor(),native=nativeReference.getActiveActor();
  if(actual.id!==native.id)throw Error('Candidate/native active actor mismatch');
  candidate.rootGroup.updateMatrixWorld(true);nativeReference.rootGroup.updateMatrixWorld(true);
  const actualMuzzle=actual.scene.getObjectByName('Muzzle'),nativeMuzzle=native.scene.getObjectByName('Muzzle');
  if(!actualMuzzle||!nativeMuzzle)throw Error('Missing Muzzle socket');
  const aimReference={...aimReferenceMetrics(actualMuzzle.matrixWorld,nativeMuzzle.matrixWorld,cfg.guideLengthM),referenceActorId:native.id,reference:'same-time-native-incoming',nativeOverlayWeight:nativeReceipt.overlayWeight,nativeFlashVisible:nativeReceipt.flashVisible};
  return {...receipt,aimReference};
 }
 const sample=t=>finish(candidate.sample(t));sample(0);
 return {...candidate,candidate,nativeReference,scenario:{...candidate.scenario,guideLengthM:cfg.guideLengthM},sample,resetIncremental:()=>finish(candidate.resetIncremental()),advance:dt=>finish(candidate.advance(dt)),dispose(){candidate.dispose();nativeReference.dispose();}};
}
