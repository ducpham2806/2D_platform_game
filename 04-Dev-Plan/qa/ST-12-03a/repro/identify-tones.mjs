import {createHash} from 'node:crypto';
export function toneHash(cue,rate) {
 const length=Math.max(2,Math.round(rate*cue.durationSec)),samples=new Float32Array(length),TAU=Math.PI*2,noiseFilter=1-Math.exp(-TAU*2600/rate);let seed=4729,noise=0;
 for(let i=0;i<length;i++){
  const progress=i/(length-1),t=i/rate,phase=TAU*t*(cue.startHz+(cue.endHz-cue.startHz)*progress/2);
  const level=progress<cue.peakAt?progress/cue.peakAt:(1-progress)/(1-cue.peakAt),envelope=Math.sin(Math.PI/2*level)**2;
  const tremolo=.625+.375*Math.cos(TAU*(cue.tremoloHz??0)*t),tone=(1-cue.overtone)*Math.sin(phase)+cue.overtone*Math.sin(3*phase);
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise+=(seed/0x80000000-1-noise)*noiseFilter;
  const signal=(1-(cue.noiseMix??0))*tone+(cue.noiseMix??0)*noise;samples[i]=cue.gain*envelope*tremolo*signal;
 }
 return createHash('sha256').update(Buffer.from(samples.buffer)).digest('hex');
}
export function identify(trace,raw) {
 const labels=new Map();
 for(const buffer of trace.buffers){if(!buffer.sha256)continue;for(const [name,cue]of Object.entries({...raw.station.cues,uiConfirm:raw.uiConfirm})){if(toneHash(cue,buffer.sampleRate)===buffer.sha256)labels.set(buffer.id,name);}}
 return trace.events.map(e=>({...e,cue:labels.get(e.buffer)??(e.loop?'music':null)}));
}
