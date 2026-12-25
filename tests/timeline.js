let cases=0
for(const id in profiles){
 chooseCEO(id)
 for(let j=0;j<7;j++){
 service=state('me').hours<8;play(j%3);if(j%2===0)draw()
 const baseline=JSON.stringify(historyLog),original=disk
 assert.equal(JSON.stringify(simulatePath(pathOf(historyLog))),baseline)
 for(let d=0;d<=j;d++){
 timeMachine(d);draftPath[d][0]=(d+1)%3;renderTime();check(els['#time'].innerHTML)
 assert.equal(disk,original);assert.equal(JSON.stringify(historyLog),baseline)
 adopt();const alternate=JSON.stringify(historyLog)
 assert.notEqual(alternate,baseline)
 assert.deepEqual(historyLog.map(t=>t.bot),JSON.parse(baseline).map(t=>t.bot))
 boot();assert.equal(JSON.stringify(historyLog),alternate);assert(checkpoint)
 backToOriginal();assert.equal(JSON.stringify(historyLog),baseline);assert.equal(disk,original);cases++
 }
 }
 const pre=score(state('me'));timeMachine(2);draftPath[2][0]=0;adopt();console.log(id,pre,score(state('me')))
 resetGame();assert.equal(checkpoint,null)
}
console.log(cases,'restore tests passed')
