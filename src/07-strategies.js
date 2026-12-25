const profiles={
 INK:['Tactician','Maximizes expected score this shift.','#c5a6ff'],
 NOVA:['Customer lead','Values each trust point at €45 and counts likely repeat work.','#57e7bf'],
 ORACLE:['Planner','Looks up to four shifts ahead, accounting for stock, wear and repeat orders.','#ffb76a'],
 ECHO:['Simulator','Tests 250 futures per plan and gives extra weight to the worst fifth.','#ff93c4']
};
let rival='NOVA',showingReport=false;
const cache=new Map();
// Plans depend on operational state, never on realized rolls or the player's choices.
// Cash enters linearly, so the incremental value is independent of starting wealth.
function rankMoves(id,s,d,h=id==='ORACLE'?Math.min(4,7-d):1){
 const key=[id,d,h,s.paper,s.hours,s.trust,s.credits.join('.')].join('/');
 if(cache.has(key))return cache.get(key);
 const moves=[];
 for(const b of days[d].slice(2))for(const fix of s.hours===8?[false]:[false,true]){
  let gain=0,value=0;
  for(const bad of [false,true]){
   const p=bad?b[3]/100:1-b[3]/100;
   if(!p)continue;
   const after=outcome(s,b,bad,fix,d);
   const delta=score(after)-score(s);
   gain+=p*delta;
   let extra=0;
   if(id==='NOVA')extra=30*(after.trust-s.trust)+(after.credits.includes(d)?120:0);
   if(h>1)extra=rankMoves(id,after,d+1,h-1)[0].value;
   value+=p*(delta+extra);
  }
  moves.push(id==='ECHO'?{b,fix,gain,...simulatePlan(s,d,b,fix)}:{b,fix,gain,value});
 }
 moves.sort((a,b)=>b.value-a.value);
 cache.set(key,moves);
 return moves;
}
function chooseCEO(id){
 if(rival===id)return;
 if((checkpoint||historyLog.length)&&!confirm('Restart this same week against '+id+'? Both timelines will reset.'))return;
 rival=id;start()
}
function rivals(){
 document.querySelector('#rivals').innerHTML=Object.entries(profiles).map(([id,[role,desc,color]])=>
 `<button style="--accent:${color}" aria-pressed="${id===rival}" onclick="chooseCEO('${id}')"><b>${id}</b> <small>${role}</small><span>${desc}</span></button>`).join('')
}
function reasoning(d){
 const ranked=rankMoves(rival,historyLog[d-1]?.bot||initial(),d);
 const choices=ranked.filter((m,i)=>ranked.findIndex(t=>t.b===m.b)===i);
 if(rival==='ECHO')return simulationReport(choices);
 const units=rival==='NOVA'?'priority units':rival==='ORACLE'?'points over '+Math.min(4,7-d)+' shift(s)':'points today';
 return `<details class="reason"><summary>Why ${rival} chose this plan</summary><p>${profiles[rival][1]} Expected gain in ${units}, using the better service option for each plan.</p>${choices.map(m=>`<div class="row"><span>${m.b[0]}${m.fix?' + service':''}</span><b>${signed(+m.value.toFixed(1))}</b></div>`).join('')}<p>All CEOs compete on the same final score. None knows the hidden roll.</p></details>`
}
function replayCEO(id,path=rolls){
 let s=initial();
 for(let d=0;d<7;d++){
  const {b,fix}=rankMoves(id,s,d)[0];
  s=outcome(s,b,path[d]<=b[3],fix,d)
 }
 return s
}
function board(){
 const list=[['You',state('me')],...Object.keys(profiles).map(id=>[id,replayCEO(id)])].sort((a,b)=>score(b[1])-score(a[1]));
 return '<div class="reason"><small>Same week · all CEOs</small>'+list.map(([id,s])=>`<div class="row"><b style="color:${profiles[id]?.[2]||'#53e6ff'}">${id}</b><span>${euros(s.cash)} · ${s.trust} trust</span><b>${score(s)}</b></div>`).join('')+'</div>'
}
function schedule(){
 const box=document.querySelector('#jobs');
 box.innerHTML='<div class="row"><strong>Weekly job forecast</strong><button onclick="this.closest(\'dialog\').close()">Close ×</button></div><p>All CEOs see this schedule. Figures show base net cash before extra costs and repeat work. A star marks a preferred plan eligible for repeat work.</p>'+days.map(([title,,...opts],d)=>`<div class="letter"><small>Day ${d+1} · ${title}</small>${opts.map((a,i)=>`<p>${a[0]}${d<4&&customers[d][4]===i?' ★':''}<br>${euros(a[1])} · ${signed(a[2])} trust · ${a[3]}% risk · ${a[4]} lots · ${a[5]} h</p>`).join('')}</div>`).join('');
 box.showModal()
}
