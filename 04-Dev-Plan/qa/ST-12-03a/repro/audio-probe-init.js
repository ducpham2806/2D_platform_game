(() => {
 const NativeAudioContext=window.AudioContext;
 const originalConnect=AudioNode.prototype.connect;
 const originalCreateBufferSource=BaseAudioContext.prototype.createBufferSource;
 const contexts=[],sources=[],events=[],buffers=[],connections=[];
 const ids=new WeakMap(),bufferIds=new WeakMap();let nextId=1;
 const id=o=>{if(!ids.has(o))ids.set(o,nextId++);return ids.get(o);};
 const snap=()=>{try{const s=window.cv3d?.();if(!s)return {stage:window.__reviewStage??null};return {stage:window.__reviewStage??null,phase:s.phase,position:s.position,clip:s.clip,elapsed:s.elapsed,grounded:s.grounded,shots:s.shots,falls:s.falls,checkpoint:s.checkpoint,relayPowered:s.relayPowered,finished:s.finished};}catch{return null;}};
 function bufferInfo(buffer) {
  if(!buffer)return null;
  if(!bufferIds.has(buffer)) {
   const info={id:buffers.length+1,duration:buffer.duration,length:buffer.length,sampleRate:buffer.sampleRate,channels:buffer.numberOfChannels};
   if(buffer.duration<=2) {
    const pcm=buffer.getChannelData(0);let sum=0,peak=0;for(const v of pcm){sum+=v*v;peak=Math.max(peak,Math.abs(v));}
    info.rms=Math.sqrt(sum/pcm.length);info.peak=peak;info.firstSamples=Array.from(pcm.subarray(0,12));
    info.hashPromise=crypto.subtle.digest('SHA-256',pcm.buffer.slice(pcm.byteOffset,pcm.byteOffset+pcm.byteLength)).then(hash=>{info.sha256=Array.from(new Uint8Array(hash)).map(v=>v.toString(16).padStart(2,'0')).join('');delete info.hashPromise;});
   }
   bufferIds.set(buffer,info);buffers.push(info);
  }
  return bufferIds.get(buffer);
 }
 class ReviewAudioContext extends NativeAudioContext {
  constructor(...args) {
   super(...args);
   const stream=this.createMediaStreamDestination(),analyser=this.createAnalyser();analyser.fftSize=4096;
   const chunks=[];let recorder;
   if(MediaRecorder.isTypeSupported('audio/webm;codecs=opus')){
    recorder=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus'});
    recorder.addEventListener('dataavailable',e=>{if(e.data.size)chunks.push(e.data);});recorder.start(100);
   }
   const record={id:id(this),context:this,stream,analyser,recorder,chunks,masters:[],states:[]};contexts.push(record);
   this.addEventListener('statechange',()=>{record.states.push({state:this.state,time:performance.now(),contextTime:this.currentTime,game:snap()});});
  }
 }
 window.AudioContext=ReviewAudioContext;
 AudioNode.prototype.connect=function(destination,...args) {
  connections.push({from:id(this),to:id(destination),kind:this.constructor.name,destinationKind:destination.constructor.name});
  const result=originalConnect.call(this,destination,...args);
  if(destination===this.context.destination){const context=contexts.find(c=>c.context===this.context);if(context&&!context.masters.includes(this)){context.masters.push(this);originalConnect.call(this,context.stream);originalConnect.call(this,context.analyser);}}
  return result;
 };
 BaseAudioContext.prototype.createBufferSource=function(...args) {
  const source=originalCreateBufferSource.apply(this,args),record={id:id(source),context:id(this),active:false};sources.push(record);
  const start=source.start.bind(source),stop=source.stop.bind(source);
  source.start=function(...times){record.active=true;const buffer=bufferInfo(source.buffer);record.loop=source.loop;record.buffer=buffer?.id;events.push({type:'start',source:record.id,context:record.context,wallTime:performance.now(),contextTime:source.context.currentTime,times,buffer:buffer?.id,duration:source.buffer?.duration,loop:source.loop,detune:source.detune.value,rate:source.playbackRate.value,game:snap()});return start(...times);};
  source.stop=function(...times){if(times[0]===undefined||times[0]<=source.context.currentTime)record.active=false;events.push({type:'stop',source:record.id,wallTime:performance.now(),contextTime:source.context.currentTime,times,game:snap()});return stop(...times);};
  source.addEventListener('ended',()=>{record.active=false;events.push({type:'ended',source:record.id,wallTime:performance.now(),contextTime:source.context.currentTime,game:snap()});});
  return source;
 };
 window.__audioProbe={
  snap,
  stats:()=>({contexts:contexts.map(c=>({id:c.id,state:c.context.state,currentTime:c.context.currentTime,masters:c.masters.map(m=>({id:id(m),gain:m.gain?.value})),states:c.states})),sources:sources.map(s=>({...s})),events:[...events],buffers:buffers.map(({hashPromise,...b})=>b),connections:[...connections]}),
  level:()=>contexts.map(c=>{const pcm=new Float32Array(c.analyser.fftSize);c.analyser.getFloatTimeDomainData(pcm);let sum=0,peak=0;for(const v of pcm){sum+=v*v;peak=Math.max(peak,Math.abs(v));}return {context:c.id,state:c.context.state,rms:Math.sqrt(sum/pcm.length),peak};}),
  recording:async()=>{const output=[];for(const c of contexts){if(c.recorder&&c.recorder.state!=='inactive')await new Promise(resolve=>{c.recorder.addEventListener('stop',resolve,{once:true});c.recorder.stop();});const blob=new Blob(c.chunks,{type:c.recorder?.mimeType??'audio/webm'});const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(const b of bytes)binary+=String.fromCharCode(b);output.push({context:c.id,mimeType:blob.type,bytes:bytes.length,base64:btoa(binary)});}await Promise.all(buffers.map(b=>b.hashPromise).filter(Boolean));return output;}
 };
})();
