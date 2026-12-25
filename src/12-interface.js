function coach(d){
 const a=days[d][2+customers[d][4]];
 const q=quote(state('me'),a,service);
 const tips=[
 'Noor wants one shipment. Hiring a partner uses no paper and can earn repeat work on day four.',
 'Covering the reprint costs money now. Count the trust gain and the possible day-five order before you decide.',
 'Check the paper gauge. Rush stock costs €85 per missing lot and is already included in the preview.',
 'An overnight run uses ten hours. Compare the overtime cost with servicing the press first.',
 'A proof uses one lot. A full run uses four. Saving paper now can lower the final order’s cost.',
 'A short shift restores capacity. Check the stadium order in the forecast before using your last paper lots.',
 'There’s no next shift. Compare each plan’s net cash and the trust you can actually gain before hitting 100.'
 ];
 return `<details class="coach" ${d===0?'open':''}><summary>Shift tip · Day ${d+1}</summary><p>${tips[d]}</p><small>Requested · ${a[0]} · ${euros(q.net)} net</small></details>`
}
function leadChart(){
 const values=[0,...historyLog.map(t=>score(t.me)-score(t.bot))];
 const range=Math.max(1,...values.map(Math.abs));
 const points=values.map((v,i)=>[15+i*44,43-33*v/range]);
 const labels=values.map((v,i)=>i?'Day '+i+' '+signed(v):'Start 0').join(', ');
 return `<div class="reason"><small>Score gap · You vs ${rival}</small><svg role="img" aria-label="${labels}" viewBox="0 0 338 110" style="width:100%;display:block"><path d="M8 43H330" stroke="#7186a8" stroke-dasharray="4 4"/><polyline points="${points.join(' ')}" fill="none" stroke="#53e6ff" stroke-width="2.5"/>${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="${values[i]<0?'#ff917a':'#57e7bf'}"/><text x="${x}" y="98" text-anchor="middle" fill="#cad7ec" font-size="11">${i?'D'+i:'Start'}</text>`).join('')}</svg><small>Above zero means you lead</small></div>`
}
function intro(){
 const el=document.querySelector('#briefing');
 el.innerHTML=historyLog.length?'':`<div><small class="cyan">Rotterdam · Seven shifts</small><h2>Can you outscore ${rival}?</h2><p>Read the request, choose a plan and send your reply. Beat your rival over seven shifts. Each euro scores one point and each trust point scores 15.</p></div><button class="go" onclick="panel.scrollIntoView({block:'start'});panel.focus({preventScroll:true})">Review first job ↓</button>`
}

function draw(report=false){
 if(restoring)return;
 showingReport=report;
 intro();
 const tips=document.querySelector('#tips');
 tips.textContent=guided?'Shift tips · On':'Shift tips · Off';
 if(tips.setAttribute)tips.setAttribute('aria-pressed',String(guided));
 const n=historyLog.length,me=state('me'),bot=state('bot'),lead=score(me)-score(bot);
 const d=report?n-1:Math.min(n,6),done=n===7&&!report;
 rivals();visibleDay=d;document.querySelector("#envelope").textContent="Inbox · "+(d+1);
 const zone=[0,1,2,0,1,3,3][d],last=historyLog.at(-1),bad=report&&last.r<=last.a[3],warn=(!report&&!done)||bad;
 document.querySelector('#stats').innerHTML=[me,bot].map((s,i)=>'<div class="card metric"><div><label>'+(i?'Rival':'Player')+'</label><b style="color:'+(i?profiles[rival][2]:'#53e6ff')+'">'+(i?rival:'Your shop')+'</b></div><div><label>Cash</label><b>'+euros(s.cash)+'</b></div><div><label>Trust</label><b>'+s.trust+'</b></div><div><label>Score</label><b>'+score(s).toLocaleString('en-US')+'</b></div></div>').join('');
 currentFloor=floorState(d,report,done,zone);
 document.querySelector('#scene').innerHTML=floorView(currentFloor)+'<div class="row lead"><small>Score gap</small><small class="cyan">'+(lead===0?'Scores tied':(lead>0?'You lead by ':rival+' leads by ')+Math.abs(lead))+'</small></div>'+dashboard(me,done||n===7);
 let html='<div class="track">'+days.map((_,i)=>'<i class="'+(i<=d?'on':'')+'"></i>').join('')+'</div><div class="row"><small class="cyan">Day 0'+(d+1)+' / 07</small><small>'+(report?'Shift report':done?'Weekly results':'Decision needed')+'</small></div>';
 if(report){
 html+='<h2>'+(bad?'Recovery needed':'Shift complete')+'</h2>'+mailCard(d,true)+'<p>Shared roll '+last.r+' / 100. A roll at or below the risk percentage triggers a setback.</p>';
 [last.a,last.b].forEach((a,i)=>{const hit=last.r<=a[3],k=i?'bot':'me',s=state(k),prev=historyLog[n-2]?.[k]||initial();html+='<article><div><small>'+(i?rival:'You')+' · '+a[3]+'% risk</small><br><b>'+a[0]+'</b>'+breakdown(quote(prev,a,i?last.fix:last.service,d),hit)+'</div><div class="'+(hit?'bad':'good')+'">'+euros(s.cash-prev.cash)+'<br>'+signed(s.trust-prev.trust)+' trust</div></article>'});
 html+='<p class="note">'+(n<7?'Next shift including delivery':'Closing stock')+' · '+me.paper+' lots · '+me.hours+' h capacity</p>'+reasoning(d)+'<div class="row"><button onclick="rewind()">↶ Replay day</button><button class="go" onclick="draw();jumpToPanel()">'+(n===7?'Final results':'Day '+(n+1))+' →</button></div>';
 }else if(done){
 html+='<h2>'+(lead>0?'You beat '+rival+'.':lead<0?rival+' wins the week.':'A perfect tie.')+'</h2><p>Your profit '+euros(me.cash-1000)+' · '+rival+' profit '+euros(bot.cash-1000)+'<br>Select a day to compare choices without losing this week.</p>';
 html+=debrief()+leadChart()+board();historyLog.forEach(({a,me,bot},i)=>html+='<article><button onclick="timeMachine('+i+')">↶ '+(i+1)+' · '+a[0]+'</button><small>'+signed(score(me)-score(bot))+' pts vs '+rival+'</small></article>');
 }else{
 const [title,brief,...opts]=days[n];
 html+='<h2>'+title+'</h2>'+mailCard(d)+(guided?coach(d):"")+(me.hours<8?'<button class="service" aria-pressed="'+service+'" onclick="service=!service;draw()">'+(service?'✓ Service included · Undo':'Service press · Restore 8 h for €95')+'</button>':'')+'<small>Preview a reply</small>'+opts.map((a,i)=>offer(me,a,i)).join('')+'<p class="note">Offers show on-time results, including costs. Open a reply to compare the setback outcome.</p>';
 }
 document.querySelector('#clock').hidden=n===0;
 if(n>0)html+='<button class="jump" onclick="timeMachine()">↶ Time Machine · Compare choices</button>';
 if(checkpoint)html+='<button onclick="backToOriginal()">Restore original week</button>';
 panel.innerHTML=html;
 saveWeek(report)
}
boot()
