let visibleDay=0;
function response(d){
 const t=historyLog[d],i=days[d].indexOf(t.a)-2;
 return t.r<=t.a[3]?customers[d][6]:customers[d][5][i]
}
function mailCard(d,answered=false){
 const [name,company,time,body]=customers[d],earned=historyLog[d]?.me.credits.includes(d);
 const repeat=d>=3&&historyLog[d-3].me.credits.includes(d-3);
 return `<div class="letter"><div class="sender"><b>${name.split(' ').map(w=>w[0]).join('')}</b><div>${name}<small>${company} · ${answered?'Reply':time}</small></div></div><p>${answered?response(d):body}</p>${answered?(earned?'<small class="good">Repeat work secured · +€120 on day '+(d+4)+'</small>':''):repeat?'<small class="good">Day '+(d-2)+' follow-up · €120 included in all offers</small>':d<4?'<small class="cyan">Meet the request without a setback for €120 on day '+(d+4)+'</small>':''}</div>`
}
function openMail(d=visibleDay){
 const box=document.querySelector('#mail'),t=historyLog[d];
 const list=customers.slice(0,visibleDay+1).map(([name,company],i)=>{
 const h=historyLog[i],status=!h?'Open':h.r<=h.a[3]?'Setback':'Answered';
 return `<button aria-pressed="${d===i}" onclick="openMail(${i})"><small>Day ${i+1} · ${status}</small>${company}</button>`
 }).reverse().join('');
 const chain=t?'<div class="outgoing"><small>You · '+t.a[0]+'</small><p>'+replies[d][days[d].indexOf(t.a)-2]+'</p></div>'+mailCard(d,true):'<button class="go" onclick="this.closest(\'dialog\').close();panel.scrollIntoView()">Review options →</button>';
 box.innerHTML=`<div class="row"><strong>Customer inbox</strong><button onclick="this.closest('dialog').close()">Close ×</button></div><div class="inbox"><nav>${list}</nav><div><h2>${days[d][0]}</h2>${mailCard(d)}${chain}</div></div>`;
 if(!box.open)box.showModal();
 const selected=box.querySelector?.('nav [aria-pressed=true]');
 selected?.scrollIntoView?.({inline:'nearest',block:'nearest'});
}
