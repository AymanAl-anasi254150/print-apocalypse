// A separate stream per planning day. Every candidate faces the same 250 scenarios.
// No game seed, live roll or player state enters this calculation.
function stream(x){
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return 1+Math.floor((x>>>0)/4294967296*100)}
}
const samples=days.map((_,d)=>{
 const random=stream(3908311+15319*d);
 return Array.from({length:250},()=>days.map(()=>random()))
});
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
function simulatePlan(s,d,b,fix){
 const runs=samples[d].map(path=>{
  let next=outcome(s,b,path[d]<=b[3],fix,d);
  for(let k=d+1;k<7;k++){
   const m=rankMoves('INK',next,k)[0];
   next=outcome(next,m.b,path[k]<=m.b[3],m.fix,k)
  }
  return score(next)-score(s)
 }).sort((a,b)=>a-b);
 const avg=mean(runs),low=mean(runs.slice(0,50));
 return {avg,low,value:.75*avg+.25*low}
}
function simulationReport(choices){
 return `<details class="reason"><summary>How ECHO weighed the downside</summary><p>Each plan faced the same 250 simulated futures. ECHO used INK’s tactics for later shifts in each simulation. It replans after each real shift.</p><div class="matrix"><b>Plan</b><b>Mean</b><b>Low 20%</b><b>Rating</b>${choices.map(m=>`<span>${m.b[0]}${m.fix?' + service':''}</span><span>${Math.round(m.avg)}</span><span>${Math.round(m.low)}</span><b class="cyan">${Math.round(m.value)}</b>`).join('')}</div><p>Figures are projected gains through closing. Rating uses 75% of the mean and 25% of the average of the worst 50 runs. Only the better service option is shown per plan.</p></details>`
}
function compareWeek(random,paths){
 const path=days.map(()=>random());if(paths)paths.push(path);
 return Object.keys(profiles).map(id=>{
  const s=replayCEO(id,path);
  return {id,points:score(s),cash:s.cash,trust:s.trust}
 })
}
function summarize(rows){
 return Object.keys(profiles).map((id,i)=>{
  const points=rows.map(row=>row[i].points).sort((a,b)=>a-b);
  return {id,avg:mean(points),low:mean(points.slice(0,rows.length/5)),trust:mean(rows.map(row=>row[i].trust))}
 }).sort((a,b)=>b.avg-a.avg)
}
// For fixed strategies, partition 1..100 at the two risk thresholds. Every
// roll in a given interval creates the same pair of successor states.
const pairCache=new Map();
function exactPair(left,right){
 const key=left+'/'+right;
 if(pairCache.has(key))return pairCache.get(key);
 let wins=0,ties=0,losses=0,first=0,second=0;
 function step(a,b,d,mass){
  if(d===7){
   const x=score(a),y=score(b);
   if(x>y)wins+=mass;else if(x===y)ties+=mass;else losses+=mass;
   first+=mass*x;second+=mass*y;return
  }
  const u=rankMoves(left,a,d)[0],v=rankMoves(right,b,d)[0];
  const cuts=[0,u.b[3],v.b[3],100].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
   const roll=cuts[i],width=roll-cuts[i-1];
   if(width)step(outcome(a,u.b,roll<=u.b[3],u.fix,d),outcome(b,v.b,roll<=v.b[3],v.fix,d),d+1,mass*width/100)
  }
 }
 step(initial(),initial(),0,1);
 const result={wins,ties,losses,first,second};
 pairCache.set(key,result);return result
}
