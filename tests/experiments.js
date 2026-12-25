;(async()=>{
chooseCEO('ECHO');play(1);const before=JSON.stringify([historyLog,rolls,service,seed,rival])
await runLab(10000)
assert.equal(before,JSON.stringify([historyLog,rolls,service,seed,rival]))
for(const [i,row] of labRows.entries())for(const item of row){
 const actual=replayCEO(item.id,labPaths[i])
 assert.equal(actual.cash,item.cash);assert.equal(actual.trust,item.trust)
}
for(metric of Object.keys(metrics))for(focusCEO of Object.keys(profiles)){
 for(const week of [1,3,300,10000]){
 setWeek(week)
 const markup=els['#analytics'].innerHTML
 assert.equal(markup.split('class="trace"').length-1,7)
 assert(!markup.includes('NaN'));assert(!markup.includes('undefined'))
 if(week===3&&metric==='trust'&&focusCEO==='ECHO')assert(markup.includes('class="selectedCell">99<'))
 }
}
console.log('Verified 40,000 results and 48 chart combinations');console.log(matchup(labRows,'ECHO','ORACLE'))
let total={}
for(const l in profiles)for(const r in profiles){
 const x=exactPair(l,r)
 assert(Math.abs(x.wins+x.losses+x.ties-1)<1e-10)
 if(l===r){assert(Math.abs(x.ties-1)<1e-10);total[l]=x.first}
 if(l==='ECHO'&&r==='ORACLE')console.log(x)
}
console.log(total)
console.log(Array.from({length:10},(_,i)=>matchup(labRows.slice(i*1000,i*1000+1000),'ECHO','ORACLE').avg))
assert.equal(fs.readFileSync('results/weeks.csv','utf8'),labCSV())
const first=labRows.slice(0,100);await runLab(100);assert.deepEqual(first,labRows)
selectPair(0,'ORACLE');assert.deepEqual(duo,['ORACLE','ECHO'])
console.log('PASS')
})()
