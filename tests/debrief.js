let cases=0
for(const day of days)for(const a of day.slice(2))for(let trust=0;trust<=100;trust++)for(const hit of [false,true]){
 const delta=previewTrust({...initial(),trust},a,hit)
 assert.equal(trust+delta,Math.min(100,Math.max(0,trust+a[2]-(hit?12:0))));cases++
}
console.log(cases,'trust checks')
for(let j=0;j<20;j++){
 resetGame()
 for(let d=0;d<7;d++){service=state('me').hours<8&&j%2===0;play((j+d)%3)}
 draw();const before=JSON.stringify(historyLog),best=bestEdit()
 if(best){
 inspectEdit();assert.equal(JSON.stringify(historyLog),before)
 const after=simulatePath(draftPath)
 assert.equal(score(after[6].me)-score(state('me')),best.gain)
 assert.deepEqual(after.map(t=>t.bot),historyLog.map(t=>t.bot))
 }
}
console.log('20 debrief tests passed')
