let checkpoint=null, draftPath=[], selectedDay=0;
function pathOf(log){return log.map((t,d)=>[days[d].indexOf(t.a)-2,t.service])}
function snapshot(){return {path:pathOf(historyLog),report:showingReport,service}}
function validSnapshot(x){
 return x&&Array.isArray(x.path)&&x.path.length>0&&x.path.length<=7&&
 typeof x.report==='boolean'&&typeof x.service==='boolean'&&
 x.path.every(m=>Array.isArray(m)&&[0,1,2].includes(m[0])&&typeof m[1]==='boolean')
}
// Reuse the exact game rules. A service request is skipped when the press is already at full capacity.
function simulatePath(path){
 let me=initial(),bot=initial();
 return path.map(([i,requested],d)=>{
  const a=days[d][i+2],r=rolls[d],service=requested&&me.hours<8;
  const {b,fix,gain}=rankMoves(rival,bot,d)[0];
  me=outcome(me,a,r<=a[3],service,d);
  bot=outcome(bot,b,r<=b[3],fix,d);
  return {me,bot,a,b,r,gain,fix,service}
 })
}
function resumePath(x){
 historyLog=simulatePath(x.path);
 service=x.service&&!x.report&&historyLog.length<7&&state('me').hours<8;
 document.querySelector('#time').close();
 draw(x.report);jumpToPanel();
}
function adopt(){
 if(!checkpoint)checkpoint=snapshot();
 resumePath({path:draftPath,service,report:showingReport})
}
function backToOriginal(){
 if(!checkpoint||!confirm('Return to the saved original? This discards changes made since the first switch.'))return;
 const saved=checkpoint;checkpoint=null;resumePath(saved)
}
function timeMachine(d=0){
 if(!historyLog.length)return;
 draftPath=pathOf(historyLog);selectedDay=d;renderTime();
 const box=document.querySelector('#time');
 if(!box.open)box.showModal();
 box.scrollTop=0
}
function branchChart(a,b){
 const lines=[a,b].map(log=>[score(initial()),...log.map(t=>score(t.me))]);
 const lo=Math.min(...lines.flat())-45,hi=Math.max(...lines.flat())+45;
 const x=i=>20+440*i/a.length,y=v=>104-92*(v-lo)/(hi-lo);
 return `<svg viewBox="0 0 480 138" width="100%" role="img" aria-label="Score through completed days. Solid blue is current, dashed pink is the alternative.">
 ${lines[0].map((_,i)=>`<path d="M${x(i)} 8V112" stroke="#304462"/><text x="${x(i)}" y="130" font-size="12" text-anchor="middle" fill="#b9c9de">${i?'D'+i:'Start'}</text>`).join('')}
 ${lines.map((l,k)=>`<polyline points="${l.map((v,i)=>[x(i),y(v)]).join(' ')}" fill="none" stroke="${k?'#ff93c4':'#53e6ff'}" stroke-width="${k?3:4}" stroke-dasharray="${k?'6 5':'none'}"/>`).join('')}</svg>`
}
function renderTime(){
 const alt=simulatePath(draftPath),d=selectedDay,orig=historyLog,now=orig.at(-1).me,other=alt.at(-1).me;
 const prev=alt[d-1]?.me||initial(),a=alt[d],n=alt.length;
 const diff=score(other)-score(now),changed=JSON.stringify(pathOf(orig))!==JSON.stringify(pathOf(alt));
 const buttons=orig.map((t,i)=>`<button aria-pressed="${d===i}" onclick="selectedDay=${i};renderTime()">D${i+1}${alt[i].a!==t.a||alt[i].service!==t.service?'*':''}</button>`).join('');
 const rows=[['Score',score],['Cash',s=>s.cash],['Trust',s=>s.trust],['Paper lots',s=>s.paper],['Press hours',s=>s.hours],['Repeat jobs won',s=>s.credits.length]].map(([label,f])=>{
 const delta=f(other)-f(now),fmt=label==='Cash'?euros:String;
 return `<div class="compare"><span>${label}</span><b>${fmt(f(now))}</b><b>${fmt(f(other))}</b><b class="${delta>0?'good':delta<0?'bad':''}">${signed(delta)}</b></div>`
 }).join('');
 const opts=days[d].slice(2).map((m,i)=>{
 const hit=a.r<=m[3],net=quote(prev,m,a.service,d).net-(hit?400:0);
 return `<button aria-pressed="${m===a.a}" onclick="draftPath[${d}][0]=${i};renderTime()">${m[0]}<span>${euros(net)} · ${hit?'Setback':'On time'}</span></button>`
 }).join('');
 const shifted=alt.map((t,i)=>{
 const c=orig[i],q=quote(alt[i-1]?.me||initial(),t.a,t.service,i),old=quote(orig[i-1]?.me||initial(),c.a,c.service,i);
 const gap=score(t.me)-score(c.me),notes=[];
 if(t.a!==c.a)notes.push(c.a[0]+' → '+t.a[0]);
 if(t.service!==c.service)notes.push(t.service?'Service added':'Service removed');
 if(!t.service&&draftPath[i][1])notes.push('Service skipped at full capacity');
 for(const [key,label] of [['repeat','Repeat sales'],['rush','Rush cost'],['overtime','Overtime cost']]){
 if(q[key]!==old[key])notes.push(label+' '+euros(old[key])+' → '+euros(q[key]))
 }
 if((t.r<=t.a[3])!==(t.r<=c.a[3]))notes.push(t.r<=t.a[3]?'New setback':'Setback avoided');
 return `<div class="impact"><b>D${i+1}</b><span>${notes.join(' · ')||'Same plan'}</span><b>${signed(gap)} pts</b></div>`
 }).join('');
 document.querySelector('#time').innerHTML=`
 <div class="row"><small class="cyan">Time Machine · Week ${seed}</small><button onclick="this.closest('dialog').close()">Close ×</button></div>
 <h2>What if you chose differently?</h2>
 <p>Edit any completed day. Later shifts replay with the same orders and rolls. Close to leave your game untouched.</p>
 <div class="daystrip">${buttons}</div>
 <div class="fork"><section>
 <small>Day ${d+1} · Shared roll ${a.r}</small><h3>${days[d][0]}</h3>
 <p>Current plan · ${orig[d].a[0]}</p><div class="options">${opts}</div>
 ${prev.hours<8?`<button class="maintenance" aria-pressed="${a.service}" onclick="draftPath[${d}][1]=!${a.service};renderTime()">${a.service?'✓ Service included · Undo':'Service for €95'}</button>`:''}
 <p class="note">Amounts include actual setbacks and costs. Service is skipped at full capacity.</p>
 </section><section aria-live="polite">
 <small>Through day ${n}</small><h3 class="${diff>=0?'good':'bad'}">${signed(diff)} points</h3>
 <div class="compare"><span>Metric</span><b class="cyan">Current</b><b style="color:#ff93c4">Alternate</b><b>Change</b></div>
 ${rows}${branchChart(orig,alt)}</section></div>
 <details class="reason"><summary>Daily costs and cumulative score gap</summary>${shifted}</details>
 <div class="row tmActions"><button onclick="timeMachine(selectedDay)">Reset preview</button><button class="go" ${changed?'':'disabled'} onclick="adopt()">Play alternate →</button></div>
 <p class="note">${checkpoint?'Your first original is still saved. Switching again replaces the current alternate.':'Switching keeps a copy of your original game for this week.'} New weeks and rival changes clear the copy.</p>
 ${checkpoint?'<button onclick="backToOriginal()">Restore original · '+checkpoint.path.length+' shifts</button>':''}`
}

