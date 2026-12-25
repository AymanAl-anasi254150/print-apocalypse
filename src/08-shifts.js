function start(){
 checkpoint=null;
 let x=seed;
 rolls=days.map(()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return 1+Math.floor(x/4294967296*100)});
 historyLog=[];service=false;document.querySelector('#edition').textContent='Simulated week / '+seed;draw();
}
function resetGame(){seed+=7919;start()}
function state(k){return historyLog.at(-1)?.[k]||initial()}
function play(i){
 const d=historyLog.length,opts=days[d].slice(2),r=rolls[d],bot=state('bot'),me=state('me');
 const {b,fix,gain}=rankMoves(rival,bot,d)[0];
 const a=opts[i];
 historyLog.push({me:outcome(me,a,r<=a[3],service),bot:outcome(bot,b,r<=b[3],fix),a,b,r,gain,fix,service});
 service=false;draw(true);if(!restoring)jumpToPanel()
}
function rewind(){if(!historyLog.length)return;service=historyLog.pop().service;draw();jumpToPanel()}
function dashboard(s,done){
 const meter=(title,num,max,unit)=>'<div><small>'+title+'</small><strong>'+num+' / '+max+' '+unit+'</strong><div class="gauge"><i style="width:'+100*num/max+'%;background:'+(num<=max/2?'#ffb76a':'#52e6cc')+'"></i></div></div>';
 return '<div class="ledger"><div class="resources">'+meter('Paper stock',s.paper,10,'lots')+meter(done?'Closing capacity':'Press capacity',s.hours,8,'h')+'</div><div class="books">'+['Revenue','Expenses','Profit'].map((t,i)=>'<div><small>'+t+'</small><strong>'+euros([s.sales,s.expenses,s.sales-s.expenses][i])+'</strong></div>').join('')+'</div>';
}
function breakdown(q,hit){
 return '<div class="detail">Sales '+euros(q.sales)+(q.repeat?' (incl. €120 repeat)':'')+' · Direct costs '+euros(q.expense)+(q.overtime?' · Overtime '+euros(q.overtime):'')+(q.rush?' · Rush paper '+euros(q.rush):'')+(q.maintenance?' · Service €95':'')+(hit?' · Setback €400':'')+'</div>'
}
function offer(s,a,i){
 const [name,,trust,risk,paper,hours]=a,q=quote(s,a,service);
 return '<button class="action" onclick="review('+i+')">'+name+'<span><b class="'+(q.net<0?'bad':'good')+'">'+(q.net>0?'+':'')+euros(q.net)+'</b>'+signed(previewTrust(s,a))+' trust <b class="'+(risk>=30?'bad':'')+'">'+risk+'% risk</b></span><em>'+paper+' lots · '+hours+' h'+(q.rush?' · '+euros(q.rush)+' rush':'')+(q.overtime?' · '+euros(q.overtime)+' overtime':'')+'</em></button>'
}
