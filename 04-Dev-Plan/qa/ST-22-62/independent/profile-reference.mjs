/** Handwritten ST62 request grid and event schedule independent of Worker data. */
// For controls, power is configured input only; the frozen mode ignores it.
export const variants=[{variant:'oldC0',mode:'pose-carry',power:3},{variant:'constant',mode:'velocity-carry',power:3},{variant:'taper1',mode:'tapered-velocity-carry',power:1},{variant:'taper3',mode:'tapered-velocity-carry',power:3}];
export function expectedProfiles(shootDuration){
 const all=[];let i=0;
 for(const phase of[0,.6])for(const fade of[.12,.36])for(const pair of[[.24,.44],[.54,.72]])for(const variant of variants)all.push({id:'grid-'+i++,group:'grid',phase,fade,requests:pair.map((time,k)=>({id:k?'B':'A',time})),...variant,bridge:.12});
 for(const[name,times]of[['rapid',[.24,.28,.32]],['equal',[.24,.44,.44]],['gap',[.24,1]],['end-tie',[.24,.24+shootDuration]],['fire-tie',[.24,.42]]])for(const variant of variants)all.push({id:'fixture-'+name+'-'+variant.variant,group:'fixture',fixture:name,phase:.6,fade:.36,requests:times.map((time,k)=>({id:String.fromCharCode(65+k),time})),...variant,bridge:.12});
 return all;
}
export const signature=p=>JSON.stringify([p.phase,p.fade,p.requests,p.mode??p.carryMode,p.power??p.taperPower??0,p.bridge??p.bridgeDurationSeconds??.12]);
export function requiredTimes(plan,end,{hz=240,eps=1/1920,plantTime,targetEnd}={}){
 const times=new Set([0,end,plantTime,targetEnd].filter(Number.isFinite));
 for(let i=0;i<=Math.ceil(end*hz);i++)times.add(Math.min(i/hz,end));
 const boundaries=plan.flatMap(s=>[s.start,s.start+.12,s.start+.13,s.fire,s.flashEnd,s.nominalEnd,s.end]);
 for(const t of boundaries)for(const dt of[-eps,0,eps])if(t+dt>=0&&t+dt<=end)times.add(t+dt);
 for(const t of[.3375,.35,.36])if(t>=0&&t<=end)times.add(t);
 return [...times].sort((a,b)=>a-b);
}
