draw=()=>{}
let wins=0,count=0,plans=0
function walk(){
 const d=historyLog.length;
 if(d===7){count++;wins+=score(state('me'))>score(state('bot'));return}
 const before=JSON.stringify(historyLog),s=state('me')
 for(const repair of s.hours===8?[false]:[false,true])for(let i=0;i<3;i++){
 service=repair;const q=quote(s,days[d][i+2],repair)
 play(i);const t=historyLog.at(-1),snap=JSON.stringify(t)
 assert.equal(t.me.cash-s.cash,q.net-(t.r<=t.a[3]?400:0))
 for(const m of [t.me,t.bot]){
 assert.equal(m.cash,1000+m.sales-m.expenses)
 assert(m.paper>=0&&m.paper<=10&&m.hours>=4&&m.hours<=8&&m.trust>=0&&m.trust<=100)
 }
 rewind();assert.equal(service,repair);assert.equal(JSON.stringify(historyLog),before)
 play(i);assert.equal(JSON.stringify(historyLog.at(-1)),snap)
 plans++;walk();rewind()
 }
}
walk();console.log({wins,count,plans})

assert.deepEqual({wins,count,plans},{wins:3719,count:18864,plans:25995})
