function previewTrust(s,a,bad=false){
 return Math.max(0,Math.min(100,s.trust+a[2]-(bad?12:0)))-s.trust
}
function jumpToPanel(){
 if(panel.focus)panel.focus({preventScroll:true});
 if(panel.scrollIntoView)panel.scrollIntoView({block:'start'})
}
function previewOutcomes(s,a,q){
 const line=bad=>`<div><small>${bad?'Setback':'On time'} · ${bad?a[3]:100-a[3]}%</small><b>${euros(q.net-(bad?400:0))} net</b><span>${signed(previewTrust(s,a,bad))} trust</span></div>`;
 return '<div class="forecast">'+line(false)+(a[3]?line(true):'')+'</div>'
}
// Compare only completed weeks. Re-evaluate the whole path for each single edited day.
function bestEdit(){
 if(historyLog.length!==7)return null;
 const baseline=score(state('me')),path=pathOf(historyLog);
 let best=null;
 for(let d=0;d<7;d++){
  const before=historyLog[d-1]?.me||initial();
  for(let i=0;i<3;i++)for(const fix of before.hours<8?[false,true]:[false]){
   if(path[d][0]===i&&path[d][1]===fix)continue;
   const candidate=path.slice();candidate[d]=[i,fix];
   const ending=simulatePath(candidate).at(-1).me;
   const gain=score(ending)-baseline;
   if(gain>0&&(!best||gain>best.gain))best={day:d,index:i,fix,gain,ending}
  }
 }
 return best
}
function inspectEdit(){
 const edit=bestEdit();
 if(!edit)return;
 timeMachine(edit.day);
 draftPath[edit.day]=[edit.index,edit.fix];renderTime()
}
function debrief(){
 const change=bestEdit(),s=state('me');
 const facts=`<div class="summaryStats"><div><small>On time</small><b>${historyLog.filter(t=>t.r>t.a[3]).length} / 7</b></div><div><small>Repeat sales</small><b>${euros(s.credits.length*120)}</b></div><div><small>Trust</small><b>${s.trust} / 100</b></div></div>`;
 if(!change)return facts+'<div class="insight">No single-day change would improve your score with this week’s rolls.</div>';
 const {day,index,fix,gain,ending}=change;
 const plan=days[day][index+2][0];
 return facts+`<div class="insight"><small class="cyan">Best single-day change · In hindsight</small><h3>Day ${day+1} · +${gain} points</h3><p>Choose “${plan}”${fix?' with press service':historyLog[day].service?' without servicing the press':''}. With the same rolls, you’d finish with ${euros(ending.cash)} and ${ending.trust} trust.</p><button id="reviewBest" onclick="inspectEdit()">Compare timelines →</button></div>`
}

function review(i){
 const d=historyLog.length,a=days[d][i+2],box=document.querySelector('#draft'),q=quote(state('me'),a,service);
 box.innerHTML=`<small>To · ${customers[d][0]}</small><h2>${a[0]}</h2><p>${replies[d][i]}</p><div class="letter">${previewOutcomes(state('me'),a,q)}${breakdown(q,false)}<p>${days[d][1]}</p></div><div class="row"><button onclick="this.closest('dialog').close()">Back</button><button class="go" onclick="this.closest('dialog').close();play(${i})">Send & run shift →</button></div><p class="note">Simulation only. No external messages are sent.</p>`;
 box.showModal()
}

